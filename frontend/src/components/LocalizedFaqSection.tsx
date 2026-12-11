'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Globe2, HelpCircle, BookOpenCheck } from 'lucide-react';
import { useAppLanguage } from '../i18n';
import {
  PUBLIC_SECTION_ROUTES,
  SEO_CONTENT,
  SUPPORTED_LANGS,
} from '../lib/seo';
import type { ViewMode } from '../types';

interface LocalizedFaqSectionProps {
  onNavigate?: (view: ViewMode) => void;
  isMobile?: boolean;
}

export const LocalizedFaqSection: React.FC<LocalizedFaqSectionProps> = ({
  onNavigate,
  isMobile = false,
}) => {
  const { lang } = useAppLanguage();
  const copy = SEO_CONTENT[lang];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="localized-seo-faq"
      aria-labelledby="localized-faq-heading"
      className="bg-white rounded-3xl p-5 sm:p-7 lg:p-8 border border-amber-200/80 shadow-xs space-y-6"
    >
      {/* Regional Overview & Heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700">
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>{copy.faqKicker}</span>
          </div>
          <h2
            id="localized-faq-heading"
            className="font-display font-black text-xl sm:text-2xl text-slate-900"
          >
            {copy.faqHeading}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {copy.aboutSummary}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 bg-amber-50/90 border border-amber-200/80 px-3.5 py-2 rounded-2xl shrink-0 self-start lg:self-end">
          <Globe2 className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{copy.regionBadge}</span>
        </div>
      </div>

      {/* Visible Accordion FAQ (1-to-1 synced with FAQPage JSON-LD) */}
      <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
        {copy.faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <article key={faq.question} className="bg-white">
              <h3 className="m-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-4 sm:px-5 py-4 text-left hover:bg-amber-50/40 transition-colors cursor-pointer"
                >
                  <span className="font-bold text-sm sm:text-base text-slate-800 leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-amber-600 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </h3>
              <div
                className={`px-4 sm:px-5 text-sm text-slate-600 leading-relaxed transition-all ${
                  isOpen ? 'pb-4 pt-0.5 block' : 'hidden'
                }`}
              >
                <p>{faq.answer}</p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Semantic Internal Links & Localized Editions Footer */}
      <div
        className={`grid ${
          isMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-3 gap-6'
        } pt-2`}
      >
        <div className={isMobile ? '' : 'lg:col-span-2 space-y-2.5'}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <BookOpenCheck className="w-4 h-4 text-amber-600" />
            <span>{copy.quickLinksHeading}</span>
          </div>
          <nav
            aria-label={copy.quickLinksHeading}
            className="flex flex-wrap gap-2 pt-1"
          >
            {PUBLIC_SECTION_ROUTES.slice(0, 9).map((route) => {
              const sec = copy.sections[route.slug];
              return (
                <Link
                  key={route.slug}
                  href={`/${lang}/${route.slug}`}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate(route.viewMode);
                    }
                  }}
                  className="text-xs font-semibold text-slate-700 hover:text-amber-700 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 px-3 py-1.5 rounded-xl transition-colors"
                >
                  {sec?.heading || route.slug}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Globe2 className="w-4 h-4 text-indigo-600" />
            <span>Notiq-Kids (4 Languages)</span>
          </div>
          <nav
            aria-label="Language editions"
            className="flex flex-wrap gap-2 pt-1"
          >
            {SUPPORTED_LANGS.map((altLang) => {
              const altCopy = SEO_CONTENT[altLang];
              const isActive = altLang === lang;
              return (
                <Link
                  key={altLang}
                  href={`/${altLang}`}
                  hrefLang={altCopy.htmlLang}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                    isActive
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  {altCopy.languageLabel}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
};
