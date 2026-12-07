'use client';

import React, { useState, useEffect } from 'react';
import { Volume2, Loader2, Square } from 'lucide-react';
import { audioManager } from '../utils/audio';
import { SpeechLocale, UzbekIntonationProfile } from '../utils/uzbekSpeech';
import { useAppLanguage } from '../i18n';

interface AudioButtonProps {
  textToSpeak: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'subtle' | 'pill' | 'instruction';
  rate?: number;
  locale?: SpeechLocale;
  intonation?: UzbekIntonationProfile;
  targetSound?: string;
  className?: string;
  autoPlay?: boolean;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  textToSpeak,
  label,
  size = 'md',
  variant = 'primary',
  rate = 0.85,
  locale,
  intonation = 'instruction',
  targetSound,
  className = '',
}) => {
  const { lang, option, t } = useAppLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const effectiveLocale = locale || option.locale;

  useEffect(() => {
    return () => {
      if (isPlaying || isLoading) {
        audioManager.stopSpeaking();
      }
    };
  }, [isPlaying, isLoading]);

  const handleSpeak = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    if (isPlaying || isLoading) {
      audioManager.stopSpeaking();
      setIsLoading(false);
      setIsPlaying(false);
      return;
    }

    audioManager.speakUzbekWithProfile(
      textToSpeak,
      {
        lang,
        locale: effectiveLocale,
        intonation,
        rate,
        targetSound,
      },
      {
        onEnd: () => {
          setIsLoading(false);
          setIsPlaying(false);
        },
        onStart: () => {
          setIsLoading(false);
          setIsPlaying(true);
        },
        onLoadingChange: (loading) => {
          setIsLoading(loading);
        },
      }
    );
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs gap-1.5',
    md: 'px-3 py-2 text-sm gap-2',
    lg: 'px-4 py-3 text-base gap-2.5',
  };

  const variantClasses = {
    primary: 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-200 active:scale-95',
    subtle: 'bg-amber-100/80 hover:bg-amber-200 text-amber-900 border border-amber-300/60 active:scale-95',
    pill: 'bg-white hover:bg-amber-50 text-slate-700 border border-slate-200 shadow-xs active:scale-95 rounded-full',
    instruction: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold shadow-md shadow-orange-400/20 active:scale-95 rounded-2xl',
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <button
      id={`audio-btn-${textToSpeak.slice(0, 10).replace(/[^a-zA-Z0-9]/g, '')}`}
      type="button"
      onClick={handleSpeak}
      title={isPlaying ? t('common.stop') : isLoading ? t('common.loading') : `${t('common.listen')} (${effectiveLocale})`}
      className={`inline-flex items-center justify-center font-medium rounded-2xl transition-all cursor-pointer select-none ${sizeClasses[size]} ${variantClasses[variant]} ${
        isPlaying ? 'ring-4 ring-amber-400/60 scale-102' : ''
      } ${className}`}
      aria-label={label || t('common.listen')}
    >
      {isLoading ? (
        <Loader2 className={`${iconSize} animate-spin`} />
      ) : isPlaying ? (
        <Square className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} fill-current`} />
      ) : (
        <Volume2 className={iconSize} />
      )}
      {label && (
        <span className="whitespace-nowrap">
          {isLoading ? t('common.loading') : isPlaying ? t('common.stop') : label}
        </span>
      )}
    </button>
  );
};
