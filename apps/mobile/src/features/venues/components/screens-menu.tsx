import type { PartnerCinema } from '@movie-booking/shared';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Menu, MenuRow } from '@/components/ui/menu';

type ScreensMenuProps = {
  screens: PartnerCinema['screens'];
  onOpen: (screenId: string) => void;
  onAdd: () => void;
};

export function ScreensMenu({ screens, onOpen, onAdd }: ScreensMenuProps) {
  const { t } = useTranslation();

  return (
    <>
      <Menu title={t('venue.screenCount', { count: screens.length })}>
        {screens.map(({ id, name, seatCount, formats }) => (
          <MenuRow
            key={id}
            icon="easel-outline"
            title={name}
            note={t('venue.screenNote', {
              count: seatCount,
              formats: formats.map((format) => t(`formats.${format}`)).join(', '),
            })}
            onPress={() => onOpen(id)}
          />
        ))}
      </Menu>
      <Button icon="add" label={t('venue.addScreen')} onPress={onAdd} />
    </>
  );
}
