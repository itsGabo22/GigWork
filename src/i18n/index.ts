import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';

import { readPref, storageKeys, writePref } from '@/lib/storage';

import en from './locales/en';
import es from './locales/es';
import { defaultLanguage, languages, type Language } from './types';

export { formatCOP, formatEngine } from './format';
export { languages, type Language } from './types';

const isLanguage = (v: unknown): v is Language =>
  typeof v === 'string' && (languages as readonly string[]).includes(v);

/** Device language if supported, else Spanish (es-CO). */
export function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode;
  return isLanguage(code) ? code : defaultLanguage;
}

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: deviceLanguage(),
  fallbackLng: defaultLanguage,
  supportedLngs: [...languages],
  interpolation: { escapeValue: false },
  returnNull: false,
  initAsync: false,
});

/** Applies the persisted user override (if any). Call once at startup. */
export async function hydrateLanguage(): Promise<void> {
  const saved = await readPref(storageKeys.language);
  if (isLanguage(saved) && saved !== i18n.language) await i18n.changeLanguage(saved);
}

export async function setLanguage(lang: Language): Promise<void> {
  await i18n.changeLanguage(lang);
  await writePref(storageKeys.language, lang);
}

/** Current language, typed. */
export function useLanguage(): Language {
  const { i18n: inst } = useTranslation();
  return isLanguage(inst.language) ? inst.language : defaultLanguage;
}

export default i18n;
