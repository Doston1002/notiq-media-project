/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import i18n, { type i18n as I18nInstance } from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import {
  AppLanguage,
  LANGUAGE_STORAGE_KEY,
  resolveAppLanguage,
  getLanguageOption,
} from './types';
import { uz } from './locales/uz';
import { ru } from './locales/ru';
import { en } from './locales/en';
import { kaa } from './locales/kaa';

const RESOURCES = {
  uz: { translation: uz },
  ru: { translation: ru },
  en: { translation: en },
  kaa: { translation: kaa },
} as const;

function readInitialLanguageFromPathOrStorage(): AppLanguage {
  if (typeof window === 'undefined') return 'uz';
  const seg = window.location.pathname.split('/').filter(Boolean)[0];
  if (seg === 'uz' || seg === 'ru' || seg === 'en' || seg === 'kaa') {
    return seg;
  }
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved) return resolveAppLanguage(saved);
  } catch {
    // ignore storage access issues
  }
  return 'uz';
}

function syncHtmlLang(lang: AppLanguage): void {
  if (typeof document === 'undefined') return;
  const opt = getLanguageOption(lang);
  document.documentElement.lang = opt.locale;
}

const initialLanguage = readInitialLanguageFromPathOrStorage();

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: RESOURCES,
    lng: initialLanguage,
    fallbackLng: 'uz',
    initAsync: false,
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });
}

syncHtmlLang(initialLanguage);

i18n.on('languageChanged', (lng) => {
  const resolved = resolveAppLanguage(lng);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, resolved);
    }
  } catch {
    // ignore storage errors
  }
  syncHtmlLang(resolved);
});

// Isolated per-locale instances for concurrent SSR requests so languages never bleed across requests
const ssrInstances: Partial<Record<AppLanguage, I18nInstance>> = {};

export function getI18nForLocale(lang: AppLanguage): I18nInstance {
  const resolved = resolveAppLanguage(lang);
  if (typeof window === 'undefined') {
    if (!ssrInstances[resolved]) {
      const inst = i18n.createInstance();
      inst.use(initReactI18next).init({
        resources: RESOURCES,
        lng: resolved,
        fallbackLng: 'uz',
        initAsync: false,
        interpolation: {
          escapeValue: false,
        },
        react: {
          useSuspense: false,
        },
      });
      ssrInstances[resolved] = inst;
    }
    return ssrInstances[resolved]!;
  }
  return i18n;
}

export function syncLanguageSynchronously(lang: AppLanguage): void {
  const resolved = resolveAppLanguage(lang);
  if (i18n.language !== resolved) {
    void i18n.changeLanguage(resolved);
  }
  syncHtmlLang(resolved);
}

export function getCurrentLanguage(): AppLanguage {
  return resolveAppLanguage(i18n.language);
}

export async function changeAppLanguage(lang: AppLanguage): Promise<void> {
  const resolved = resolveAppLanguage(lang);
  if (getCurrentLanguage() === resolved) return;
  await i18n.changeLanguage(resolved);
}

export function useAppLanguage() {
  const { t, i18n: instance } = useTranslation();
  const lang = resolveAppLanguage(instance.language);
  const option = getLanguageOption(lang);
  return {
    lang,
    option,
    t,
    setLanguage: (next: AppLanguage) => {
      void changeAppLanguage(next);
    },
  };
}

export * from './types';
export default i18n;
