import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './en.json';
import tr from './tr.json';

const LOCALE_KEY = 'codelab_locale';

export const resources = {
  en: { translation: en },
  tr: { translation: tr },
} as const;

export type AppLocale = keyof typeof resources;

async function detectLocale(): Promise<AppLocale> {
  const stored = await AsyncStorage.getItem(LOCALE_KEY);
  if (stored === 'en' || stored === 'tr') return stored;
  const device = Localization.getLocales()[0]?.languageCode;
  return device === 'tr' ? 'tr' : 'en';
}

let initialized = false;

export async function initI18n() {
  if (initialized) return i18n;
  const lng = await detectLocale();
  await i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
  initialized = true;
  return i18n;
}

export async function setAppLocale(locale: AppLocale) {
  await AsyncStorage.setItem(LOCALE_KEY, locale);
  await i18n.changeLanguage(locale);
}

export { i18n };