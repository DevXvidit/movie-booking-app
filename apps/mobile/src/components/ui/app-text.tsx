import { Text, type TextProps } from 'react-native';

import { Typography, type ThemeColors, type TypographyVariant } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: keyof ThemeColors;
  align?: 'left' | 'center' | 'right';
};

export function AppText({ variant = 'body', color = 'text', align, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();

  return <Text style={[Typography[variant], { color: colors[color], textAlign: align }, style]} {...rest} />;
}
