import type { AdminPartners, CurrentUser, ReviewBody } from '@movie-booking/shared';
import { and, asc, desc, eq, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cinemas, cities, partners } from '@/db/schema';
import { AppError } from '@/lib/app-error';

export type AdminService = {
  partners: () => Promise<AdminPartners>;
  reviewPartner: (admin: CurrentUser, partnerId: string, review: ReviewBody) => Promise<void>;
  reviewCinema: (cinemaId: string, approve: boolean) => Promise<void>;
};

type PartnerStatus = AdminPartners['partners'][number]['status'];

const allowedChanges: Record<PartnerStatus, ReviewBody['status'][]> = {
  pending: ['approved', 'rejected'],
  approved: ['suspended'],
  suspended: ['approved'],
  rejected: [],
};

export const canReview = (from: PartnerStatus, to: ReviewBody['status']) => allowedChanges[from].includes(to);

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
        .orderBy(desc(partners.createdAt));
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

    async reviewPartner(admin, partnerId, { status, note }) {
      await db.transaction(async (tx) => {
        const [partner] = await tx
          .select({ status: partners.status })
          .from(partners)
          .where(eq(partners.id, partnerId))
          .for('update');
        if (!partner) throw new AppError(404, 'partner_not_found', 'This company does not exist');
        if (!canReview(partner.status, status)) {
          throw new AppError(409, 'already_reviewed', `This company is already ${partner.status}`);
        }
        await tx
          .update(partners)
          .set({ status, reviewNote: note || null, reviewedBy: admin.id, reviewedAt: sql`now()` })
          .where(eq(partners.id, partnerId));
        if (partner.status === 'pending') {
          await tx
            .update(cinemas)
            .set({ status: status === 'approved' ? 'active' : 'rejected' })
            .where(and(eq(cinemas.partnerId, partnerId), eq(cinemas.status, 'pending')));
        }
      });
    },

    async reviewCinema(cinemaId, approve) {
      await db.transaction(async (tx) => {
        const [cinema] = await tx
          .select({ status: cinemas.status, partnerStatus: partners.status })
          .from(cinemas)
          .innerJoin(partners, eq(partners.id, cinemas.partnerId))
          .where(eq(cinemas.id, cinemaId))
          .for('update', { of: cinemas });
        if (!cinema) throw new AppError(404, 'cinema_not_found', 'This cinema does not exist');
        if (cinema.status !== 'pending') throw new AppError(409, 'already_reviewed', 'This cinema was already reviewed');
        if (cinema.partnerStatus !== 'approved') {
          throw new AppError(409, 'partner_not_approved', 'Approve the company first');
        }
        await tx
          .update(cinemas)
          .set({ status: approve ? 'active' : 'rejected' })
          .where(eq(cinemas.id, cinemaId));
      });
    },
  };
}
