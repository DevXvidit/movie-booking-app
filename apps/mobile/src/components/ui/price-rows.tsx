import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Spacing } from '@/constants/theme';

export type PriceRow = { label: string; price: string; strong?: boolean };

export function PriceRows({ rows }: { rows: PriceRow[] }) {
  return rows.map(({ label, price, strong }) => (
    <View key={label} style={styles.row}>
      <AppText variant={strong ? 'subheading' : 'body'}>{label}</AppText>
      <AppText variant={strong ? 'subheading' : 'body'}>{price}</AppText>
    </View>
  ));
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.md },
});
