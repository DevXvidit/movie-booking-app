import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, StyleSheet } from 'react-native';
import Animated, { useAnimatedScrollHandler, type ScrollHandlerProcessed } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { BottomLight } from '@/components/ui/bottom-light';
import { Spacing, TabBar } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { followScroll } from '@/lib/tab-bar-motion';

type ScreenProps = {
  edges?: Edge[];
  bleed?: boolean;
  aboveTabBar?: boolean;
  onRefresh?: () => Promise<unknown>;
  onScroll?: ScrollHandlerProcessed<Record<string, unknown>>;
  overlay?: ReactNode;
  children: ReactNode;
};

export function Screen({
  edges = ['top'],
  bleed = false,
  aboveTabBar = false,
  onRefresh,
  onScroll,
  overlay,
  children,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [isPulled, setIsPulled] = useState(false);
  const tabBarSpace = { paddingBottom: insets.bottom + TabBar.height + TabBar.margin * 2 + Spacing.lg };

  const moveTabBar = useAnimatedScrollHandler(({ contentOffset, contentSize, layoutMeasurement }) => {
    followScroll(contentOffset.y, contentSize.height - layoutMeasurement.height);
  });

  const pull = (refresh: () => Promise<unknown>) => {
    setIsPulled(true);
    void refresh().finally(() => setIsPulled(false));
  };

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: colors.background }]}>
      {aboveTabBar ? null : <BottomLight />}
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === 'android'} style={styles.root}>
        <Animated.ScrollView
          contentContainerStyle={[styles.content, !bleed && styles.padded, aboveTabBar && tabBarSpace]}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onScroll={aboveTabBar ? moveTabBar : onScroll}
          scrollEventThrottle={16}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={isPulled}
                onRefresh={() => pull(onRefresh)}
                tintColor={colors.accent}
                colors={[colors.accent]}
                progressBackgroundColor={colors.surfaceMuted}
              />
            ) : undefined
          }>
          {children}
        </Animated.ScrollView>
      </KeyboardAvoidingView>
      {overlay}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: Spacing.xxl, gap: Spacing.lg },
  padded: { paddingHorizontal: Spacing.lg },
});
