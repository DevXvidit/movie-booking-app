import * as Notifications from 'expo-notifications';
import { useRootNavigationState } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useBookings } from '@/features/bookings/hooks';
import { syncReminders } from '@/features/reminders/reminders';
import { openScreen } from '@/lib/navigation';
import { useSessionStore } from '@/store/session';

export function ShowReminders() {
  const { t, i18n } = useTranslation();
  const isLoggedIn = useSessionStore((state) => state.token !== null);
  const { data } = useBookings();
  const upcoming = isLoggedIn ? data?.upcoming : undefined;
  const navigationReady = Boolean(useRootNavigationState()?.key);
  const opened = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (isLoggedIn && !upcoming) return;
    syncReminders(upcoming ?? [], t, i18n.language).catch(() => undefined);
  }, [isLoggedIn, upcoming, t, i18n.language]);

  useEffect(() => {
    const bookingId = opened?.notification.request.content.data?.bookingId;
    if (!navigationReady || !isLoggedIn || typeof bookingId !== 'string') return;
    Notifications.clearLastNotificationResponse();
    openScreen({ pathname: '/bookings/[id]', params: { id: bookingId } });
  }, [opened, navigationReady, isLoggedIn]);

  return null;
}
