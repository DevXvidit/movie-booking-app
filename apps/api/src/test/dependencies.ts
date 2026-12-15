import type { AppDependencies } from '@/app';

async function notFaked(): Promise<never> {
  throw new Error('Not faked in this test');
}

export function fakeDependencies(overrides: Partial<AppDependencies> = {}): AppDependencies {
  return {
    checkDatabase: async () => true,
    auth: {
      sendCode: async () => undefined,
      login: notFaked,
      logout: async () => undefined,
      userFromToken: async () => null,
      rename: notFaked,
    },
    movies: { list: async () => [], search: async () => [], get: async () => null },
    showtimes: { cities: async () => [], dates: async () => [], list: async () => [], get: async () => null },
    seats: {
      map: async () => null,
      currentHold: async () => null,
      hold: notFaked,
      release: async () => undefined,
      expireHolds: async () => 0,
    },
    bookings: {
      start: notFaked,
      checkPayment: async () => null,
      list: async () => ({ upcoming: [], past: [] }),
      cancel: async () => null,
      handleEvent: async () => undefined,
      reconcile: async () => undefined,
    },
    partners: {
      cities: async () => [],
      register: notFaked,
      get: notFaked,
      addCinema: notFaked,
      invite: notFaked,
    },
    venues: { addScreen: notFaked, day: notFaked, addShow: notFaked },
    checkIn: { checkIn: notFaked },
    admin: { partners: async () => ({ partners: [] }), reviewPartner: notFaked, reviewCinema: notFaked },
    ...overrides,
  };
}
