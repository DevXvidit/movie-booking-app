import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

export function useKeyboardOpen(): boolean {
  const [isOpen, setIsOpen] = useState(() => Keyboard.isVisible());

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setIsOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setIsOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return isOpen;
}
