import { router, type Href } from 'expo-router';

const OPEN_PAUSE_MS = 600;
const CLOSE_PAUSE_MS = 400;

let lastOpenedAt = 0;
let lastClosedAt = 0;

export function openScreen(href: Href) {
  const now = Date.now();
  if (now - lastOpenedAt < OPEN_PAUSE_MS) return;
  lastOpenedAt = now;
  router.push(href);
}

export function closeScreen(fallback: Href = '/') {
  const now = Date.now();
  if (now - lastClosedAt < CLOSE_PAUSE_MS) return;
  lastClosedAt = now;
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
