import type {
  CinemaInput,
  City,
  Created,
  CurrentUser,
  InviteBody,
  Partner,
  RegisterPartnerBody,
} from '@movie-booking/shared';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cinemas, cities, partnerMembers, partners, screens, seats, users } from '@/db/schema';
import { requireApprovedMember, requireMember } from '@/features/partners/access';
import type { Transaction } from '@/features/seats/lock';
import { AppError } from '@/lib/app-error';

export type PartnersService = {
  cities: () => Promise<City[]>;
  register: (user: CurrentUser, input: RegisterPartnerBody) => Promise<Created>;
  get: (user: CurrentUser, partnerId: string) => Promise<Partner>;
  addCinema: (user: CurrentUser, partnerId: string, input: CinemaInput) => Promise<Created>;
  invite: (user: CurrentUser, partnerId: string, input: InviteBody) => Promise<void>;
};

const countryDefaults: Record<string, { timeZone: string; currency: string }> = {
  IN: { timeZone: 'Asia/Kolkata', currency: 'INR' },
};

async function insertCinema(tx: Transaction, partnerId: string, { name, citySlug, address }: CinemaInput) {
  const [city] = await tx
    .select({ id: cities.id, countryCode: cities.countryCode })
    .from(cities)
    .where(eq(cities.slug, citySlug));
  const defaults = city && countryDefaults[city.countryCode];
  if (!city || !defaults) throw new AppError(400, 'unknown_city', 'Pick a city from the list');
  const [cinema] = await tx
    .insert(cinemas)
    .values({ ...defaults, partnerId, cityId: city.id, name, address })
    .returning({ id: cinemas.id });
  if (!cinema) throw new Error('The cinema was not created');
  return cinema;
}

export function createPartnersService(db: Database): PartnersService {
  return {
    cities() {
      return db
        .select({ slug: cities.slug, name: cities.name, state: cities.state })
        .from(cities)
        .orderBy(asc(cities.name));
    },

    register(user, { cinema, ...company }) {
      return db.transaction(async (tx) => {
        await tx.select({ id: users.id }).from(users).where(eq(users.id, user.id)).for('update');
        const [waiting] = await tx
          .select({ id: partners.id })
          .from(partners)
          .innerJoin(partnerMembers, eq(partnerMembers.partnerId, partners.id))
          .where(and(eq(partnerMembers.userId, user.id), eq(partners.status, 'pending')));
        if (waiting) throw new AppError(409, 'already_pending', 'You already have a request under review');

        const [partner] = await tx
          .insert(partners)
          .values({ ...company, contactEmail: user.email })
          .returning({ id: partners.id });
        if (!partner) throw new Error('The partner was not created');
        await tx.insert(partnerMembers).values({ partnerId: partner.id, userId: user.id, role: 'owner' });
        await insertCinema(tx, partner.id, cinema);
        return partner;
      });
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

      const cinemaRows = await db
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
      const screenRows = await db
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
      const members =
        role === 'owner'
          ? await db
              .select({ email: users.email, name: users.name, role: partnerMembers.role })
              .from(partnerMembers)
              .innerJoin(users, eq(users.id, partnerMembers.userId))
              .where(eq(partnerMembers.partnerId, partnerId))
              .orderBy(asc(partnerMembers.role), asc(users.email))
          : [];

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
      return db.transaction((tx) => insertCinema(tx, partnerId, input));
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
  };
}
