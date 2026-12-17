import { useIsMutating } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

const SETTLE_MS = 350;

export function BusyGuard() {
  const isSending = useIsMutating() > 0;
  const [isBlocking, setIsBlocking] = useState(false);
  if (isSending && !isBlocking) setIsBlocking(true);

  useEffect(() => {
    if (isSending) return;
    const timer = setTimeout(() => setIsBlocking(false), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [isSending]);

  useEffect(() => {
    if (!isBlocking) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, [isBlocking]);

  return isBlocking ? <View style={styles.cover} /> : null;
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, zIndex: 1 },
});
