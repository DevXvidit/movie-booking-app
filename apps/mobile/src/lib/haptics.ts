import * as Haptics from 'expo-haptics';

export function selectionTick() {
  void Haptics.selectionAsync().catch(() => undefined);
}

export function errorBuzz() {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
}
