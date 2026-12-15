import type { AppDependencies } from '@/app';

export function fakeDependencies(overrides: Partial<AppDependencies> = {}): AppDependencies {
  return {
    checkDatabase: async () => true,
    auth: {
      sendCode: async () => undefined,
      login: async () => {
        throw new Error('Not faked in this test');
      },
      logout: async () => undefined,
      userFromToken: async () => null,
      rename: async () => {
        throw new Error('Not faked in this test');
      },
    },
    movies: { list: async () => [], get: async () => null },
    showtimes: { cities: async () => [], dates: async () => [], list: async () => [], get: async () => null },
    seats: {
      map: async () => null,
      currentHold: async () => null,
      hold: async () => {
        throw new Error('Not faked in this test');
      },
      release: async () => undefined,
      expireHolds: async () => 0,
    },
    bookings: {
      start: async () => {
        throw new Error('Not faked in this test');
      },
      checkPayment: async () => null,
      list: async () => ({ upcoming: [], past: [] }),
      cancel: async () => null,
      handleEvent: async () => undefined,
      reconcile: async () => undefined,
    },
    ...overrides,
  };
}
