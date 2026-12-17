import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';

export function SectionHeader({ title, note }: { title: string; note?: string }) {
  return (
    <View style={styles.text}>
      <AppText variant="heading" accessibilityRole="header">
        {title}
      </AppText>
      {note ? (
        <AppText variant="caption" color="textMuted">
          {note}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ text: { gap: 2 } });
