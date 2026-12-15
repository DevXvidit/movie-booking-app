import { useState, type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { CssEase, Duration, PressScale } from '@/constants/motion';

type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function PressableScale({ style, children, onPressIn, onPressOut, ...rest }: PressableScaleProps) {
  const [pressed, setPressed] = useState(false);
  const reducedMotion = useReducedMotion();
  const feedback = reducedMotion ? { opacity: pressed ? 0.7 : 1 } : { transform: [{ scale: pressed ? PressScale : 1 }] };

  return (
    <Pressable
      pressRetentionOffset={16}
      onPressIn={(event) => {
        setPressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        onPressOut?.(event);
      }}
      {...rest}>
      <Animated.View
        style={[
          style,
          feedback,
          {
            transitionProperty: reducedMotion ? 'opacity' : 'transform',
            transitionDuration: Duration.press,
            transitionTimingFunction: CssEase.out,
          },
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
