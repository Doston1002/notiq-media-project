/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PhoneLang = 'uz' | 'ru' | 'en' | 'kaa';

export interface CountryDialOption {
  iso2: string;
  flag: string;
  dialCode: string; // e.g. '+998'
  minDigits: number; // local digits excluding dial code
  maxDigits: number;
  groups: number[]; // formatting groups for local digits
  placeholder: string;
  names: Record<PhoneLang, string>;
}

export const COUNTRY_DIAL_OPTIONS: CountryDialOption[] = [
  {
    iso2: 'UZ',
    flag: '🇺🇿',
    dialCode: '+998',
    minDigits: 9,
    maxDigits: 9,
    groups: [2, 3, 2, 2],
    placeholder: '90 123 45 67',
    names: {
      uz: 'O‘zbekiston',
      ru: 'Узбекистан',
      en: 'Uzbekistan',
      kaa: 'Өзбекстан',
    },
  },
  {
    iso2: 'RU',
    flag: '🇷🇺',
    dialCode: '+7',
    minDigits: 10,
    maxDigits: 10,
    groups: [3, 3, 2, 2],
    placeholder: '912 345 67 89',
    names: {
      uz: 'Rossiya',
      ru: 'Россия',
      en: 'Russia',
      kaa: 'Россия',
    },
  },
  {
    iso2: 'KZ',
    flag: '🇰🇿',
    dialCode: '+7',
    minDigits: 10,
    maxDigits: 10,
    groups: [3, 3, 2, 2],
    placeholder: '701 123 45 67',
    names: {
      uz: 'Qozog‘iston',
      ru: 'Казахстан',
      en: 'Kazakhstan',
      kaa: 'Қазақстан',
    },
  },
  {
    iso2: 'KG',
    flag: '🇰🇬',
    dialCode: '+996',
    minDigits: 9,
    maxDigits: 9,
    groups: [3, 3, 3],
    placeholder: '700 123 456',
    names: {
      uz: 'Qirg‘iziston',
      ru: 'Кыргызстан',
      en: 'Kyrgyzstan',
      kaa: 'Қырғызстан',
    },
  },
  {
    iso2: 'TJ',
    flag: '🇹🇯',
    dialCode: '+992',
    minDigits: 9,
    maxDigits: 9,
    groups: [2, 3, 4],
    placeholder: '90 123 4567',
    names: {
      uz: 'Tojikiston',
      ru: 'Таджикистан',
      en: 'Tajikistan',
      kaa: 'Тәжикстан',
    },
  },
  {
    iso2: 'TM',
    flag: '🇹🇲',
    dialCode: '+993',
    minDigits: 8,
    maxDigits: 8,
    groups: [2, 6],
    placeholder: '65 123456',
    names: {
      uz: 'Turkmaniston',
      ru: 'Туркменистан',
      en: 'Turkmenistan',
      kaa: 'Түркменстан',
    },
  },
  {
    iso2: 'TR',
    flag: '🇹🇷',
    dialCode: '+90',
    minDigits: 10,
    maxDigits: 10,
    groups: [3, 3, 2, 2],
    placeholder: '532 123 45 67',
    names: {
      uz: 'Turkiya',
      ru: 'Турция',
      en: 'Turkey',
      kaa: 'Түркия',
    },
  },
  {
    iso2: 'AZ',
    flag: '🇦🇿',
    dialCode: '+994',
    minDigits: 9,
    maxDigits: 9,
    groups: [2, 3, 2, 2],
    placeholder: '50 123 45 67',
    names: {
      uz: 'Ozarbayjon',
      ru: 'Азербайджан',
      en: 'Azerbaijan',
      kaa: 'Әзербайжан',
    },
  },
  {
    iso2: 'US',
    flag: '🇺🇸',
    dialCode: '+1',
    minDigits: 10,
    maxDigits: 10,
    groups: [3, 3, 4],
    placeholder: '202 555 0143',
    names: {
      uz: 'AQSH',
      ru: 'США',
      en: 'United States',
      kaa: 'АҚШ',
    },
  },
  {
    iso2: 'GB',
    flag: '🇬🇧',
    dialCode: '+44',
    minDigits: 10,
    maxDigits: 10,
    groups: [4, 3, 3],
    placeholder: '7700 900 123',
    names: {
      uz: 'Buyuk Britaniya',
      ru: 'Великобритания',
      en: 'United Kingdom',
      kaa: 'Уллы Британия',
    },
  },
  {
    iso2: 'AE',
    flag: '🇦🇪',
    dialCode: '+971',
    minDigits: 9,
    maxDigits: 9,
    groups: [2, 3, 4],
    placeholder: '50 123 4567',
    names: {
      uz: 'BAA',
      ru: 'ОАЭ',
      en: 'United Arab Emirates',
      kaa: 'БАӘ',
    },
  },
  {
    iso2: 'DE',
    flag: '🇩🇪',
    dialCode: '+49',
    minDigits: 10,
    maxDigits: 11,
    groups: [3, 4, 4],
    placeholder: '151 2345 6789',
    names: {
      uz: 'Germaniya',
      ru: 'Германия',
      en: 'Germany',
      kaa: 'Германия',
    },
  },
  {
    iso2: 'KR',
    flag: '🇰🇷',
    dialCode: '+82',
    minDigits: 9,
    maxDigits: 10,
    groups: [2, 4, 4],
    placeholder: '10 1234 5678',
    names: {
      uz: 'Janubiy Koreya',
      ru: 'Южная Корея',
      en: 'South Korea',
      kaa: 'Қубла Корея',
    },
  },
  {
    iso2: 'UA',
    flag: '🇺🇦',
    dialCode: '+380',
    minDigits: 9,
    maxDigits: 9,
    groups: [2, 3, 2, 2],
    placeholder: '50 123 45 67',
    names: {
      uz: 'Ukraina',
      ru: 'Украина',
      en: 'Ukraine',
      kaa: 'Украина',
    },
  },
  {
    iso2: 'CN',
    flag: '🇨🇳',
    dialCode: '+86',
    minDigits: 11,
    maxDigits: 11,
    groups: [3, 4, 4],
    placeholder: '138 0013 8000',
    names: {
      uz: 'Xitoy',
      ru: 'Китай',
      en: 'China',
      kaa: 'Қытай',
    },
  },
];

export const DEFAULT_COUNTRY_ISO2 = 'UZ';

export function getCountryByIso2(iso2: string): CountryDialOption {
  return (
    COUNTRY_DIAL_OPTIONS.find((c) => c.iso2 === iso2) || COUNTRY_DIAL_OPTIONS[0]
  );
}

export function stripNonDigits(value: string): string {
  return String(value || '').replace(/\D/g, '');
}

export function formatLocalDigits(
  country: CountryDialOption,
  rawLocalDigits: string
): string {
  const digits = stripNonDigits(rawLocalDigits).slice(0, country.maxDigits);
  if (!digits) return '';

  const parts: string[] = [];
  let cursor = 0;
  for (const size of country.groups) {
    if (cursor >= digits.length) break;
    parts.push(digits.slice(cursor, cursor + size));
    cursor += size;
  }
  if (cursor < digits.length) {
    parts.push(digits.slice(cursor));
  }
  return parts.join(' ');
}

export function buildFullPhoneValue(
  country: CountryDialOption,
  rawLocalDigits: string
): string {
  const digits = stripNonDigits(rawLocalDigits).slice(0, country.maxDigits);
  if (!digits) return '';
  return `${country.dialCode} ${formatLocalDigits(country, digits)}`;
}

/**
 * Parses an existing full phone string (e.g. "+998 90 123 45 67") into
 * the matching CountryDialOption and local digits.
 */
export function parsePhoneValue(
  fullValue: string,
  fallbackIso2: string = DEFAULT_COUNTRY_ISO2
): { country: CountryDialOption; localDigits: string } {
  const trimmed = String(fullValue || '').trim();
  const fallback = getCountryByIso2(fallbackIso2);

  if (!trimmed) {
    return { country: fallback, localDigits: '' };
  }

  const allDigits = stripNonDigits(trimmed);
  if (!allDigits) {
    return { country: fallback, localDigits: '' };
  }

  // Sort by longest dial code first so +998 matches before +9, +380 before +3, etc.
  const sortedByCodeLen = [...COUNTRY_DIAL_OPTIONS].sort(
    (a, b) => stripNonDigits(b.dialCode).length - stripNonDigits(a.dialCode).length
  );

  // If fallback shares a dial code (like RU/KZ both +7), prefer fallback when its dial code matches
  const fallbackDialDigits = stripNonDigits(fallback.dialCode);
  if (
    trimmed.startsWith('+') &&
    allDigits.startsWith(fallbackDialDigits) &&
    allDigits.length > fallbackDialDigits.length
  ) {
    const rest = allDigits.slice(fallbackDialDigits.length).slice(0, fallback.maxDigits);
    return { country: fallback, localDigits: rest };
  }

  for (const option of sortedByCodeLen) {
    const codeDigits = stripNonDigits(option.dialCode);
    if (trimmed.startsWith('+') && allDigits.startsWith(codeDigits)) {
      const rest = allDigits.slice(codeDigits.length).slice(0, option.maxDigits);
      return { country: option, localDigits: rest };
    }
  }

  // If user pasted raw digits starting with country code (e.g. 998901234567)
  if (allDigits.startsWith(fallbackDialDigits) && allDigits.length >= fallbackDialDigits.length + fallback.minDigits) {
    return {
      country: fallback,
      localDigits: allDigits.slice(fallbackDialDigits.length).slice(0, fallback.maxDigits),
    };
  }

  return {
    country: fallback,
    localDigits: allDigits.slice(0, fallback.maxDigits),
  };
}

export function validatePhoneValue(
  fullValue: string,
  country: CountryDialOption,
  options: { required?: boolean; lang?: PhoneLang } = {}
): { valid: boolean; error: string | null } {
  const lang: PhoneLang = options.lang || 'uz';
  const trimmed = String(fullValue || '').trim();

  if (!trimmed) {
    if (options.required) {
      const msg: Record<PhoneLang, string> = {
        uz: 'Telefon raqamini kiriting',
        ru: 'Введите номер телефона',
        en: 'Please enter a phone number',
        kaa: 'Телефон номерин киритиң',
      };
      return { valid: false, error: msg[lang] };
    }
    return { valid: true, error: null };
  }

  const { localDigits } = parsePhoneValue(trimmed, country.iso2);
  if (localDigits.length === 0) {
    if (options.required) {
      const msg: Record<PhoneLang, string> = {
        uz: 'Telefon raqamini kiriting',
        ru: 'Введите номер телефона',
        en: 'Please enter a phone number',
        kaa: 'Телефон номерин киритиң',
      };
      return { valid: false, error: msg[lang] };
    }
    return { valid: true, error: null };
  }

  if (localDigits.length < country.minDigits || localDigits.length > country.maxDigits) {
    const digitRange =
      country.minDigits === country.maxDigits
        ? `${country.minDigits}`
        : `${country.minDigits}–${country.maxDigits}`;
    const msg: Record<PhoneLang, string> = {
      uz: `${country.names.uz} (${country.dialCode}) uchun ${digitRange} ta raqam kiriting`,
      ru: `Для ${country.names.ru} (${country.dialCode}) введите ${digitRange} цифр`,
      en: `Enter ${digitRange} digits for ${country.names.en} (${country.dialCode})`,
      kaa: `${country.names.kaa} (${country.dialCode}) ушын ${digitRange} сан киритиң`,
    };
    return { valid: false, error: msg[lang] };
  }

  return { valid: true, error: null };
}
