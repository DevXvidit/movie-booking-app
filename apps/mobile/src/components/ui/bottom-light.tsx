import { StyleSheet, View } from 'react-native';

import { Gradients } from '@/constants/theme';

export function BottomLight() {
  return <View style={styles.light} />;
}

const styles = StyleSheet.create({
  light: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 160,
    backgroundImage: Gradients.bottomLight,
    pointerEvents: 'none',
  },
});
