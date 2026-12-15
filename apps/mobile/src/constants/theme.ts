export type ColorScheme = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  success: string;
  danger: string;
  scrim: string;
  onScrim: string;
  seatRegular: string;
  seatPremium: string;
  seatRecliner: string;
  qrBackground: string;
  qrForeground: string;
};

export const Colors: Record<ColorScheme, ThemeColors> = {
  light: {
    background: '#F2F2F4',
    surface: '#FFFFFF',
    surfaceMuted: '#E9E9EC',
    border: '#DCDCE0',
    text: '#111114',
    textMuted: '#6B6B73',
    primary: '#2584EC',
    onPrimary: '#FFFFFF',
    success: '#2EAA6B',
    danger: '#E0443E',
    scrim: 'rgba(0, 0, 0, 0.45)',
    onScrim: '#FFFFFF',
    seatRegular: '#8A8A93',
    seatPremium: '#B7791F',
    seatRecliner: '#7C4DDB',
    qrBackground: '#FFFFFF',
    qrForeground: '#000000',
  },
  dark: {
    background: '#0E0E10',
    surface: '#1B1B1F',
    surfaceMuted: '#26262B',
    border: '#33333A',
    text: '#F4F4F6',
    textMuted: '#9A9AA3',
    primary: '#3D93F0',
    onPrimary: '#FFFFFF',
    success: '#3CC27D',
    danger: '#F0605A',
    scrim: 'rgba(0, 0, 0, 0.55)',
    onScrim: '#FFFFFF',
    seatRegular: '#7A7A84',
    seatPremium: '#E0A83C',
    seatRecliner: '#A98BF5',
    qrBackground: '#FFFFFF',
    qrForeground: '#000000',
  },
};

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

export const Typography = {
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
  heading: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  subheading: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;

export type TypographyVariant = keyof typeof Typography;
