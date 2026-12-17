import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CodeBoxProps = { digit?: string; isActive: boolean; isWrong: boolean };

export function CodeBox({ digit, isActive, isWrong }: CodeBoxProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const borderColor = isWrong ? colors.danger : isActive ? colors.accent : colors.border;

  return (
    <View
      style={[styles.box, { borderColor, backgroundColor: digit || isActive ? colors.surfaceMuted : colors.surface }]}>
      {digit ? (
        <AppText variant="title" maxFontSizeMultiplier={1.2}>
          {digit}
        </AppText>
      ) : isActive ? (
        <Animated.View style={[styles.caret, { backgroundColor: colors.accent }, !reducedMotion && blink]} />
      ) : null}
    </View>
  );
}

const blink: CSSAnimationProperties = {
  animationName: { '0%': { opacity: 1 }, '50%': { opacity: 1 }, '60%': { opacity: 0 }, '100%': { opacity: 0 } },
  animationDuration: 1000,
  animationIterationCount: 'infinite',
  animationTimingFunction: 'linear',
};

const styles = StyleSheet.create({
  box: {
    flex: 1,
    maxWidth: 56,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  caret: { width: 2, height: 24, borderRadius: Radius.pill },
});
