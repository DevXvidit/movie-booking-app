import { seatLayoutTemplateSchema } from '@movie-booking/shared';

import { saveCities } from '@/db/cities';
import type { Database } from '@/db/client';
import { cinemas, cities, partnerMembers, partners, screens, seats, users } from '@/db/schema';
import { seedPartners, seedUsers, type SeedUserKey } from '@/db/seed/data';
import { buildSeatsFromTemplate } from '@/features/screens/layout';

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export type SeededScreen = {
  id: string;
  cinemaId: string;
  timeZone: string;
  formats: (typeof screens.$inferSelect)['formats'];
  seatIds: string[];
  seatTypes: Set<(typeof seats.$inferSelect)['seatType']>;
};

export async function seedVenues(tx: Transaction) {
  const insertedUsers = await tx
    .insert(users)
    .values(Object.values(seedUsers).map((user) => ({ ...user, emailVerified: true })))
    .returning({ id: users.id, email: users.email });
  const userId = (key: SeedUserKey) => insertedUsers.find((user) => user.email === seedUsers[key].email)!.id;

  await saveCities(tx);
  const insertedCities = await tx.select({ id: cities.id, slug: cities.slug }).from(cities);
  const cityId = (slug: string) => insertedCities.find((city) => city.slug === slug)!.id;

  const seededScreens: SeededScreen[] = [];
  const now = new Date();

  for (const partner of seedPartners) {
    const approved = partner.status === 'approved';
    const [row] = await tx
      .insert(partners)
      .values({
        legalName: partner.legalName,
        displayName: partner.displayName,
        contactEmail: seedUsers[partner.owner].email,
        contactPhone: '+91 98200 00000',
        status: partner.status,
        reviewedBy: approved ? userId('admin') : null,
        reviewedAt: approved ? now : null,
      })
      .returning({ id: partners.id });
    const partnerId = row!.id;

    await tx.insert(partnerMembers).values([
      { partnerId, userId: userId(partner.owner), role: 'owner' as const },
      ...partner.staff.map((key) => ({ partnerId, userId: userId(key), role: 'staff' as const })),
    ]);

    for (const cinema of partner.cinemas) {
      const [cinemaRow] = await tx
        .insert(cinemas)
        .values({
          partnerId,
          cityId: cityId(cinema.city),
          name: cinema.name,
          address: cinema.address,
          latitude: cinema.latitude,
          longitude: cinema.longitude,
          timeZone: 'Asia/Kolkata',
          currency: 'INR',
          status: cinema.status,
        })
        .returning({ id: cinemas.id, timeZone: cinemas.timeZone });

      for (const screen of cinema.screens) {
        const layout = buildSeatsFromTemplate(seatLayoutTemplateSchema.parse(screen.layout));
        const [screenRow] = await tx
          .insert(screens)
          .values({
            cinemaId: cinemaRow!.id,
            name: screen.name,
            gridRows: layout.gridRows,
            gridCols: layout.gridCols,
            formats: screen.formats,
          })
          .returning({ id: screens.id });
        const seatRows = await tx
          .insert(seats)
          .values(layout.seats.map((seat) => ({ ...seat, screenId: screenRow!.id })))
          .returning({ id: seats.id, seatType: seats.seatType });

        seededScreens.push({
          id: screenRow!.id,
          cinemaId: cinemaRow!.id,
          timeZone: cinemaRow!.timeZone,
          formats: screen.formats,
          seatIds: seatRows.map((seat) => seat.id),
          seatTypes: new Set(seatRows.map((seat) => seat.seatType)),
        });
      }
    }
  }

  return { screens: seededScreens, userCount: insertedUsers.length, partnerCount: seedPartners.length };
}

export type { Transaction };
