import { buildSeatsFromTemplate, seatTypes } from '@movie-booking/shared';
import { useTranslation } from 'react-i18next';

import { Card } from '@/components/ui/card';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { Stepper } from '@/components/ui/stepper';
import { SeatPreview } from '@/features/venues/components/seat-preview';
import {
  buildLayout,
  hallLayouts,
  hallSizes,
  MAX_ROWS,
  MAX_SEATS_PER_ROW,
  MIN_SEATS_PER_ROW,
  rowTotal,
  type LayoutChoice,
} from '@/features/venues/layout';

const aisles = ['none', 'middle', 'sides'] as const;

type LayoutFieldsProps = { value: LayoutChoice; onChange: (layout: LayoutChoice) => void };

export function LayoutFields({ value, onChange }: LayoutFieldsProps) {
  const { t } = useTranslation();
  const rows = rowTotal(value);
  const freeRows = MAX_ROWS - rows;

  return (
    <>
      <ChoiceGroup
        label={t('venue.hallSize')}
        options={hallSizes.map((size) => ({ value: size, label: t(`venue.hall.${size}`) }))}
        selected={hallSizes.filter((size) => hallLayouts[size] === value)}
        onPress={(size) => onChange(hallLayouts[size])}
      />
      {rows > 0 ? <SeatPreview layout={buildSeatsFromTemplate(buildLayout(value))} /> : null}
      <Card>
        {seatTypes.map((type) => (
          <Stepper
            key={type}
            label={t('venue.rows', { type: t(`seatTypes.${type}`) })}
            value={value.rows[type]}
            min={0}
            max={value.rows[type] + freeRows}
            onChange={(count) => onChange({ ...value, rows: { ...value.rows, [type]: count } })}
          />
        ))}
        <Stepper
          label={t('venue.seatsPerRow')}
          value={value.seatsPerRow}
          min={MIN_SEATS_PER_ROW}
          max={MAX_SEATS_PER_ROW}
          onChange={(seatsPerRow) => onChange({ ...value, seatsPerRow })}
        />
      </Card>
      <ChoiceGroup
        label={t('venue.aisles')}
        options={aisles.map((aisle) => ({ value: aisle, label: t(`venue.aisle.${aisle}`) }))}
        selected={[value.aisle]}
        onPress={(aisle) => onChange({ ...value, aisle })}
      />
    </>
  );
}
