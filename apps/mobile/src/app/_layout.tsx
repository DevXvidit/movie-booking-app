import '@/i18n';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { DarkTheme, ThemeProvider, type Theme } from 'expo-router';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Appearance } from 'react-native';

import { BusyGuard } from '@/components/busy-guard';
import { Colors, FontFamily } from '@/constants/theme';
import { ShowReminders } from '@/features/reminders/components/show-reminders';

void SplashScreen.preventAutoHideAsync();
Appearance.setColorScheme('dark');

const queryClient = new QueryClient();

const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.border,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontsFailed] = useFonts({
    [FontFamily.regular]: require('@/assets/fonts/PlusJakartaSans_400Regular.ttf'),
    [FontFamily.medium]: require('@/assets/fonts/PlusJakartaSans_500Medium.ttf'),
    [FontFamily.semiBold]: require('@/assets/fonts/PlusJakartaSans_600SemiBold.ttf'),
    [FontFamily.bold]: require('@/assets/fonts/PlusJakartaSans_700Bold.ttf'),
  });
  const isReady = fontsLoaded || Boolean(fontsFailed);

  useEffect(() => {
    if (isReady) void SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="city" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="welcome" options={{ animation: 'fade', gestureEnabled: false }} />
        </Stack>
        <BusyGuard />
        <ShowReminders />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
