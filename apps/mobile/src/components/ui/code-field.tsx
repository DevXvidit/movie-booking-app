import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { CodeBox } from '@/components/ui/code-box';
import { Ease, Shake } from '@/constants/motion';
import { Spacing } from '@/constants/theme';

type CodeFieldProps = {
  label: string;
  length: number;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onFilled: () => void;
};

export function CodeField({ label, length, value, error, onChange, onFilled }: CodeFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const offset = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));

  useEffect(() => {
    if (!error) return;
    const step = { duration: Shake.stepMs, easing: Ease.inOut };
    offset.set(withSequence(...Shake.offsets.map((to) => withTiming(to, step))));
  }, [error, offset]);

  const change = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, length);
    if (digits === value) return;
    onChange(digits);
    if (digits.length === length) onFilled();
  };

  return (
    <View style={styles.field}>
      <Animated.View style={shake}>
        <View style={styles.boxes} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length }, (_, index) => (
            <CodeBox
              key={index}
              digit={value[index]}
              isActive={isFocused && index === Math.min(value.length, length - 1)}
              isWrong={Boolean(error)}
            />
          ))}
        </View>
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={change}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoFocus
          caretHidden
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          keyboardType="number-pad"
          style={styles.input}
        />
      </Animated.View>
      {error ? (
        <AppText variant="caption" color="danger" align="center" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.md },
  boxes: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm },
  input: { ...StyleSheet.absoluteFill, padding: 0, color: 'transparent', fontSize: 1 },
});
