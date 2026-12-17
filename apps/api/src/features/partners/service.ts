import type {
  CinemaInput,
  City,
  Created,
  CurrentUser,
  InviteBody,
  Partner,
} from '@movie-booking/shared';
import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cinemas, cities, partnerMembers, partners, screens, seats, users } from '@/db/schema';
import { requireApprovedMember, requireMember } from '@/features/partners/access';
import { insertCinema } from '@/features/partners/insert-cinema';
import { AppError } from '@/lib/app-error';

export type PartnersService = {
  cities: () => Promise<City[]>;
  get: (user: CurrentUser, partnerId: string) => Promise<Partner>;
  addCinema: (user: CurrentUser, partnerId: string, input: CinemaInput) => Promise<Created>;
  invite: (user: CurrentUser, partnerId: string, input: InviteBody) => Promise<void>;
  changeRole: (user: CurrentUser, partnerId: string, memberId: string, role: InviteBody['role']) => Promise<void>;
  removeMember: (user: CurrentUser, partnerId: string, memberId: string) => Promise<void>;
};

const memberNotFound = () => new AppError(404, 'member_not_found', 'This person is not in your team');

const teamMember = (partnerId: string, memberId: string) =>
  and(eq(partnerMembers.id, memberId), eq(partnerMembers.partnerId, partnerId), ne(partnerMembers.role, 'owner'));

export function createPartnersService(db: Database): PartnersService {
  return {
    cities() {
      return db
        .select({ slug: cities.slug, name: cities.name, state: cities.state })
        .from(cities)
        .orderBy(asc(cities.name));
    },

    async get(user, partnerId) {
      const { role } = requireMember(user, partnerId);
      const [partner] = await db
        .select({
          id: partners.id,
          displayName: partners.displayName,
          status: partners.status,
          reviewNote: partners.reviewNote,
        })
        .from(partners)
        .where(eq(partners.id, partnerId));
      if (!partner) throw new AppError(404, 'partner_not_found', 'This company does not exist');

      const findCinemas = db
        .select({
          id: cinemas.id,
          name: cinemas.name,
          address: cinemas.address,
          cityName: cities.name,
          status: cinemas.status,
        })
        .from(cinemas)
        .innerJoin(cities, eq(cities.id, cinemas.cityId))
        .where(eq(cinemas.partnerId, partnerId))
        .orderBy(asc(cinemas.name));
      const findScreens = db
        .select({
          cinemaId: screens.cinemaId,
          id: screens.id,
          name: screens.name,
          formats: screens.formats,
          seatCount: sql<number>`count(${seats.id})::int`,
          seatTypes: sql<Partner['cinemas'][number]['screens'][number]['seatTypes']>`array_agg(distinct ${seats.seatType}::text)`,
        })
        .from(screens)
        .innerJoin(seats, eq(seats.screenId, screens.id))
        .where(
          and(
            eq(screens.isActive, true),
            inArray(
              screens.cinemaId,
              db.select({ id: cinemas.id }).from(cinemas).where(eq(cinemas.partnerId, partnerId)),
            ),
          ),
        )
        .groupBy(screens.id)
        .orderBy(asc(screens.name));
      const findMembers = db
        .select({ id: partnerMembers.id, email: users.email, name: users.name, role: partnerMembers.role })
        .from(partnerMembers)
        .innerJoin(users, eq(users.id, partnerMembers.userId))
        .where(eq(partnerMembers.partnerId, partnerId))
        .orderBy(asc(partnerMembers.role), asc(users.email));
      const [cinemaRows, screenRows, members] = await Promise.all([
        findCinemas,
        findScreens,
        role === 'owner' ? findMembers : [],
      ]);

      return {
        ...partner,
        myRole: role,
        members,
        cinemas: cinemaRows.map((cinema) => ({
          ...cinema,
          screens: screenRows
            .filter(({ cinemaId }) => cinemaId === cinema.id)
            .map(({ id, name, formats, seatCount, seatTypes }) => ({ id, name, formats, seatCount, seatTypes })),
        })),
      };
    },

    async addCinema(user, partnerId, input) {
      requireApprovedMember(user, partnerId, ['owner']);
      return db.transaction((tx) => insertCinema(tx, partnerId, input, 'pending'));
    },

    async invite(user, partnerId, { email, role }) {
      requireApprovedMember(user, partnerId, ['owner']);
      await db.transaction(async (tx) => {
        await tx.insert(users).values({ email, name: '' }).onConflictDoNothing({ target: users.email });
        const [invited] = await tx.select({ id: users.id }).from(users).where(eq(users.email, email));
        if (!invited) throw new Error('The invited user was not created');
        const added = await tx
          .insert(partnerMembers)
          .values({ partnerId, userId: invited.id, role })
          .onConflictDoNothing()
          .returning({ id: partnerMembers.id });
        if (added.length === 0) throw new AppError(409, 'already_member', 'This person is already in your team');
      });
    },

    async changeRole(user, partnerId, memberId, role) {
      requireApprovedMember(user, partnerId, ['owner']);
      const changed = await db
        .update(partnerMembers)
        .set({ role })
        .where(teamMember(partnerId, memberId))
        .returning({ id: partnerMembers.id });
      if (changed.length === 0) throw memberNotFound();
    },

    async removeMember(user, partnerId, memberId) {
      requireApprovedMember(user, partnerId, ['owner']);
      const removed = await db
        .delete(partnerMembers)
        .where(teamMember(partnerId, memberId))
        .returning({ id: partnerMembers.id });
      if (removed.length === 0) throw memberNotFound();
    },
  };
}
