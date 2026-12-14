import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from '@/i18n/locales/en';

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  initAsync: false,
});

export { i18n };
