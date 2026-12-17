import {
  MAX_SHOW_DAYS_AHEAD,
  localTimeSchema,
  seatTypes,
  type MovieSummary,
  type PartnerCinema,
  type ShowtimeFormat,
} from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { languageName } from '@/features/movies/format';
import { DateStrip } from '@/features/showtimes/components/date-strip';
import { MovieChoice } from '@/features/venues/components/movie-choice';
import { useAddShow } from '@/features/venues/hooks';
import { parsePriceMinor } from '@/features/venues/price';
import { Spacing } from '@/constants/theme';
import { en } from '@/i18n/locales/en';
import { closeScreen } from '@/lib/navigation';

const languages = Object.keys(en.languages);

type AddShowFormProps = {
  cinema: PartnerCinema;
  dates: string[];
  initialDate: string;
  timeZone: string;
  currency: string;
};

export function AddShowForm({ cinema, dates, initialDate, timeZone, currency }: AddShowFormProps) {
  const { t } = useTranslation();
  const addShow = useAddShow(cinema.id);
  const [movie, setMovie] = useState<MovieSummary | null>(null);
  const [movieMissing, setMovieMissing] = useState(false);
  const [screenId, setScreenId] = useState(cinema.screens[0]?.id);
  const [date, setDate] = useState(initialDate);
  const [language, setLanguage] = useState('hi');
  const [chosenFormat, setChosenFormat] = useState<ShowtimeFormat>('2d');
  const { control, handleSubmit } = useForm({
    defaultValues: { time: '', prices: { regular: '', premium: '', recliner: '' } },
  });
  const screen = cinema.screens.find(({ id }) => id === screenId);
  if (!screen) return null;
  const pricedTypes = seatTypes.filter((type) => screen.seatTypes.includes(type));
  const format = screen.formats.includes(chosenFormat) ? chosenFormat : screen.formats[0];

  const pickMovie = (picked: MovieSummary | null) => {
    setMovie(picked);
    setMovieMissing(false);
    if (picked && languages.includes(picked.originalLanguage)) setLanguage(picked.originalLanguage);
  };

  const submit = handleSubmit(({ time, prices }) => {
    if (!movie || !format) return;
    const priceMinor = Object.fromEntries(
      pricedTypes.map((type) => [type, parsePriceMinor(prices[type]) ?? undefined]),
    );
    addShow.mutate(
      { movieId: movie.id, screenId: screen.id, date, time, language, format, prices: priceMinor },
      { onSuccess: () => closeScreen() },
    );
  });

  return (
    <>
      <MovieChoice value={movie} onChange={pickMovie} />
      {movieMissing ? <AppText color="danger">{t('venue.chooseMovie')}</AppText> : null}
      <ChoiceGroup
        label={t('venue.screen')}
        options={cinema.screens.map(({ id, name }) => ({ value: id, label: name }))}
        selected={[screen.id]}
        onPress={setScreenId}
      />
      <View style={styles.dates}>
        <DateStrip dates={dates} value={date} onChange={setDate} />
        <AppText variant="caption" color="textMuted">
          {t('venue.datesAhead', { count: MAX_SHOW_DAYS_AHEAD })}
        </AppText>
      </View>
      <FormField
        control={control}
        name="time"
        label={t('venue.time', { zone: timeZone })}
        isValid={(value) => localTimeSchema.safeParse(value).success}
        invalidMessage={t('venue.timeInvalid')}
        placeholder="19:30"
        keyboardType="numbers-and-punctuation"
        maxLength={5}
      />
      <ChoiceGroup
        label={t('venue.language')}
        options={languages.map((value) => ({ value, label: languageName(value, t) }))}
        selected={[language]}
        onPress={setLanguage}
      />
      <ChoiceGroup
        label={t('venue.format')}
        options={screen.formats.map((value) => ({ value, label: t(`formats.${value}`) }))}
        selected={format ? [format] : []}
        onPress={setChosenFormat}
      />
      {pricedTypes.map((type) => (
        <FormField
          key={type}
          control={control}
          name={`prices.${type}`}
          label={t('venue.price', { type: t(`seatTypes.${type}`), currency })}
          isValid={(value) => parsePriceMinor(value) !== null}
          invalidMessage={t('venue.priceInvalid')}
          keyboardType="number-pad"
          maxLength={5}
        />
      ))}
      <FormError error={addShow.error} />
      <Button
        label={t('venue.saveShow')}
        loading={addShow.isPending}
        onPress={() => {
          setMovieMissing(!movie);
          void submit();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  dates: { gap: Spacing.sm },
});
