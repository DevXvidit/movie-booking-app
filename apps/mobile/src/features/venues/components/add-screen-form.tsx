import type { ShowtimeFormat } from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { usePartner } from '@/features/partners/hooks';
import { LayoutFields } from '@/features/venues/components/layout-fields';
import { ScreenFields } from '@/features/venues/components/screen-fields';
import { useAddScreen } from '@/features/venues/hooks';
import { buildLayout, hallLayouts, rowTotal, suggestScreenName } from '@/features/venues/layout';
import { closeScreen } from '@/lib/navigation';

export function AddScreenForm({ partnerId, cinemaId }: { partnerId: string; cinemaId: string }) {
  const { t } = useTranslation();
  const addScreen = useAddScreen(cinemaId);
  const cinema = usePartner(partnerId).data?.cinemas.find(({ id }) => id === cinemaId);
  const screens = cinema?.screens ?? [];
  const [formats, setFormats] = useState<ShowtimeFormat[]>(['2d']);
  const [layout, setLayout] = useState(hallLayouts.standard);
  const { control, handleSubmit } = useForm({
    defaultValues: { name: suggestScreenName(screens) },
    mode: 'onChange',
  });
  const hasRows = rowTotal(layout) > 0;

  const submit = handleSubmit(({ name }) => {
    if (!hasRows) return;
    addScreen.mutate({ name: name.trim(), formats, layout: buildLayout(layout) }, { onSuccess: () => closeScreen() });
  });

  return (
    <Screen>
      <ScreenHeader title={t('venue.addScreen')} subtitle={cinema?.name} />
      <ScreenFields control={control} otherScreens={screens} formats={formats} onFormatsChange={setFormats} />
      <LayoutFields value={layout} onChange={setLayout} />
      <AppText color={hasRows ? 'textMuted' : 'danger'}>{hasRows ? t('venue.layoutNote') : t('venue.noRows')}</AppText>
      <FormError error={addScreen.error} />
      <Button label={t('venue.saveScreen')} loading={addScreen.isPending} onPress={() => void submit()} />
    </Screen>
  );
}
