'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { AppLanguage, LANGUAGE_OPTIONS, useAppLanguage } from '../i18n';
import { audioManager } from '../utils/audio';
import { isSupportedLang } from '../lib/seo';

interface LanguageSwitcherProps {
  compact?: boolean;
  align?: 'left' | 'right';
  onLanguageChange?: (lang: AppLanguage) => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  compact = false,
  align = 'right',
  onLanguageChange,
}) => {
  const { lang, option, setLanguage, t } = useAppLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSelect = (next: AppLanguage) => {
    if (next !== lang) {
      audioManager.stopSpeaking();
      setLanguage(next);
      onLanguageChange?.(next);

      const parts = (pathname || '').split('/').filter(Boolean);
      if (parts.length > 0 && isSupportedLang(parts[0])) {
        parts[0] = next;
        router.push(`/${parts.join('/')}`, { scroll: false });
      } else {
        router.push(`/${next}`, { scroll: false });
      }
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        id="language-switcher-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('app.selectLanguage')}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`inline-flex items-center rounded-xl border border-amber-200/90 bg-white hover:bg-amber-50/80 text-slate-800 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          compact
            ? 'h-8 px-1.5 gap-1 text-[11px]'
            : 'h-8 px-1.5 gap-1 text-[11px] sm:h-9 sm:px-2.5 sm:gap-1.5 sm:text-xs'
        }`}
      >
        <Globe
          className={`w-3.5 h-3.5 text-amber-600 shrink-0 ${
            compact ? 'hidden' : 'hidden sm:block'
          }`}
        />
        <span>{option.shortCode}</span>
        {!compact && (
          <span className="hidden 2xl:inline text-slate-500 font-semibold">
            {option.nativeName}
          </span>
        )}
        <ChevronDown
          className={`text-slate-400 transition-transform shrink-0 ${
            compact ? 'w-3 h-3' : 'w-3 h-3 sm:w-3.5 sm:h-3.5'
          } ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t('app.selectLanguage')}
          className={`absolute top-full mt-2 w-48 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white border border-amber-200/90 shadow-xl py-1.5 z-50 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="px-3 py-1 text-[11px] font-bold text-slate-400">
            {t('app.selectLanguage')}
          </div>
          {LANGUAGE_OPTIONS.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(item.code)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-50 text-amber-900 font-bold'
                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center w-7 text-xs font-extrabold text-amber-700 shrink-0">
                    {item.shortCode}
                  </span>
                  <span className="truncate">{item.nativeName}</span>
                </span>
                {active && <Check className="w-4 h-4 text-amber-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
