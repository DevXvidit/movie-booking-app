import {
  seatTypes,
  type MovieSummary,
  type PartnerCinema,
  type ShowtimeFormat,
} from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { languageName } from '@/features/movies/format';
import { BusyTimes } from '@/features/venues/components/busy-times';
import { MovieChoice } from '@/features/venues/components/movie-choice';
import { ShowDateField } from '@/features/venues/components/show-date-field';
import { ShowTimeField } from '@/features/venues/components/show-time-field';
import { useAddShow } from '@/features/venues/hooks';
import { parsePriceMinor } from '@/features/venues/price';
import { en } from '@/i18n/locales/en';
import { closeScreen } from '@/lib/navigation';

const languages = Object.keys(en.languages);

type AddShowFormProps = {
  cinema: PartnerCinema;
  today: string;
  initialDate: string;
  timeZone: string;
  currency: string;
};

export function AddShowForm({ cinema, today, initialDate, timeZone, currency }: AddShowFormProps) {
  const { t } = useTranslation();
  const addShow = useAddShow(cinema.id);
  const [movie, setMovie] = useState<MovieSummary | null>(null);
  const [isTried, setIsTried] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  const [screenId, setScreenId] = useState(cinema.screens[0]?.id);
  const [date, setDate] = useState(initialDate);
  const [language, setLanguage] = useState('hi');
  const [chosenFormat, setChosenFormat] = useState<ShowtimeFormat>('2d');
  const { control, handleSubmit } = useForm({
    defaultValues: { prices: { regular: '', premium: '', recliner: '' } },
  });
  const screen = cinema.screens.find(({ id }) => id === screenId);
  if (!screen) return null;
  const pricedTypes = seatTypes.filter((type) => screen.seatTypes.includes(type));
  const format = screen.formats.includes(chosenFormat) ? chosenFormat : screen.formats[0];

  const pickMovie = (picked: MovieSummary | null) => {
    setMovie(picked);
    if (picked && languages.includes(picked.originalLanguage)) setLanguage(picked.originalLanguage);
  };

  const submit = handleSubmit(({ prices }) => {
    if (!movie || !format || !time) return;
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
      {isTried && !movie ? <AppText color="danger">{t('venue.chooseMovie')}</AppText> : null}
      <ChoiceGroup
        label={t('venue.screen')}
        options={cinema.screens.map(({ id, name }) => ({ value: id, label: name }))}
        selected={[screen.id]}
        onPress={setScreenId}
      />
      <ShowDateField today={today} value={date} onChange={setDate} />
      <ShowTimeField
        value={time}
        timeZone={timeZone}
        error={isTried && !time ? t('venue.pickTime') : undefined}
        onChange={setTime}
      />
      <BusyTimes cinemaId={cinema.id} screen={screen} date={date} />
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
          setIsTried(true);
          void submit();
        }}
      />
    </>
  );
}
