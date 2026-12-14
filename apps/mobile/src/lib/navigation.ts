import { router, type Href } from 'expo-router';

const DOUBLE_TAP_MS = 600;

let lastOpenedAt = 0;

export function openScreen(href: Href) {
  const now = Date.now();
  if (now - lastOpenedAt < DOUBLE_TAP_MS) return;
  lastOpenedAt = now;
  router.push(href);
}
