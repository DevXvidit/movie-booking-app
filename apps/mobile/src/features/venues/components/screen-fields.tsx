import { showtimeFormats, type PartnerCinema, type ShowtimeFormat } from '@movie-booking/shared';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ChoiceGroup } from '@/components/ui/choice-group';
import { FormField } from '@/components/ui/form-field';
import { isNameTaken } from '@/features/venues/layout';

type ScreenFieldsProps = {
  control: Control<{ name: string }>;
  otherScreens: PartnerCinema['screens'];
  formats: ShowtimeFormat[];
  onFormatsChange: (formats: ShowtimeFormat[]) => void;
};

export function ScreenFields({ control, otherScreens, formats, onFormatsChange }: ScreenFieldsProps) {
  const { t } = useTranslation();

  const toggle = (format: ShowtimeFormat) => {
    const next = showtimeFormats.filter((item) => (item === format) !== formats.includes(item));
    if (next.length > 0) onFormatsChange(next);
  };

  return (
    <>
      <FormField
        control={control}
        name="name"
        label={t('venue.screenName')}
        isValid={(value) => value.trim().length > 0 && !isNameTaken(value, otherScreens)}
        invalidMessage={t('venue.screenNameInvalid')}
        maxLength={40}
        selectTextOnFocus
      />
      <ChoiceGroup
        multiple
        label={t('venue.formats')}
        options={showtimeFormats.map((value) => ({ value, label: t(`formats.${value}`) }))}
        selected={formats}
        onPress={toggle}
      />
    </>
  );
}
