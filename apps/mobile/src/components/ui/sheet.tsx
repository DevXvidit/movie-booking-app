import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useRef, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Duration, Ease } from '@/constants/motion';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SheetProps = {
  title: string;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
};

export function Sheet({ title, onClose, children }: SheetProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const panelHeight = useSharedValue(0);
  const isClosing = useSharedValue(false);
  const isOpened = useRef(false);

  const open = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    panelHeight.set(layout.height);
    if (isOpened.current) return;
    isOpened.current = true;
    progress.set(withTiming(1, { duration: Duration.sheetIn, easing: Ease.sheet }));
  };

  const close = useCallback(() => {
    if (isClosing.get()) return;
    isClosing.set(true);
    progress.set(
      withTiming(0, { duration: Duration.sheetOut, easing: Ease.out }, (finished) => {
        if (finished) scheduleOnRN(onClose);
      }),
    );
  }, [isClosing, onClose, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const panelStyle = useAnimatedStyle(() =>
    reducedMotion
      ? { opacity: progress.get() }
      : { transform: [{ translateY: (1 - progress.get()) * (panelHeight.get() || windowHeight) }] },
  );

  return (
    <Modal visible transparent animationType="none" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, backdropStyle]}>
          <Pressable accessibilityLabel={t('common.close')} style={styles.backdrop} onPress={close} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onLayout={open}
          style={[
            styles.panel,
            { backgroundColor: colors.surface, paddingBottom: insets.bottom + Spacing.lg },
            panelStyle,
          ]}>
          <View style={[styles.grabber, { backgroundColor: colors.border }]} />
          <View style={styles.header}>
            <AppText variant="heading" accessibilityRole="header" style={styles.title}>
              {title}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              hitSlop={Spacing.sm}
              onPress={close}
              style={[styles.close, { backgroundColor: colors.surfaceMuted }]}>
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>
          {children(close)}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1 },
  panel: {
    gap: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: Radius.pill },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  title: { flex: 1 },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.pill },
});
