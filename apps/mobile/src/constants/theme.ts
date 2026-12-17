export const Colors = {
  background: '#120D10',
  surface: '#1E171B',
  surfaceMuted: '#2B2227',
  border: '#3A2F35',
  text: '#FAF6F8',
  textMuted: '#ADA0A7',
  primary: '#C42A55',
  onPrimary: '#FFFFFF',
  accent: '#FF7A9C',
  success: '#4CC38A',
  danger: '#FF7A70',
  scrim: 'rgba(10, 6, 8, 0.6)',
  onScrim: '#FFFFFF',
  seatRegular: '#85787F',
  seatPremium: '#E0A83C',
  seatRecliner: '#A98BF5',
  qrBackground: '#FFFFFF',
  qrForeground: '#000000',
} as const;

export type ColorName = keyof typeof Colors;

export const Gradients = {
  tabBar: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.02) 100%)',
  tabPill: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.05) 100%)',
  bottomLight: 'radial-gradient(ellipse 60% 90% at 50% 100%, rgba(196, 42, 85, 0.38) 0%, rgba(196, 42, 85, 0) 100%)',
  shine: 'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.08) 50%, rgba(255, 255, 255, 0) 100%)',
  wallFade: 'linear-gradient(to bottom, rgba(18, 13, 16, 0.35) 0%, rgba(18, 13, 16, 0.45) 45%, rgba(18, 13, 16, 1) 96%)',
  posterText: 'linear-gradient(to bottom, rgba(18, 13, 16, 0) 35%, rgba(18, 13, 16, 0.72) 65%, rgba(18, 13, 16, 0.96) 100%)',
  tabBarFade: 'linear-gradient(to bottom, rgba(18, 13, 16, 0) 0%, rgba(18, 13, 16, 0.94) 70%)',
  glow: 'radial-gradient(closest-side, rgba(196, 42, 85, 0.55) 0%, rgba(196, 42, 85, 0.2) 55%, rgba(196, 42, 85, 0) 100%)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const FontFamily = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semiBold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
} as const;

export const Typography = {
  title: { fontSize: 28, lineHeight: 36, fontFamily: FontFamily.bold },
  heading: { fontSize: 20, lineHeight: 28, fontFamily: FontFamily.bold },
  subheading: { fontSize: 17, lineHeight: 24, fontFamily: FontFamily.semiBold },
  body: { fontSize: 15, lineHeight: 22, fontFamily: FontFamily.regular },
  label: { fontSize: 15, lineHeight: 20, fontFamily: FontFamily.semiBold },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: FontFamily.medium },
} as const;

export const TabBar = { height: 64, margin: 12 } as const;

export type TypographyVariant = keyof typeof Typography;
