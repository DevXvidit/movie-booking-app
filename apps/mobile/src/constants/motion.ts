import { cubicBezier, Easing } from 'react-native-reanimated';

export const Ease = {
  out: Easing.bezier(0.23, 1, 0.32, 1),
  inOut: Easing.bezier(0.77, 0, 0.175, 1),
  sheet: Easing.bezier(0.32, 0.72, 0, 1),
} as const;

export const CssEase = {
  out: cubicBezier(0.23, 1, 0.32, 1),
} as const;

export const Duration = {
  press: 120,
  fade: 180,
  indicator: 250,
  entrance: 250,
  sheetIn: 320,
  sheetOut: 220,
} as const;

export const Stagger = {
  stepMs: 40,
  maxItems: 6,
} as const;

export const PressScale = 0.97;

export const Shake = { stepMs: 55, offsets: [-8, 8, -5, 5, 0] } as const;
