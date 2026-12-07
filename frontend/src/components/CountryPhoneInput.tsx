'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';
import { useAppLanguage } from '../i18n';
import {
  COUNTRY_DIAL_OPTIONS,
  CountryDialOption,
  DEFAULT_COUNTRY_ISO2,
  PhoneLang,
  buildFullPhoneValue,
  formatLocalDigits,
  getCountryByIso2,
  parsePhoneValue,
  stripNonDigits,
  validatePhoneValue,
} from '../data/countryDialCodes';

interface CountryPhoneInputProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (fullValue: string) => void;
  required?: boolean;
  optionalTag?: string;
  defaultCountryIso2?: string;
  disabled?: boolean;
  error?: string | null;
  showInlineValidation?: boolean;
  onCountryChange?: (country: CountryDialOption) => void;
  className?: string;
  inputClassName?: string;
}

const SEARCH_PLACEHOLDERS: Record<PhoneLang, string> = {
  uz: 'Davlat yoki kod qidirish (+998)...',
  ru: 'Поиск страны или кода (+998)...',
  en: 'Search country or code (+998)...',
  kaa: 'Мәмлекет ямаса код излеў (+998)...',
};

const NO_COUNTRY_FOUND: Record<PhoneLang, string> = {
  uz: 'Davlat topilmadi',
  ru: 'Страна не найдена',
  en: 'No country found',
  kaa: 'Мәмлекет табылмады',
};

export const CountryPhoneInput: React.FC<CountryPhoneInputProps> = ({
  id,
  label,
  value,
  onChange,
  required = false,
  optionalTag,
  defaultCountryIso2 = DEFAULT_COUNTRY_ISO2,
  disabled = false,
  error,
  showInlineValidation = true,
  onCountryChange,
  className = '',
  inputClassName = '',
}) => {
  const { lang } = useAppLanguage();
  const phoneLang: PhoneLang =
    lang === 'ru' || lang === 'en' || lang === 'kaa' ? lang : 'uz';

  const generatedId = useId();
  const inputId = id || `country-phone-${generatedId}`;

  const [selectedIso2, setSelectedIso2] = useState<string>(() => {
    const parsed = parsePhoneValue(value, defaultCountryIso2);
    return parsed.country.iso2;
  });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [touched, setTouched] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = useMemo(
    () => getCountryByIso2(selectedIso2),
    [selectedIso2]
  );

  // Sync country if parent value changes programmatically to another dial code
  useEffect(() => {
    if (!value?.trim()) return;
    const parsed = parsePhoneValue(value, selectedIso2);
    if (parsed.country.iso2 !== selectedIso2) {
      setSelectedIso2(parsed.country.iso2);
    }
  }, [value]);

  const localDigits = useMemo(() => {
    const parsed = parsePhoneValue(value, selectedIso2);
    return parsed.localDigits;
  }, [value, selectedIso2]);

  const formattedLocal = useMemo(
    () => formatLocalDigits(selectedCountry, localDigits),
    [selectedCountry, localDigits]
  );

  const validation = useMemo(
    () =>
      validatePhoneValue(value, selectedCountry, {
        required,
        lang: phoneLang,
      }),
    [value, selectedCountry, required, phoneLang]
  );

  const displayedError =
    error ||
    (showInlineValidation && touched && !validation.valid ? validation.error : null);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_OPTIONS;
    return COUNTRY_DIAL_OPTIONS.filter((c) => {
      const nameMatch = Object.values(c.names).some((n) =>
        n.toLowerCase().includes(q)
      );
      const codeMatch =
        c.dialCode.toLowerCase().includes(q) ||
        stripNonDigits(c.dialCode).includes(stripNonDigits(q) || '__none__');
      const isoMatch = c.iso2.toLowerCase().includes(q);
      return nameMatch || codeMatch || isoMatch;
    });
  }, [searchQuery]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!dropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
        setSearchQuery('');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    if (dropdownOpen) {
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [dropdownOpen]);

  const handleSelectCountry = (country: CountryDialOption) => {
    setSelectedIso2(country.iso2);
    setDropdownOpen(false);
    setSearchQuery('');
    onCountryChange?.(country);

    if (localDigits) {
      onChange(buildFullPhoneValue(country, localDigits));
    }
  };

  const handleLocalInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // Handle paste of full international number like "+998901234567"
    if (raw.trim().startsWith('+')) {
      const parsed = parsePhoneValue(raw, selectedIso2);
      setSelectedIso2(parsed.country.iso2);
      onCountryChange?.(parsed.country);
      onChange(buildFullPhoneValue(parsed.country, parsed.localDigits));
      return;
    }

    const digits = stripNonDigits(raw).slice(0, selectedCountry.maxDigits);
    if (!digits) {
      onChange('');
      return;
    }
    onChange(buildFullPhoneValue(selectedCountry, digits));
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-extrabold text-slate-700 mb-1.5"
        >
          <span>{label}</span>
          {!required && optionalTag && (
            <span className="ml-1.5 font-semibold text-slate-400">
              ({optionalTag})
            </span>
          )}
        </label>
      )}

      <div
        className={`flex items-stretch rounded-xl border bg-slate-50/70 transition-all focus-within:bg-white focus-within:ring-2 ${
          displayedError
            ? 'border-rose-300 focus-within:border-rose-400 focus-within:ring-rose-200'
            : 'border-slate-200 focus-within:border-orange-400 focus-within:ring-orange-200'
        } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          disabled={disabled}
          aria-expanded={dropdownOpen}
          aria-haspopup="listbox"
          aria-label={`${selectedCountry.names[phoneLang]} ${selectedCountry.dialCode}`}
          className="inline-flex items-center gap-1.5 px-3 min-h-[42px] shrink-0 rounded-l-xl border-r border-slate-200 bg-white/80 hover:bg-orange-50/70 text-slate-800 text-sm font-extrabold transition-colors cursor-pointer"
        >
          <span className="text-base leading-none" aria-hidden="true">
            {selectedCountry.flag}
          </span>
          <span className="tabular-nums tracking-tight">
            {selectedCountry.dialCode}
          </span>
          <ChevronDown
            size={14}
            className={`text-slate-400 transition-transform ${
              dropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <input
          id={inputId}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={formattedLocal}
          onChange={handleLocalInputChange}
          onBlur={() => setTouched(true)}
          disabled={disabled}
          placeholder={selectedCountry.placeholder}
          aria-invalid={Boolean(displayedError)}
          className={`w-full min-h-[42px] px-3 py-2 bg-transparent rounded-r-xl text-sm font-semibold text-slate-800 placeholder:text-slate-400 outline-none tabular-nums ${inputClassName}`}
        />
      </div>

      {dropdownOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden"
        >
          <div className="p-2 border-b border-slate-100 bg-slate-50/80">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={SEARCH_PLACEHOLDERS[phoneLang]}
                className="w-full pl-8 pr-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl outline-none focus:border-orange-400"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-slate-50">
            {filteredCountries.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs font-semibold text-slate-400">
                {NO_COUNTRY_FOUND[phoneLang]}
              </div>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = country.iso2 === selectedCountry.iso2;
                return (
                  <button
                    key={country.iso2}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCountry(country)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-orange-50 text-orange-800 font-extrabold'
                        : 'hover:bg-slate-50 text-slate-700 font-semibold'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {country.flag}
                      </span>
                      <span className="truncate">{country.names[phoneLang]}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="tabular-nums font-bold text-slate-500">
                        {country.dialCode}
                      </span>
                      {isSelected && <Check size={14} className="text-orange-600" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {displayedError && (
        <p className="mt-1 text-[11px] font-bold text-rose-600">{displayedError}</p>
      )}
    </div>
  );
};
