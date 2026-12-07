'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Wind, 
  Smile, 
  ChevronRight, 
  CheckCircle2, 
  ArrowRight,
  Info,
  Timer
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { WarmUpExercise, WarmUpCategory, WarmUpPhase } from '../types';
import { getWarmUpExercisesByLang } from '../data/contentRegistry';
import { warmUpAudioEngine } from '../utils/warmUpAudio';
import { audioManager } from '../utils/audio';
import { useAppLanguage, AppLanguage } from '../i18n';

interface AudioWarmUpProps {
  onEarnStars?: (count: number) => void;
  onNavigateToExercises?: () => void;
  isCompact?: boolean;
  onWarmUpCompleted?: (exercise: WarmUpExercise) => void;
  isMobile?: boolean;
  onRequireAuth?: () => void;
}

const PHASE_LABELS: Record<AppLanguage, {
  inhale: string; hold: string; exhale: string; smile: string; tube: string; action: string;
  voiceGuide: string; musicOnly: string; pause: string; nextWarmup: string; tipTitle: string;
}> = {
  uz: {
    inhale: 'Nafas oling', hold: 'Ushlab turing', exhale: 'Sekin chiqaring',
    smile: 'Keng tabassum', tube: 'Trubochka', action: 'Chaqqon til',
    voiceGuide: 'Logoped ovozi', musicOnly: 'Musiqiy', pause: 'To‘xtatish',
    nextWarmup: 'Keyingi mashq', tipTitle: 'Logoped maslahati:',
  },
  ru: {
    inhale: 'Вдохните', hold: 'Задержите', exhale: 'Плавно выдохните',
    smile: 'Широкая улыбка', tube: 'Трубочка', action: 'Ловкий язычок',
    voiceGuide: 'Голос логопеда', musicOnly: 'Музыка', pause: 'Пауза',
    nextWarmup: 'Следующее', tipTitle: 'Совет логопеда:',
  },
  en: {
    inhale: 'Breathe in', hold: 'Hold gently', exhale: 'Breathe out',
    smile: 'Big smile', tube: 'Lip tube', action: 'Active tongue',
    voiceGuide: 'Coach voice', musicOnly: 'Tone only', pause: 'Pause',
    nextWarmup: 'Next warm-up', tipTitle: 'Speech coach tip:',
  },
  kaa: {
    inhale: 'Дем алың', hold: 'Услап турың', exhale: 'Әсте шығарың',
    smile: 'Кең күлимсиреў', tube: 'Трубочка', action: 'Шаққан тил',
    voiceGuide: 'Логопед даўысы', musicOnly: 'Музыкалық', pause: 'Тоқтатыў',
    nextWarmup: 'Кейинги шынығыў', tipTitle: 'Логопед мәсләҳәти:',
  },
};

export const AudioWarmUp: React.FC<AudioWarmUpProps> = ({
  onEarnStars,
  onNavigateToExercises,
  onWarmUpCompleted,
  isMobile = false,
  onRequireAuth,
}) => {
  const { lang, option, t } = useAppLanguage();
  const exercises = useMemo(() => getWarmUpExercisesByLang(lang), [lang]);
  const labels = PHASE_LABELS[lang];

  const [selectedCategory, setSelectedCategory] = useState<'all' | WarmUpCategory>('all');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(() => exercises[0]?.id || '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [completedExerciseIds, setCompletedExerciseIds] = useState<string[]>([]);

  const timerRef = useRef<number | null>(null);
  const lastSpokenPhaseRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    warmUpAudioEngine.stopAllAudio();
    audioManager.stopSpeaking();
    setSelectedCategory('all');
    setSelectedExerciseId(exercises[0]?.id || '');
    setElapsedSeconds(0);
    setIsPlaying(false);
    setIsCompleted(false);
    lastSpokenPhaseRef.current = null;
  }, [lang, exercises]);

  const activeExercise: WarmUpExercise =
    exercises.find((ex) => ex.id === selectedExerciseId) || exercises[0];

  const totalDuration = activeExercise.durationSeconds;
  const remainingSeconds = Math.max(0, totalDuration - elapsedSeconds);
  const progressPercent = Math.min(100, (elapsedSeconds / totalDuration) * 100);

  const breathingCount = useMemo(() => exercises.filter((e) => e.category === 'breathing').length, [exercises]);
  const lipCount = useMemo(() => exercises.filter((e) => e.category === 'lip_gymnastics').length, [exercises]);

  const filteredExercises = exercises.filter((ex) =>
    selectedCategory === 'all' ? true : ex.category === selectedCategory
  );

  const activePhase: WarmUpPhase =
    activeExercise.instructions.find(
      (inst) => elapsedSeconds >= inst.startSecond && elapsedSeconds < inst.endSecond
    ) || activeExercise.instructions[activeExercise.instructions.length - 1];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      warmUpAudioEngine.stopAllAudio();
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    warmUpAudioEngine.setSoundEnabled(next);
  };

  const handleSelectExercise = (exerciseId: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    warmUpAudioEngine.stopAllAudio();
    setSelectedExerciseId(exerciseId);
    setElapsedSeconds(0);
    setIsPlaying(false);
    setIsCompleted(false);
    lastSpokenPhaseRef.current = null;
  };

  const triggerPhaseFeedback = useCallback(
    (phase: WarmUpPhase, phaseIndex: number) => {
      if (!soundEnabled) return;

      warmUpAudioEngine.playPhaseCue(phase.phase);

      if (voiceEnabled && lastSpokenPhaseRef.current !== phaseIndex) {
        lastSpokenPhaseRef.current = phaseIndex;
        audioManager.speakUzbekWithProfile(phase.speechPrompt, {
          lang,
          locale: option.locale,
          intonation: 'warmup',
          rate: 0.88,
        });
      }
    },
    [soundEnabled, voiceEnabled, lang, option.locale]
  );

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    if (soundEnabled && elapsedSeconds < totalDuration) {
      warmUpAudioEngine.playTick();
    }

    const currentPhaseIndex = activeExercise.instructions.findIndex(
      (inst) => elapsedSeconds >= inst.startSecond && elapsedSeconds < inst.endSecond
    );
    if (currentPhaseIndex !== -1 && currentPhaseIndex !== lastSpokenPhaseRef.current) {
      triggerPhaseFeedback(activeExercise.instructions[currentPhaseIndex], currentPhaseIndex);
    }

    if (elapsedSeconds >= totalDuration) {
      setIsPlaying(false);
      setIsCompleted(true);
      if (timerRef.current) clearInterval(timerRef.current);

      if (!completedExerciseIds.includes(activeExercise.id)) {
        setCompletedExerciseIds((prev) => [...prev, activeExercise.id]);
      }

      if (soundEnabled) {
        audioManager.playFanfareSound();
        audioManager.speakUzbekWithProfile(t('warmup.doneMessage'), {
          lang,
          locale: option.locale,
          intonation: 'celebration',
          rate: 0.9,
        });
      }

      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Confetti fallback
      }

      if (onEarnStars) onEarnStars(5);
      if (onWarmUpCompleted) onWarmUpCompleted(activeExercise);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [
    isPlaying,
    elapsedSeconds,
    totalDuration,
    activeExercise,
    soundEnabled,
    triggerPhaseFeedback,
    completedExerciseIds,
    onEarnStars,
    onWarmUpCompleted,
    lang,
    option.locale,
    t,
  ]);

  const handleTogglePlay = () => {
    if (onRequireAuth) {
      onRequireAuth();
      return;
    }

    if (isCompleted) {
      setElapsedSeconds(0);
      setIsCompleted(false);
      lastSpokenPhaseRef.current = null;
      setIsPlaying(true);
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      warmUpAudioEngine.stopAllAudio();
    } else {
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    warmUpAudioEngine.stopAllAudio();
    setElapsedSeconds(0);
    setIsPlaying(false);
    setIsCompleted(false);
    lastSpokenPhaseRef.current = null;
  };

  const handleNextExercise = () => {
    if (filteredExercises.length === 0) return;
    const currentIndex = filteredExercises.findIndex((ex) => ex.id === activeExercise.id);
    const nextIndex = (currentIndex + 1) % filteredExercises.length;
    handleSelectExercise(filteredExercises[nextIndex].id);
  };

  return (
    <section
      id="audio-warmup-section"
      className={`bg-white rounded-3xl border-2 border-amber-200/80 shadow-sm transition-all overflow-hidden ${
        isMobile ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-amber-100">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-100/80 px-3 py-1 rounded-full mb-1">
            <Timer className="w-3.5 h-3.5 text-amber-700" />
            <span>{t('warmup.title')}</span>
          </div>
          <h3 className={`font-display font-black text-slate-800 ${isMobile ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'}`}>
            {t('warmup.title')}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t('warmup.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 self-start sm:self-auto shrink-0">
          <button
            onClick={handleToggleSound}
            title={soundEnabled ? t('nav.soundOn') : t('nav.soundOff')}
            className={`p-2 sm:p-2.5 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 ${
              soundEnabled
                ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-600" /> : <VolumeX className="w-4 h-4" />}
            {!isMobile && (
              <span className="hidden md:inline">{soundEnabled ? t('nav.soundOn') : t('nav.soundOff')}</span>
            )}
          </button>

          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            title={voiceEnabled ? labels.voiceGuide : labels.musicOnly}
            className={`p-2 sm:p-2.5 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 ${
              voiceEnabled
                ? 'bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100'
                : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            {!isMobile && (
              <span className="hidden md:inline">{voiceEnabled ? labels.voiceGuide : labels.musicOnly}</span>
            )}
          </button>

          {completedExerciseIds.length > 0 && (
            <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1.5 rounded-xl text-xs font-bold shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{completedExerciseIds.length}</span>
            </div>
          )}
        </div>
      </div>

      <div className={`grid gap-4 sm:gap-6 items-stretch ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
        <div className={`${isMobile ? '' : 'lg:col-span-7'} flex flex-col justify-between bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-500/15 rounded-3xl p-4 sm:p-7 border border-amber-200 relative overflow-hidden min-w-0`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-2xl sm:text-3xl shrink-0">{activeExercise.emoji}</span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block truncate">
                  {activeExercise.categoryLabel}
                </span>
                <h4 className="font-display font-extrabold text-base sm:text-xl text-slate-900 leading-tight break-words">
                  {activeExercise.title}
                </h4>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 font-mono font-bold text-xs sm:text-sm bg-white px-2.5 sm:px-3 py-1 rounded-xl border border-amber-200 text-slate-700 shadow-xs tabular-nums shrink-0">
              <Timer className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{remainingSeconds}s / {totalDuration}s</span>
            </span>
          </div>

          <div className="py-6 flex flex-col items-center justify-center my-auto min-h-[260px] relative">
            <div className={`absolute w-48 h-48 rounded-full blur-3xl transition-all duration-700 pointer-events-none ${
              activePhase.phase === 'inhale'
                ? 'bg-emerald-300/40 scale-125'
                : activePhase.phase === 'hold'
                ? 'bg-amber-300/40 scale-110'
                : activePhase.phase === 'exhale'
                ? 'bg-sky-300/40 scale-90'
                : 'bg-rose-300/40 scale-110'
            }`} />

            <div className="relative flex items-center justify-center">
              <svg className="w-48 h-48 -rotate-90 transform" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" className="stroke-amber-100" strokeWidth="8" fill="transparent" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  className="stroke-amber-500 transition-all duration-300 ease-linear"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={(2 * Math.PI * 52) * (1 - progressPercent / 100)}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <div
                className={`absolute w-36 h-36 rounded-full flex flex-col items-center justify-center shadow-lg transition-transform duration-700 ease-in-out text-center p-3 border-4 select-none ${
                  activeExercise.category === 'breathing'
                    ? activePhase.phase === 'inhale'
                      ? 'bg-gradient-to-tr from-emerald-400 to-teal-500 border-white text-white scale-110 shadow-emerald-200'
                      : activePhase.phase === 'hold'
                      ? 'bg-gradient-to-tr from-amber-400 to-yellow-400 border-white text-white scale-105 shadow-amber-200'
                      : 'bg-gradient-to-tr from-sky-400 to-blue-500 border-white text-white scale-90 shadow-sky-200'
                    : activePhase.phase === 'smile'
                    ? 'bg-gradient-to-tr from-rose-400 to-pink-500 border-white text-white scale-110 shadow-rose-200'
                    : activePhase.phase === 'tube'
                    ? 'bg-gradient-to-tr from-amber-500 to-orange-500 border-white text-white scale-95 shadow-orange-200'
                    : 'bg-gradient-to-tr from-indigo-500 to-purple-600 border-white text-white scale-100 shadow-indigo-200'
                }`}
              >
                <div className="text-4xl mb-1 filter drop-shadow-sm">
                  {activeExercise.category === 'breathing' ? (
                    activePhase.phase === 'inhale' ? '👃🎈' :
                    activePhase.phase === 'hold' ? '⏸️✨' : '🌬️🍃'
                  ) : (
                    activePhase.phase === 'smile' ? '😁✨' :
                    activePhase.phase === 'tube' ? '😗💨' :
                    activePhase.phase === 'action' ? '👅⚡' : '😌🌟'
                  )}
                </div>

                <div className="font-display font-black text-xs uppercase tracking-wider text-white/95">
                  {activeExercise.category === 'breathing' ? (
                    activePhase.phase === 'inhale' ? labels.inhale :
                    activePhase.phase === 'hold' ? labels.hold : labels.exhale
                  ) : (
                    activePhase.phase === 'smile' ? labels.smile :
                    activePhase.phase === 'tube' ? labels.tube : labels.action
                  )}
                </div>

                <div className="text-xl font-black font-mono mt-0.5 text-white tabular-nums">
                  {remainingSeconds}s
                </div>
              </div>
            </div>

            <div className="mt-5 w-full max-w-md bg-white/95 backdrop-blur-sm rounded-2xl p-4 border border-amber-200 shadow-sm text-center">
              <div className="text-xs font-black text-amber-700 uppercase tracking-wider mb-1">
                {activePhase.visualCue}
              </div>
              <p className="font-display font-bold text-base text-slate-800 leading-snug">
                «{activePhase.actionText}»
              </p>
              {activePhase.tip && (
                <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1">
                  <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{activePhase.tip}</span>
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-amber-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                id="btn-warmup-toggle-play"
                onClick={handleTogglePlay}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-display font-black text-sm shadow-md transition-all cursor-pointer active:scale-95 ${
                  isPlaying
                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-300/40'
                    : isCompleted
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-300/40'
                    : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white shadow-orange-300/40'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-5 h-5 fill-current" />
                    <span>{labels.pause}</span>
                  </>
                ) : isCompleted ? (
                  <>
                    <RotateCcw className="w-5 h-5" />
                    <span>{t('common.retry')}</span>
                  </>
                ) : elapsedSeconds > 0 ? (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>{t('common.continue')}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>{t('warmup.startWarmup')}</span>
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                title={t('common.retry')}
                disabled={elapsedSeconds === 0}
                className="p-3 rounded-2xl bg-white border border-amber-200 hover:bg-amber-50 text-slate-600 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleNextExercise}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/80 hover:bg-white border border-amber-200 text-xs font-bold text-amber-900 transition-colors cursor-pointer"
              >
                <span>{labels.nextWarmup}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {isCompleted && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-md rounded-3xl p-6 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 z-20">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mb-3 shadow-md shadow-emerald-100">
                ⭐
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 mb-2">
                {t('common.completed')}
              </span>
              <h4 className="font-display font-black text-2xl text-slate-900 mb-1">
                {t('common.correct')}
              </h4>
              <p className="text-slate-600 text-xs sm:text-sm max-w-sm mb-6 leading-relaxed">
                {t('warmup.doneMessage')}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleNextExercise}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{labels.nextWarmup}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                {onNavigateToExercises && (
                  <button
                    onClick={onNavigateToExercises}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{t('home.startPronunciation')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => setIsCompleted(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  {t('common.close')}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={`${isMobile ? '' : 'lg:col-span-5'} flex flex-col justify-between space-y-3 min-w-0`}>
          <div className="min-w-0">
            <div className="grid grid-cols-3 gap-1 p-1 bg-amber-100/60 rounded-2xl border border-amber-200/80 mb-3">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`py-2 px-1.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer truncate ${
                  selectedCategory === 'all'
                    ? 'bg-white text-amber-900 shadow-xs'
                    : 'text-amber-800 hover:text-amber-950'
                }`}
              >
                {t('common.all')} ({exercises.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('breathing')}
                className={`py-2 px-1.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 truncate ${
                  selectedCategory === 'breathing'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-emerald-800 hover:text-emerald-950'
                }`}
              >
                <Wind className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{t('warmup.breathing')} ({breathingCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('lip_gymnastics')}
                className={`py-2 px-1.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 truncate ${
                  selectedCategory === 'lip_gymnastics'
                    ? 'bg-white text-rose-800 shadow-xs'
                    : 'text-rose-800 hover:text-rose-950'
                }`}
              >
                <Smile className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span className="truncate">{t('warmup.lipGym')} ({lipCount})</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredExercises.map((exercise) => {
                const isSelected = exercise.id === activeExercise.id;
                const isDone = completedExerciseIds.includes(exercise.id);

                return (
                  <div
                    key={exercise.id}
                    onClick={() => handleSelectExercise(exercise.id)}
                    className={`group p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-amber-50/90 border-amber-400 ring-2 ring-amber-300/40 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-amber-300 hover:bg-amber-50/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-105 ${
                        exercise.category === 'breathing' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {exercise.emoji}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                          <span className="font-semibold text-amber-800">{exercise.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{exercise.durationSeconds}s</span>
                        </div>
                        <h5 className="font-display font-bold text-sm text-slate-800 truncate group-hover:text-amber-900 transition-colors">
                          {exercise.title}
                        </h5>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {exercise.shortDesc}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                          isSelected ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-amber-100 group-hover:text-amber-700'
                        }`}>
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-amber-50/70 border border-amber-200/70 rounded-2xl p-3.5 text-xs text-slate-600 mt-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-900 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>{labels.tipTitle}</span>
            </div>
            <p className="leading-relaxed">
              {activeExercise.benefit}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
