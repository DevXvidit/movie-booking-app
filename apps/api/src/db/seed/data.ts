import type { SeatLayoutTemplateInput, SeatType, ShowtimeFormat } from '@movie-booking/shared';

import { env } from '@/config/env';

function demoEmail(tag: string | null, fallback: string) {
  if (!env.DEMO_EMAIL) return fallback;
  const at = env.DEMO_EMAIL.lastIndexOf('@');
  return `${env.DEMO_EMAIL.slice(0, at)}${tag ? `+${tag}` : ''}${env.DEMO_EMAIL.slice(at)}`.toLowerCase();
}

export const seedUsers = {
  admin: {
    name: 'Platform Admin',
    email: demoEmail(null, 'admin@example.com'),
    platformRole: 'platform_admin',
  },
  silverlineOwner: {
    name: 'Riya Shah',
    email: demoEmail('owner', 'owner@silverline.example.com'),
    platformRole: 'customer',
  },
  silverlineManager: {
    name: 'Meera Nair',
    email: demoEmail('manager', 'manager@silverline.example.com'),
    platformRole: 'customer',
  },
  silverlineStaff: {
    name: 'Arjun Mehta',
    email: demoEmail('staff', 'staff@silverline.example.com'),
    platformRole: 'customer',
  },
  lakeviewOwner: {
    name: 'Kabir Desai',
    email: demoEmail('lakeview', 'owner@lakeview.example.com'),
    platformRole: 'customer',
  },
  starlightOwner: {
    name: 'Neha Patel',
    email: demoEmail('starlight', 'owner@starlight.example.com'),
    platformRole: 'customer',
  },
  customer: {
    name: 'Demo Customer',
    email: demoEmail('customer', 'customer@example.com'),
    platformRole: 'customer',
  },
} as const;

export type SeedUserKey = keyof typeof seedUsers;

const standardHall: SeatLayoutTemplateInput = {
  rows: [
    ...['A', 'B', 'C', 'D', 'E', 'F'].map((label) => ({ label, seats: 14, seatType: 'regular' as const })),
    { label: 'G', seats: 14, seatType: 'premium', gapBefore: true },
    { label: 'H', seats: 14, seatType: 'premium' },
    { label: 'J', seats: 14, seatType: 'premium' },
  ],
  aisleAfter: [3, 11],
};

const luxeHall: SeatLayoutTemplateInput = {
  rows: [
    ...['A', 'B', 'C', 'D'].map((label) => ({ label, seats: 16, seatType: 'regular' as const })),
    { label: 'E', seats: 16, seatType: 'premium', gapBefore: true },
    { label: 'F', seats: 16, seatType: 'premium' },
    { label: 'G', seats: 8, seatType: 'recliner', gapBefore: true },
  ],
  aisleAfter: [4, 12],
};

const largeHall: SeatLayoutTemplateInput = {
  rows: [
    ...['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((label) => ({ label, seats: 20, seatType: 'regular' as const })),
    ...['J', 'K', 'L'].map((label, index) => ({
      label,
      seats: 20,
      seatType: 'premium' as const,
      gapBefore: index === 0,
    })),
  ],
  aisleAfter: [5, 15],
};

type SeedScreen = { name: string; formats: ShowtimeFormat[]; layout: SeatLayoutTemplateInput };

type SeedCinema = {
  name: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  screens: SeedScreen[];
};

type SeedPartner = {
  displayName: string;
  legalName: string;
  owner: SeedUserKey;
  team: { user: SeedUserKey; role: 'manager' | 'staff' }[];
  cinemas: SeedCinema[];
};

export const seedPartners: SeedPartner[] = [
  {
    displayName: 'Silverline Cinemas',
    legalName: 'Silverline Entertainment Pvt Ltd',
    owner: 'silverlineOwner',
    team: [
      { user: 'silverlineManager', role: 'manager' },
      { user: 'silverlineStaff', role: 'staff' },
    ],
    cinemas: [
      {
        name: 'Silverline Andheri',
        city: 'mumbai',
        address: 'Link Road, Andheri West, Mumbai 400053',
        latitude: 19.1364,
        longitude: 72.8296,
        screens: [
          { name: 'Audi 1', formats: ['2d', '3d'], layout: standardHall },
          { name: 'Audi 2', formats: ['2d'], layout: standardHall },
          { name: 'Luxe', formats: ['2d'], layout: luxeHall },
        ],
      },
      {
        name: 'Silverline Lower Parel',
        city: 'mumbai',
        address: 'Senapati Bapat Marg, Lower Parel, Mumbai 400013',
        latitude: 18.9947,
        longitude: 72.8258,
        screens: [
          { name: 'IMAX', formats: ['imax', '2d'], layout: largeHall },
          { name: 'Audi 2', formats: ['2d', '3d'], layout: standardHall },
        ],
      },
    ],
  },
  {
    displayName: 'Lakeview Pictures',
    legalName: 'Lakeview Pictures LLP',
    owner: 'lakeviewOwner',
    team: [],
    cinemas: [
      {
        name: 'Lakeview SG Highway',
        city: 'ahmedabad',
        address: 'Sarkhej-Gandhinagar Highway, Ahmedabad 380054',
        latitude: 23.0469,
        longitude: 72.5306,
        screens: [
          { name: 'Screen 1', formats: ['2d', '3d'], layout: standardHall },
          { name: 'Screen 2', formats: ['2d'], layout: luxeHall },
        ],
      },
    ],
  },
  {
    displayName: 'Starlight Screens',
    legalName: 'Starlight Screens Pvt Ltd',
    owner: 'starlightOwner',
    team: [],
    cinemas: [
      {
        name: 'Starlight Maninagar',
        city: 'ahmedabad',
        address: 'Maninagar, Ahmedabad 380008',
        latitude: 22.9962,
        longitude: 72.6031,
        screens: [],
      },
    ],
  },
];

export const seedMovies = [
  { tmdbId: -1, title: 'The Last Monsoon', language: 'hi', runtime: 148, certificate: 'UA', daysFromToday: -10 },
  { tmdbId: -2, title: 'Orbit of Ashes', language: 'en', runtime: 136, certificate: 'UA', daysFromToday: -3 },
  { tmdbId: -3, title: 'Kitchen Kings', language: 'hi', runtime: 122, certificate: 'U', daysFromToday: -17 },
  { tmdbId: -4, title: 'Night Ferry', language: 'en', runtime: 114, certificate: 'A', daysFromToday: -6 },
  { tmdbId: -5, title: 'Sapphire Coast', language: 'ta', runtime: 158, certificate: 'UA', daysFromToday: -1 },
  { tmdbId: -6, title: 'Paper Lanterns', language: 'hi', runtime: 131, certificate: 'U', daysFromToday: 21 },
] as const;

export const showSlots = ['10:00', '13:30', '17:00', '20:30'] as const;

export const CLEANING_MINUTES = 20;

export const SEED_DAYS = 7;

const basePrices: Record<SeatType, number> = { regular: 20000, premium: 30000, recliner: 55000 };

const formatMultiplier: Record<ShowtimeFormat, number> = { '2d': 1, '3d': 1.3, imax: 1.6, '4dx': 1.8 };

export function seedPrice(seatType: SeatType, format: ShowtimeFormat): number {
  return Math.round((basePrices[seatType] * formatMultiplier[format]) / 1000) * 1000;
}
