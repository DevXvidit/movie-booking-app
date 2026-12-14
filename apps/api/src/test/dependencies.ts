import type { AppDependencies } from '@/app';

export function fakeDependencies(overrides: Partial<AppDependencies> = {}): AppDependencies {
  return {
    checkDatabase: async () => true,
    movies: { list: async () => [], get: async () => null },
    ...overrides,
  };
}
