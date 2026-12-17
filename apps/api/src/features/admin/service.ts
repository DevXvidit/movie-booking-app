import type {
  AddPartnerBody,
  AdminPartners,
  CinemaInput,
  Created,
  CurrentUser,
  PartnerStatusBody,
} from '@movie-booking/shared';
import { and, asc, desc, eq, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cinemas, cities, partnerMembers, partners, users } from '@/db/schema';
import { insertCinema } from '@/features/partners/insert-cinema';
import { AppError } from '@/lib/app-error';

export type AdminService = {
  partners: () => Promise<AdminPartners>;
  addPartner: (admin: CurrentUser, input: AddPartnerBody) => Promise<Created>;
  addCinema: (partnerId: string, input: CinemaInput) => Promise<Created>;
  setPartnerStatus: (admin: CurrentUser, partnerId: string, change: PartnerStatusBody) => Promise<void>;
};

export function createAdminService(db: Database): AdminService {
  return {
    async partners() {
      const partnerRows = await db
        .select({
          id: partners.id,
          displayName: partners.displayName,
          legalName: partners.legalName,
          contactEmail: partners.contactEmail,
          contactPhone: partners.contactPhone,
          taxId: partners.taxId,
          status: partners.status,
          reviewNote: partners.reviewNote,
          createdAt: partners.createdAt,
        })
        .from(partners)
        .orderBy(desc(partners.createdAt), asc(partners.displayName));
      const cinemaRows = await db
        .select({
          partnerId: cinemas.partnerId,
          id: cinemas.id,
          name: cinemas.name,
          address: cinemas.address,
          cityName: cities.name,
          status: cinemas.status,
        })
        .from(cinemas)
        .innerJoin(cities, eq(cities.id, cinemas.cityId))
        .orderBy(asc(cinemas.name));

      return {
        partners: partnerRows.map((partner) => ({
          ...partner,
          createdAt: partner.createdAt.toISOString(),
          cinemas: cinemaRows
            .filter(({ partnerId }) => partnerId === partner.id)
            .map(({ id, name, address, cityName, status }) => ({ id, name, address, cityName, status })),
        })),
      };
    },

    addPartner(admin, { ownerEmail, cinema, ...company }) {
      return db.transaction(async (tx) => {
        await tx.insert(users).values({ email: ownerEmail, name: '' }).onConflictDoNothing({ target: users.email });
        const [owner] = await tx.select({ id: users.id }).from(users).where(eq(users.email, ownerEmail)).for('update');
        if (!owner) throw new Error('The owner was not created');
        const [owned] = await tx
          .select({ id: partnerMembers.id })
          .from(partnerMembers)
          .where(and(eq(partnerMembers.userId, owner.id), eq(partnerMembers.role, 'owner')));
        if (owned) throw new AppError(409, 'owner_has_company', 'This person already owns a company');

        const [partner] = await tx
          .insert(partners)
          .values({
            ...company,
            contactEmail: ownerEmail,
            reviewedBy: admin.id,
            reviewedAt: sql`now()`,
          })
          .returning({ id: partners.id });
        if (!partner) throw new Error('The partner was not created');
        await tx.insert(partnerMembers).values({ partnerId: partner.id, userId: owner.id, role: 'owner' });
        await insertCinema(tx, partner.id, cinema);
        return partner;
      });
    },

    addCinema(partnerId, input) {
      return db.transaction((tx) => insertCinema(tx, partnerId, input));
    },

    async setPartnerStatus(admin, partnerId, { status, note }) {
      const changed = await db
        .update(partners)
        .set({ status, reviewNote: note || null, reviewedBy: admin.id, reviewedAt: sql`now()` })
        .where(eq(partners.id, partnerId))
        .returning({ id: partners.id });
      if (changed.length === 0) throw new AppError(404, 'partner_not_found', 'This company does not exist');
    },
  };
}
