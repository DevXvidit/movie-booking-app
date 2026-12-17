import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { FloatingTabBar } from '@/components/floating-tab-bar';
import { useTheme } from '@/hooks/use-theme';
import { useCityStore } from '@/store/city';
import { useWelcomeStore } from '@/store/welcome';

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isWelcomed = useWelcomeStore((state) => state.isDone);
  const hasCity = useCityStore((state) => state.slug !== null);

  if (!isWelcomed) return <Redirect href="/welcome" />;
  if (!hasCity) return <Redirect href="/city" />;

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.movies') }} />
      <Tabs.Screen name="upcoming" options={{ title: t('tabs.upcoming') }} />
      <Tabs.Screen name="tickets" options={{ title: t('tabs.tickets') }} />
      <Tabs.Screen name="search" options={{ title: t('tabs.search') }} />
    </Tabs>
  );
}
