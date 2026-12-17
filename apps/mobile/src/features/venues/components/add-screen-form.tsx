import { seatTypes, showtimeFormats, type ShowtimeFormat } from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Stepper } from '@/components/ui/stepper';
import { useAddScreen } from '@/features/venues/hooks';
import {
  buildLayout,
  MAX_ROWS,
  MAX_SEATS_PER_ROW,
  MIN_SEATS_PER_ROW,
  rowTotal,
  type LayoutChoice,
} from '@/features/venues/layout';
import { closeScreen } from '@/lib/navigation';

const aisles = ['none', 'middle', 'sides'] as const;

const startingLayout: LayoutChoice = {
  rows: { regular: 6, premium: 3, recliner: 0 },
  seatsPerRow: 14,
  aisle: 'sides',
};

export function AddScreenForm({ cinemaId }: { cinemaId: string }) {
  const { t } = useTranslation();
  const addScreen = useAddScreen(cinemaId);
  const [formats, setFormats] = useState<ShowtimeFormat[]>(['2d']);
  const [layout, setLayout] = useState(startingLayout);
  const { control, handleSubmit } = useForm({ defaultValues: { name: '' } });
  const rows = rowTotal(layout);
  const layoutError =
    rows === 0 ? t('venue.noRows') : rows > MAX_ROWS ? t('venue.tooManyRows', { count: MAX_ROWS }) : null;

  const toggleFormat = (format: ShowtimeFormat) =>
    setFormats((current) => {
      const next = current.includes(format) ? current.filter((item) => item !== format) : [...current, format];
      return next.length > 0 ? next : current;
    });

  const submit = handleSubmit(({ name }) => {
    if (layoutError) return;
    addScreen.mutate({ name: name.trim(), formats, layout: buildLayout(layout) }, { onSuccess: () => closeScreen() });
  });

  return (
    <Screen>
      <ScreenHeader title={t('venue.addScreen')} />
      <FormField
        control={control}
        name="name"
        label={t('venue.screenName')}
        isValid={(value) => value.trim().length > 0}
        invalidMessage={t('form.required')}
        placeholder="Audi 1"
        maxLength={40}
      />
      <ChoiceGroup
        multiple
        label={t('venue.formats')}
        options={showtimeFormats.map((value) => ({ value, label: t(`formats.${value}`) }))}
        selected={formats}
        onPress={toggleFormat}
      />
      <Card>
        {seatTypes.map((type) => (
          <Stepper
            key={type}
            label={t('venue.rows', { type: t(`seatTypes.${type}`) })}
            value={layout.rows[type]}
            min={0}
            max={MAX_ROWS}
            onChange={(count) => setLayout({ ...layout, rows: { ...layout.rows, [type]: count } })}
          />
        ))}
        <Stepper
          label={t('venue.seatsPerRow')}
          value={layout.seatsPerRow}
          min={MIN_SEATS_PER_ROW}
          max={MAX_SEATS_PER_ROW}
          onChange={(seatsPerRow) => setLayout({ ...layout, seatsPerRow })}
        />
      </Card>
      <ChoiceGroup
        label={t('venue.aisles')}
        options={aisles.map((value) => ({ value, label: t(`venue.aisle.${value}`) }))}
        selected={[layout.aisle]}
        onPress={(aisle) => setLayout({ ...layout, aisle })}
      />
      <AppText variant="label">{t('venue.seatTotal', { count: rows * layout.seatsPerRow })}</AppText>
      <AppText color={layoutError ? 'danger' : 'textMuted'}>{layoutError ?? t('venue.layoutFixed')}</AppText>
      <FormError error={addScreen.error} />
      <Button label={t('venue.saveScreen')} loading={addScreen.isPending} onPress={() => void submit()} />
    </Screen>
  );
}
