'use client';

import React from 'react';
import { AudioButton } from './AudioButton';
import { SpeechLocale, UzbekIntonationProfile } from '../utils/uzbekSpeech';
import { useAppLanguage } from '../i18n';

interface ExerciseInstructionBannerProps {
  moduleNumber: string;
  moduleName: string;
  instruction: string;
  hint?: string;
  textToSpeak: string;
  stepIndicator?: string;
  colorScheme?: 'emerald' | 'orange' | 'indigo' | 'violet' | 'rose' | 'sky';
  locale?: SpeechLocale;
  intonation?: UzbekIntonationProfile;
  targetSound?: string;
  className?: string;
  extraAction?: React.ReactNode;
}

export const ExerciseInstructionBanner: React.FC<ExerciseInstructionBannerProps> = ({
  moduleNumber,
  moduleName,
  instruction,
  hint,
  textToSpeak,
  stepIndicator,
  colorScheme = 'emerald',
  locale,
  intonation = 'instruction',
  targetSound,
  className = '',
  extraAction,
}) => {
  const { option, t } = useAppLanguage();
  const effectiveLocale = locale || option.locale;

  const schemeStyles = {
    emerald: {
      badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      tagText: 'text-emerald-700',
      border: 'border-emerald-200/80',
      gradient: 'from-emerald-50/60 to-white',
      accentBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20',
    },
    orange: {
      badgeBg: 'bg-orange-100 text-orange-800 border-orange-200',
      tagText: 'text-orange-700',
      border: 'border-orange-200/80',
      gradient: 'from-orange-50/60 to-white',
      accentBtn: 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/20',
    },
    indigo: {
      badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      tagText: 'text-indigo-700',
      border: 'border-indigo-200/80',
      gradient: 'from-indigo-50/60 to-white',
      accentBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20',
    },
    violet: {
      badgeBg: 'bg-violet-100 text-violet-800 border-violet-200',
      tagText: 'text-violet-700',
      border: 'border-violet-200/80',
      gradient: 'from-violet-50/60 to-white',
      accentBtn: 'bg-violet-600 hover:bg-violet-700 text-white shadow-violet-600/20',
    },
    rose: {
      badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
      tagText: 'text-rose-700',
      border: 'border-rose-200/80',
      gradient: 'from-rose-50/60 to-white',
      accentBtn: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20',
    },
    sky: {
      badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
      tagText: 'text-sky-700',
      border: 'border-sky-200/80',
      gradient: 'from-sky-50/60 to-white',
      accentBtn: 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/20',
    },
  };

  const scheme = schemeStyles[colorScheme];

  return (
    <div
      id="exercise-instruction-banner"
      className={`rounded-3xl p-5 sm:p-6 border bg-gradient-to-br ${scheme.gradient} ${scheme.border} shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${className}`}
    >
      <div className="space-y-1.5 max-w-xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${scheme.badgeBg}`}>
            {moduleNumber}
          </span>
          <span className="font-display font-bold text-slate-800 text-sm">
            {moduleName}
          </span>
          {stepIndicator && (
            <span className="text-xs font-bold text-slate-400 bg-white/90 border border-slate-200 px-2 py-0.5 rounded-full ml-auto sm:ml-0">
              {stepIndicator}
            </span>
          )}
        </div>

        <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 leading-snug">
          {instruction}
        </h3>

        {hint && (
          <p className="text-xs text-slate-600 flex items-center gap-1.5 font-medium">
            <span className="text-amber-500 font-bold">💡 {t('exercises.hintLabel')}:</span>
            <span>{hint}</span>
          </p>
        )}
      </div>

      {/* Prominent TTS Audio Listen Button & Extra Actions */}
      <div className="shrink-0 w-full sm:w-auto flex flex-wrap sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {extraAction}
          <AudioButton
            textToSpeak={textToSpeak}
            label={t('common.listen')}
            size="md"
            variant="instruction"
            locale={effectiveLocale}
            intonation={intonation}
            targetSound={targetSound}
            className="w-full sm:w-auto"
          />
        </div>
        <span className="hidden sm:inline text-[10px] text-slate-400 font-medium">
          {option.nativeName} ({effectiveLocale})
        </span>
      </div>
    </div>
  );
};
