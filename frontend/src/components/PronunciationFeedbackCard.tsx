'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  Square,
  Loader2,
  AudioLines,
  Target,
} from 'lucide-react';
import { PronunciationEvaluation, SpeechSummaryMetrics } from '../utils/speechAnalyzer';
import { audioManager } from '../utils/audio';
import { useAppLanguage } from '../i18n';

interface PronunciationFeedbackCardProps {
  evaluation: PronunciationEvaluation;
  targetSound?: string;
  acousticSummary?: SpeechSummaryMetrics | null;
  autoPlayAudio?: boolean;
  onToggleAutoPlay?: () => void;
  nextLevelAction?: React.ReactNode;
  compact?: boolean;
}

export const PronunciationFeedbackCard: React.FC<PronunciationFeedbackCardProps> = ({
  evaluation,
  targetSound,
  acousticSummary,
  autoPlayAudio = true,
  onToggleAutoPlay,
  nextLevelAction,
  compact = false,
}) => {
  const { lang, t } = useAppLanguage();
  const [isPlayingFeedback, setIsPlayingFeedback] = useState(false);
  const [isLoadingFeedbackAudio, setIsLoadingFeedbackAudio] = useState(false);
  const autoPlayedEvalRef = useRef<PronunciationEvaluation | null>(null);
  const mountedRef = useRef(true);

  const getScoreMeta = (score: number) => {
    if (score >= 80) {
      return {
        label: t('talaffuz.speechStatus.clear'),
        barClass: 'bg-emerald-500',
        textClass: 'text-emerald-700',
      };
    }
    if (score >= 60) {
      return {
        label: t('talaffuz.speechStatus.good'),
        barClass: 'bg-amber-500',
        textClass: 'text-amber-800',
      };
    }
    return {
      label: t('common.retry'),
      barClass: 'bg-rose-500',
      textClass: 'text-rose-700',
    };
  };

  const spokenText = (
    evaluation.spokenFeedbackText ||
    `${evaluation.praise} ${evaluation.clarityFeedback || ''} ${evaluation.pronunciationFeedback || evaluation.tip || ''}`
  ).trim();

  const stopFeedbackAudio = useCallback(() => {
    audioManager.stopSpeaking();
    if (mountedRef.current) {
      setIsPlayingFeedback(false);
      setIsLoadingFeedbackAudio(false);
    }
  }, []);

  const playFeedbackAudio = useCallback(() => {
    if (!spokenText && !evaluation.feedbackAudioBase64) return;

    const callbacks = {
      onStart: () => {
        if (mountedRef.current) {
          setIsLoadingFeedbackAudio(false);
          setIsPlayingFeedback(true);
        }
      },
      onEnd: () => {
        if (mountedRef.current) {
          setIsLoadingFeedbackAudio(false);
          setIsPlayingFeedback(false);
        }
      },
      onLoadingChange: (loading: boolean) => {
        if (mountedRef.current) {
          setIsLoadingFeedbackAudio(loading);
        }
      },
    };

    if (evaluation.feedbackAudioBase64) {
      audioManager.playBase64Audio(
        evaluation.feedbackAudioBase64,
        evaluation.feedbackAudioMimeType || 'audio/wav',
        callbacks
      );
      return;
    }

    audioManager.speakUzbekWithProfile(
      spokenText,
      {
        lang,
        intonation: evaluation.isSuccess ? 'celebration' : 'instruction',
        rate: 0.88,
        targetSound,
      },
      callbacks
    );
  }, [evaluation, spokenText, targetSound, lang]);

  const handleTogglePlayback = () => {
    if (isPlayingFeedback || isLoadingFeedbackAudio) {
      stopFeedbackAudio();
    } else {
      playFeedbackAudio();
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    if (!autoPlayAudio || autoPlayedEvalRef.current === evaluation) {
      return;
    }

    autoPlayedEvalRef.current = evaluation;
    const timer = window.setTimeout(() => {
      if (mountedRef.current) {
        playFeedbackAudio();
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
    };
  }, [evaluation, autoPlayAudio, playFeedbackAudio]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      audioManager.stopSpeaking();
    };
  }, []);

  const clarityScore = typeof evaluation.clarityScore === 'number'
    ? Math.max(0, Math.min(100, Math.round(evaluation.clarityScore)))
    : Math.max(0, Math.min(100, Math.round(acousticSummary?.averageClarity ?? evaluation.matchScore)));

  const pronunciationScore = typeof evaluation.pronunciationScore === 'number'
    ? Math.max(0, Math.min(100, Math.round(evaluation.pronunciationScore)))
    : Math.max(0, Math.min(100, Math.round(evaluation.matchScore)));

  const clarityMeta = getScoreMeta(clarityScore);
  const pronunciationMeta = getScoreMeta(pronunciationScore);

  return (
    <div
      className={`w-full rounded-2xl border text-left animate-in zoom-in-95 ${
        compact ? 'p-4 space-y-3.5' : 'p-5 sm:p-6 space-y-4'
      } ${
        evaluation.isSuccess
          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
          : 'bg-amber-50/80 border-amber-200 text-amber-950'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span
            className={`inline-flex items-center gap-1.5 font-bold ${
              evaluation.isSuccess ? 'text-emerald-700' : 'text-amber-800'
            }`}
          >
            {evaluation.isSuccess ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>
              {evaluation.isSuccess ? t('common.correct') : t('common.wrong')}
            </span>
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-slate-600">
            {t('talaffuz.heardText')}:{' '}
            <strong className="text-slate-900">
              {evaluation.transcript ? `«${evaluation.transcript}»` : '—'}
            </strong>
          </span>
        </div>

        {onToggleAutoPlay && (
          <button
            type="button"
            onClick={onToggleAutoPlay}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
          >
            {autoPlayAudio ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>{autoPlayAudio ? t('nav.soundOn') : t('nav.soundOff')}</span>
          </button>
        )}
      </div>

      <h4 className={`font-display font-bold text-slate-900 ${compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'}`}>
        {evaluation.praise}
      </h4>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white/90 rounded-xl border border-slate-200/80 p-3.5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <AudioLines className="w-4 h-4 text-sky-600 shrink-0" />
              <span>{t('talaffuz.clarityScore')}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className={`text-[11px] font-bold ${clarityMeta.textClass}`}>
                {clarityMeta.label}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-bold text-sm text-slate-900">
                {clarityScore}%
              </span>
            </div>
          </div>

          <div
            className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
            role="progressbar"
            aria-valuenow={clarityScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('talaffuz.clarityScore')}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${clarityMeta.barClass}`}
              style={{ width: `${clarityScore}%` }}
            />
          </div>

          {evaluation.clarityFeedback && (
            <p className="text-xs text-slate-700 leading-relaxed">
              {evaluation.clarityFeedback}
            </p>
          )}
        </div>

        <div className="bg-white/90 rounded-xl border border-slate-200/80 p-3.5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Target className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{t('talaffuz.pronunciationScore')}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className={`text-[11px] font-bold ${pronunciationMeta.textClass}`}>
                {pronunciationMeta.label}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-bold text-sm text-slate-900">
                {pronunciationScore}%
              </span>
            </div>
          </div>

          <div
            className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
            role="progressbar"
            aria-valuenow={pronunciationScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('talaffuz.pronunciationScore')}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${pronunciationMeta.barClass}`}
              style={{ width: `${pronunciationScore}%` }}
            />
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">
            {evaluation.pronunciationFeedback || evaluation.tip}
          </p>

          {evaluation.targetSoundNote && (
            <p className="text-[11px] text-slate-600 pt-1.5 border-t border-slate-100">
              <span className="font-bold text-slate-800">
                {targetSound ? `${targetSound} (${t('common.soundSuffix')}): ` : `${t('talaffuz.aiTip')}: `}
              </span>
              <span>{evaluation.targetSoundNote}</span>
            </p>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isPlayingFeedback
                ? 'bg-sky-600 text-white animate-pulse'
                : 'bg-white text-sky-700 border border-slate-200'
            }`}
          >
            <Volume2 className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 block">
              {t('talaffuz.aiTip')}
            </span>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
              {spokenText}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlayback}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
              isPlayingFeedback
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-sky-600 hover:bg-sky-700 text-white'
            }`}
          >
            {isLoadingFeedbackAudio ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlayingFeedback ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>
              {isLoadingFeedbackAudio
                ? t('common.loading')
                : isPlayingFeedback
                ? t('common.stop')
                : t('common.listen')}
            </span>
          </button>

          {nextLevelAction}
        </div>
      </div>
    </div>
  );
};
