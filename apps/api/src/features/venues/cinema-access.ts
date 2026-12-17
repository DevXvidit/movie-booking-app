import type { CurrentUser } from '@movie-booking/shared';
import { eq } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cinemas } from '@/db/schema';
import { requireActiveMember, requireMember } from '@/features/partners/access';
import { AppError } from '@/lib/app-error';

async function findCinema(db: Database, cinemaId: string) {
  const [cinema] = await db
    .select({
      partnerId: cinemas.partnerId,
      status: cinemas.status,
      timeZone: cinemas.timeZone,
      currency: cinemas.currency,
    })
    .from(cinemas)
    .where(eq(cinemas.id, cinemaId));
  if (!cinema) throw new AppError(403, 'not_allowed', 'You do not have access to this');
  return cinema;
}

export async function cinemaToRead(db: Database, user: CurrentUser, cinemaId: string) {
  const cinema = await findCinema(db, cinemaId);
  requireMember(user, cinema.partnerId, ['owner', 'manager']);
  return cinema;
}

export async function cinemaToChange(db: Database, user: CurrentUser, cinemaId: string) {
  const cinema = await findCinema(db, cinemaId);
  requireActiveMember(user, cinema.partnerId, ['owner', 'manager']);
  if (cinema.status !== 'active') throw new AppError(409, 'cinema_not_active', 'This cinema is closed');
  return cinema;
}
