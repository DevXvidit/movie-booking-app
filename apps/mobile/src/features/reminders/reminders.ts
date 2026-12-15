import type { Booking } from '@movie-booking/shared';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import type { TFunction } from 'i18next';

import { formatShowTime } from '@/lib/dates';

const CHANNEL_ID = 'show-reminders';
const ID_PREFIX = 'booking-';
const REMIND_BEFORE_MS = 2 * 60 * 60 * 1000;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function ensureChannel(t: TFunction) {
  return Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: t('reminders.channel'),
    importance: AndroidImportance.HIGH,
  });
}

export async function askToSendReminders(t: TFunction): Promise<void> {
  await ensureChannel(t);
  await Notifications.requestPermissionsAsync();
}

export async function syncReminders(upcoming: Booking[], t: TFunction, locale: string): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const existing = scheduled.map(({ identifier }) => identifier).filter((id) => id.startsWith(ID_PREFIX));
  const wanted = new Map(upcoming.map((booking) => [`${ID_PREFIX}${booking.id}`, booking]));

  await Promise.all(
    existing.filter((id) => !wanted.has(id)).map((id) => Notifications.cancelScheduledNotificationAsync(id)),
  );
  if (wanted.size === 0 || !(await Notifications.getPermissionsAsync()).granted) return;

  await ensureChannel(t);
  for (const [identifier, { id, movie, cinema, showtime, seats }] of wanted) {
    const date = new Date(new Date(showtime.startsAt).getTime() - REMIND_BEFORE_MS);
    if (existing.includes(identifier) || date.getTime() <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: t('reminders.title', {
          movie: movie.title,
          time: formatShowTime(showtime.startsAt, cinema.timeZone, locale),
        }),
        body: t('reminders.body', {
          cinema: cinema.name,
          screen: showtime.screenName,
          seats: seats.map(({ label }) => label).join(', '),
        }),
        data: { bookingId: id },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID },
    });
  }
}
