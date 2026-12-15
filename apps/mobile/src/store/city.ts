import { create } from 'zustand';

type CityState = {
  slug: string | null;
  choose: (slug: string) => void;
};

export const useCityStore = create<CityState>((set) => ({
  slug: null,
  choose: (slug) => set({ slug }),
}));
