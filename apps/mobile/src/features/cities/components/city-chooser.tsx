import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { FilterChips } from '@/components/ui/filter-chips';
import { IconButton } from '@/components/ui/icon-button';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { openCitiesFirst, popularCities, searchCities } from '@/features/cities/city-search';
import { CityRow } from '@/features/cities/components/city-row';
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
  const popular = popularCities(data ?? []);

  const pick = (slug: string) => {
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
            data={searchCities(openCitiesFirst(data), text)}
            keyExtractor={({ slug }) => slug}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            ListHeaderComponent={
              isSearching ? undefined : (
                <View style={styles.sections}>
                  {popular.length > 0 ? (
                    <View style={styles.popular}>
                      <SectionHeader title={t('city.popular')} />
                      <FilterChips
                        options={popular.map(({ slug, name }) => ({ value: slug, label: name }))}
                        selected={chosen}
                        onChange={(slug) => (slug ? pick(slug) : closeScreen())}
                      />
                    </View>
                  ) : null}
                  <SectionHeader title={t('city.all')} />
                </View>
              )
            }
            ListEmptyComponent={<AppText color="textMuted">{t('city.noMatch')}</AppText>}
            renderItem={({ item }) => (
              <CityRow
                city={item}
                selected={item.slug === chosen}
                onPress={() => {
                  selectionTick();
                  pick(item.slug);
                }}
              />
            )}
          />
        ) : isError ? (
          <ErrorState message={t('city.loadFailed')} onRetry={() => void refetch()} />
        ) : (
          <View accessible accessibilityLabel={t('city.loading')} style={styles.loading}>
            <Skeleton height={44} />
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
  popular: { gap: Spacing.md, marginBottom: Spacing.md },
  loading: { gap: Spacing.xl, padding: Spacing.lg },
});
