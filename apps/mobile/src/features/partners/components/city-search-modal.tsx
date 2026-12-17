import type { City } from '@movie-booking/shared';
import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { searchCities } from '@/features/cities/city-search';
import { useTheme } from '@/hooks/use-theme';

type CitySearchModalProps = {
  cities: City[];
  onPick: (slug: string) => void;
  onClose: () => void;
};

export function CitySearchModal({ cities, onPick, onClose }: CitySearchModalProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');

  return (
    <Modal visible animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={[styles.search, { paddingTop: insets.top + Spacing.lg }]}>
          <TextField
            label={t('partner.searchCity')}
            value={text}
            onChangeText={setText}
            autoFocus
            autoCorrect={false}
            maxLength={60}
          />
        </View>
        <FlatList
          data={searchCities(cities, text)}
          keyExtractor={({ slug }) => slug}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          ListEmptyComponent={<AppText color="textMuted">{t('partner.noCities')}</AppText>}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => onPick(item.slug)}
              style={[styles.city, { borderBottomColor: colors.border }]}>
              <AppText variant="label">{item.name}</AppText>
              <AppText variant="caption" color="textMuted">
                {item.state}
              </AppText>
            </Pressable>
          )}
        />
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.sm }]}>
          <Button variant="secondary" label={t('partner.closeCities')} onPress={onClose} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  search: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  list: { paddingHorizontal: Spacing.lg },
  city: { minHeight: 56, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  footer: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
});
