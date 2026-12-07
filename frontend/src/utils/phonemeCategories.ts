/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppLanguage } from '../i18n/types';

export type PhonemeCategoryId =
  | 'vowels'
  | 'fricatives'
  | 'plosives'
  | 'liquids'
  | 'nasals';

export type PhonemeCategoryFilter = 'all' | PhonemeCategoryId;

export const PHONEME_CATEGORY_ORDER: readonly PhonemeCategoryId[] = [
  'vowels',
  'fricatives',
  'plosives',
  'liquids',
  'nasals',
];

const VOWEL_SOUNDS = new Set([
  'A',
  'E',
  'I',
  'O',
  'U',
  "O'",
  'O‘',
  'А',
  'Е',
  'Ё',
  'И',
  'О',
  'У',
  'Ы',
  'Э',
  'Ю',
  'Я',
  'Ә',
  'Ө',
  'Ү',
]);

const FRICATIVE_SOUNDS = new Set([
  'S',
  'Z',
  'SH',
  'ZH',
  'TH',
  'F',
  'V',
  'H',
  'X',
  'GH',
  'KH',
  'С',
  'СЬ',
  'З',
  'ЗЬ',
  'Ш',
  'Ж',
  'Щ',
  'Ф',
  'В',
  'Х',
  'Ҳ',
  'Ғ',
]);

const PLOSIVE_AFFRICATE_SOUNDS = new Set([
  'P',
  'B',
  'T',
  'D',
  'K',
  'G',
  'Q',
  'CH',
  'J',
  'TS',
  'П',
  'Б',
  'Т',
  'Д',
  'К',
  'Г',
  'Қ',
  'Ч',
  'Ц',
]);

const LIQUID_GLIDE_SOUNDS = new Set([
  'R',
  'L',
  'W',
  'Y',
  'Р',
  'РЬ',
  'Л',
  'ЛЬ',
  'Й',
]);

const NASAL_SOUNDS = new Set(['M', 'N', 'NG', 'М', 'Н', 'Ң']);

export function classifyPhonemeCategory(sound: string): PhonemeCategoryId {
  const normalized = (sound || '').trim().toUpperCase();
  if (VOWEL_SOUNDS.has(normalized)) return 'vowels';
  if (FRICATIVE_SOUNDS.has(normalized)) return 'fricatives';
  if (PLOSIVE_AFFRICATE_SOUNDS.has(normalized)) return 'plosives';
  if (LIQUID_GLIDE_SOUNDS.has(normalized)) return 'liquids';
  if (NASAL_SOUNDS.has(normalized)) return 'nasals';
  return 'fricatives';
}

export function matchesPhonemeCategory(
  sound: string,
  filter: PhonemeCategoryFilter
): boolean {
  if (filter === 'all') return true;
  return classifyPhonemeCategory(sound) === filter;
}

const CATEGORY_LABELS: Record<AppLanguage, Record<PhonemeCategoryFilter, string>> = {
  uz: {
    all: 'Barcha tovushlar',
    vowels: 'Unlilar (Vowels)',
    fricatives: 'Sirg‘aluvchi (Fricatives)',
    plosives: 'Portlovchi va afrikatlar (Plosives)',
    liquids: 'Sonor / R-L tovushlari (Liquids)',
    nasals: 'Burun tovushlari (Nasals)',
  },
  ru: {
    all: 'Все звуки',
    vowels: 'Гласные',
    fricatives: 'Фрикативные и свистящие',
    plosives: 'Взрывные и аффрикаты',
    liquids: 'Сонорные (Р, Л)',
    nasals: 'Носовые',
  },
  en: {
    all: 'All Phonemes',
    vowels: 'Vowels',
    fricatives: 'Fricatives',
    plosives: 'Plosives & Affricates',
    liquids: 'Liquids & Glides',
    nasals: 'Nasals',
  },
  kaa: {
    all: 'Барлық сеслер',
    vowels: 'Даўыслы сеслер',
    fricatives: 'Ысылдаўық ҳәм сызғырыўық',
    plosives: 'Жарылыўшы ҳәм аффрикатлар',
    liquids: 'Сонор сеслер (Р, Л)',
    nasals: 'Мурын сеслери',
  },
};

export function getPhonemeCategoryLabel(
  category: PhonemeCategoryFilter,
  lang: AppLanguage
): string {
  return (CATEGORY_LABELS[lang] || CATEGORY_LABELS.uz)[category];
}
