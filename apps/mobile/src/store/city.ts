import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

const CITY_KEY = 'chosen_city';

type CityState = {
  slug: string | null;
  choose: (slug: string) => void;
};

function readCity(): string | null {
  try {
    return SecureStore.getItem(CITY_KEY);
  } catch {
    return null;
  }
}

export const useCityStore = create<CityState>((set) => ({
  slug: readCity(),
  choose: (slug) => {
    void SecureStore.setItemAsync(CITY_KEY, slug).catch(() => undefined);
    set({ slug });
  },
}));
