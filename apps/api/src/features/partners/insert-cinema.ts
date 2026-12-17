import type { CinemaInput } from '@movie-booking/shared';
import { and, eq, ne, sql } from 'drizzle-orm';

import { cinemas, cities, partners } from '@/db/schema';
import type { Transaction } from '@/features/seats/lock';
import { AppError } from '@/lib/app-error';

const countryDefaults: Record<string, { timeZone: string; currency: string }> = {
  IN: { timeZone: 'Asia/Kolkata', currency: 'INR' },
};

export async function insertCinema(
  tx: Transaction,
  partnerId: string,
  { name, citySlug, address }: CinemaInput,
  status: 'pending' | 'active',
) {
  const [city] = await tx
    .select({ id: cities.id, countryCode: cities.countryCode })
    .from(cities)
    .where(eq(cities.slug, citySlug));
  const defaults = city && countryDefaults[city.countryCode];
  if (!city || !defaults) throw new AppError(400, 'unknown_city', 'Pick a city from the list');

  await tx.select({ id: partners.id }).from(partners).where(eq(partners.id, partnerId)).for('update');
  const [sameName] = await tx
    .select({ id: cinemas.id })
    .from(cinemas)
    .where(
      and(
        eq(cinemas.partnerId, partnerId),
        eq(cinemas.cityId, city.id),
        ne(cinemas.status, 'rejected'),
        sql`lower(${cinemas.name}) = lower(${name})`,
      ),
    );
  if (sameName) throw new AppError(409, 'cinema_exists', 'You already have a cinema with this name in this city');

  const [cinema] = await tx
    .insert(cinemas)
    .values({ ...defaults, partnerId, cityId: city.id, name, address, status })
    .returning({ id: cinemas.id });
  if (!cinema) throw new Error('The cinema was not created');
  return cinema;
}
