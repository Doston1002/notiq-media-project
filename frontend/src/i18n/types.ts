/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppLanguage = 'uz' | 'ru' | 'en' | 'kaa';

export interface LanguageOption {
  code: AppLanguage;
  shortCode: string;
  nativeName: string;
  locale: string;
  browserSpeechLangs: string[];
  targetSounds: readonly string[];
}

export const LANGUAGE_STORAGE_KEY = 'notiq_kids_lang_v1';

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  {
    code: 'uz',
    shortCode: 'O‘Z',
    nativeName: 'O‘zbekcha',
    locale: 'uz-UZ',
    browserSpeechLangs: ['uz-UZ', 'uz'],
    targetSounds: ['R', 'L', 'S', 'SH', 'CH', 'Q'],
  },
  {
    code: 'ru',
    shortCode: 'РУ',
    nativeName: 'Русский',
    locale: 'ru-RU',
    browserSpeechLangs: ['ru-RU', 'ru'],
    targetSounds: ['Р', 'Рь', 'Л', 'Ль', 'С', 'Сь', 'З', 'Зь', 'Ц', 'Ш', 'Ж', 'Ч', 'Щ', 'К', 'Г', 'Х', 'Ы'],
  },
  {
    code: 'en',
    shortCode: 'EN',
    nativeName: 'English',
    locale: 'en-US',
    browserSpeechLangs: ['en-US', 'en-GB', 'en'],
    targetSounds: ['TH', 'R', 'L', 'S', 'Z', 'SH', 'ZH', 'CH', 'J', 'NG', 'W', 'V'],
  },
  {
    code: 'kaa',
    shortCode: 'ҚҚ',
    nativeName: 'Қарақалпақша',
    locale: 'kaa-UZ',
    browserSpeechLangs: ['kaa-UZ', 'kaa', 'kk-KZ', 'uz-UZ'],
    targetSounds: ['Р', 'Л', 'С', 'З', 'Ш', 'Ж', 'Ч', 'Қ', 'Ғ', 'Х', 'Ҳ', 'Ң', 'Ә', 'Ө', 'Ү', 'Ы'],
  },
] as const;

export const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['uz', 'ru', 'en', 'kaa'] as const;

export function getLanguageOption(lang: AppLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((item) => item.code === lang) || LANGUAGE_OPTIONS[0];
}

export function resolveAppLanguage(input?: string | null): AppLanguage {
  if (!input) return 'uz';
  const norm = input.trim().toLowerCase();
  if (norm === 'ru' || norm.startsWith('ru-')) return 'ru';
  if (norm === 'en' || norm.startsWith('en-')) return 'en';
  if (norm === 'kaa' || norm.startsWith('kaa-') || norm === 'kk' || norm === 'qr') return 'kaa';
  return 'uz';
}

export function getTargetSoundsForLang(lang: AppLanguage): readonly string[] {
  return getLanguageOption(lang).targetSounds;
}

export function getSpeechLocale(lang: AppLanguage): string {
  return getLanguageOption(lang).locale;
}

