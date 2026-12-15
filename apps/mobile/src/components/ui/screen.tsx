import type { ReactNode } from 'react';
import { RefreshControl, StyleSheet } from 'react-native';
import Animated, { type ScrollHandlerProcessed } from 'react-native-reanimated';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScreenProps = {
  title?: string;
  edges?: Edge[];
  bleed?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  onScroll?: ScrollHandlerProcessed<Record<string, unknown>>;
  overlay?: ReactNode;
  children: ReactNode;
};

export function Screen({
  title,
  edges = ['top'],
  bleed = false,
  refreshing = false,
  onRefresh,
  onScroll,
  overlay,
  children,
}: ScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: colors.background }]}>
      <Animated.ScrollView
        contentContainerStyle={[styles.content, !bleed && styles.padded]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textMuted} />
          ) : undefined
        }>
        {title ? (
          <AppText variant="title" accessibilityRole="header" style={styles.title}>
            {title}
          </AppText>
        ) : null}
        {children}
      </Animated.ScrollView>
      {overlay}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: Spacing.xxl, gap: Spacing.lg },
  padded: { paddingHorizontal: Spacing.lg },
  title: { marginTop: Spacing.lg },
});
