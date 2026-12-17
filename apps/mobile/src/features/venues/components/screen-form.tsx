import type { PartnerCinema, ScreenDetails } from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { LayoutFields } from '@/features/venues/components/layout-fields';
import { RemoveScreen } from '@/features/venues/components/remove-screen';
import { ScreenFields } from '@/features/venues/components/screen-fields';
import { SeatPreview } from '@/features/venues/components/seat-preview';
import { useUpdateScreen } from '@/features/venues/hooks';
import { buildLayout, layoutChoiceOf, rowTotal, type LayoutChoice } from '@/features/venues/layout';
import { closeScreen } from '@/lib/navigation';

type ScreenFormProps = { cinemaId: string; screen: ScreenDetails; otherScreens: PartnerCinema['screens'] };

export function ScreenForm({ cinemaId, screen, otherScreens }: ScreenFormProps) {
  const { t } = useTranslation();
  const update = useUpdateScreen(cinemaId, screen.id);
  const [formats, setFormats] = useState(screen.formats);
  const [layout, setLayout] = useState<LayoutChoice | null>(null);
  const { control, handleSubmit, formState } = useForm({ defaultValues: { name: screen.name }, mode: 'onChange' });
  const isLocked = screen.upcomingShows > 0;
  const hasRows = !layout || rowTotal(layout) > 0;
  const formatsChanged = [...formats].sort().join() !== [...screen.formats].sort().join();
  const isChanged = formState.isDirty || formatsChanged || layout !== null;

  const submit = handleSubmit(({ name }) => {
    if (!hasRows) return;
    update.mutate(
      { name: name.trim(), formats, layout: layout ? buildLayout(layout) : undefined },
      { onSuccess: () => closeScreen() },
    );
  });

  return (
    <>
      <ScreenFields control={control} otherScreens={otherScreens} formats={formats} onFormatsChange={setFormats} />
      {layout ? (
        <>
          <LayoutFields value={layout} onChange={setLayout} />
          {hasRows ? null : <AppText color="danger">{t('venue.noRows')}</AppText>}
          <Button variant="secondary" label={t('venue.keepSeats')} onPress={() => setLayout(null)} />
        </>
      ) : (
        <>
          <AppText variant="label">{t('venue.seats')}</AppText>
          <SeatPreview layout={screen} />
          {isLocked ? (
            <AppText color="textMuted">{t('venue.seatsLocked', { count: screen.upcomingShows })}</AppText>
          ) : (
            <Button
              variant="secondary"
              icon="grid-outline"
              label={t('venue.changeSeats')}
              onPress={() => setLayout(layoutChoiceOf(screen))}
            />
          )}
        </>
      )}
      <FormError error={update.error} />
      {isChanged ? (
        <Button label={t('venue.saveChanges')} loading={update.isPending} onPress={() => void submit()} />
      ) : null}
      <RemoveScreen cinemaId={cinemaId} screen={screen} />
    </>
  );
}
