import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { searchCities } from '@/features/cities/city-search';
import { CityRow } from '@/features/cities/components/city-row';
import { CityTile } from '@/features/cities/components/city-tile';
import { useCities } from '@/features/cities/hooks';
import { useTheme } from '@/hooks/use-theme';
import { selectionTick } from '@/lib/haptics';
import { useCityStore } from '@/store/city';
import { closeScreen } from '@/lib/navigation';

export function CityChooser() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const chosen = useCityStore((state) => state.slug);
  const choose = useCityStore((state) => state.choose);
  const { data, isError, refetch } = useCities();
  const isSearching = text.trim().length > 0;
  const openCities = data?.filter(({ hasCinemas }) => hasCinemas) ?? [];

  const pick = (slug: string) => {
    selectionTick();
    choose(slug);
    closeScreen();
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior="padding" style={styles.root}>
        <View style={styles.top}>
          <View style={styles.titleRow}>
            <AppText variant="title" accessibilityRole="header" style={styles.root}>
              {t('city.title')}
            </AppText>
            {chosen ? <IconButton icon="close" label={t('common.close')} onPress={() => closeScreen()} /> : null}
          </View>
          <TextField
            label={t('city.search')}
            placeholder={t('city.searchHint')}
            value={text}
            onChangeText={setText}
            autoCorrect={false}
            maxLength={60}
          />
        </View>
        {data ? (
          <FlatList
            data={searchCities(data, text)}
            keyExtractor={({ slug }) => slug}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            ListHeaderComponent={
              isSearching ? undefined : (
                <View style={styles.sections}>
                  {openCities.length > 0 ? (
                    <>
                      <SectionHeader title={t('city.openNow')} />
                      <View style={styles.tiles}>
                        {openCities.map((city) => (
                          <CityTile
                            key={city.slug}
                            city={city}
                            selected={city.slug === chosen}
                            onPress={() => pick(city.slug)}
                          />
                        ))}
                      </View>
                    </>
                  ) : null}
                  <SectionHeader title={t('city.all')} />
                </View>
              )
            }
            ListEmptyComponent={<AppText color="textMuted">{t('city.noMatch')}</AppText>}
            renderItem={({ item }) => (
              <CityRow city={item} selected={item.slug === chosen} onPress={() => pick(item.slug)} />
            )}
          />
        ) : isError ? (
          <ErrorState message={t('city.loadFailed')} onRetry={() => void refetch()} />
        ) : (
          <View accessible accessibilityLabel={t('city.loading')} style={styles.loading}>
            <Skeleton height={96} />
            <Skeleton height={280} />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { gap: Spacing.lg, paddingTop: Spacing.lg, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: 44 },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl * 2 },
  sections: { gap: Spacing.md, paddingTop: Spacing.sm },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.lg },
  loading: { gap: Spacing.xl, padding: Spacing.lg },
});
