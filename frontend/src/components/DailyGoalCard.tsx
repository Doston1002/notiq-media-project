'use client';

import React, { useEffect, useMemo, useState, useRef } from 'react';
import { UserProgress, ViewMode } from '../types';
import { audioManager } from '../utils/audio';
import { resolveNextDailyExercise } from '../utils/nextExercise';
import { launchDailyGoalConfettiBlastOnceToday } from '../utils/streakAndConfetti';
import { useAppLanguage } from '../i18n';
import { AudioButton } from './AudioButton';
import { DailyGoalRing } from './DailyGoalRing';
import {
  Target,
  CheckCircle2,
  Trophy,
  ArrowRight,
  Star,
  PartyPopper,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DailyGoalCardProps {
  progress: UserProgress;
  onNavigate: (view: ViewMode) => void;
  onOpenRewardModal?: () => void;
  onStartLevel?: (sound: string, level: number) => void;
  onRequireAuth?: () => void;
  isMobile?: boolean;
}

export const DailyGoalCard: React.FC<DailyGoalCardProps> = ({ 
  progress, 
  onNavigate, 
  onOpenRewardModal,
  onStartLevel,
  onRequireAuth,
  isMobile = false,
}) => {
  const { lang, t } = useAppLanguage();
  const goal = progress.dailyGoal || 3;
  const todayCount = progress.todayExercisesDone ?? 0;
  const isGoalMet = todayCount >= goal;
  const remaining = Math.max(0, goal - todayCount);
  const nextExercise = useMemo(
    () => resolveNextDailyExercise(progress, lang),
    [progress, lang]
  );

  const ui = {
    uz: {
      goalMetBadge: 'Kunlik maqsad bajarildi!',
      goalTargetBadge: `Kunlik maqsad: ${goal} ta mashq`,
      dailyStarLabel: `Kunlik Yulduz: ${progress.dailyStarsCount ?? 1} ta`,
      congratsTitle: `Ofarin, ${progress.studentName}!`,
      todayGoalHeading: `Bugungi maqsad: ${goal} ta mashq`,
      metDesc: `Siz bugun ${goal} ta mashqni muvaffaqiyatli yakunladingiz va faxrli «Kunlik Yulduz» sohibiga aylandingiz!`,
      pendingDesc: `Har kuni ${goal} ta mashq bajaring va «Kunlik Yulduz» sohibi bo‘ling! Bugun yana ${remaining} ta mashq qoldi.`,
      stepLabel: (s: number) => `${s}-mashq`,
      progressText: `Bugungi taraqqiyot: ${todayCount} / ${goal} ta mashq`,
      starChip: 'KUNLIK YULDUZ',
      openAward: 'Tabriknomani ochish',
      confetti: 'Konfeti',
      ttsCongrats: `Barakalla, ${progress.studentName}! Bugungi ${goal} ta mashqdan iborat kunlik maqsadingiz muvaffaqiyatli bajarildi! Siz bugungi Kunlik Yulduz sohibisiz!`,
      continueBtn: 'Mashqni davom ettirish',
      remainingHint: `Yana ${remaining} ta mashq → ⭐ Kunlik Yulduz`,
      ringActionPending: 'Boshlash',
      ringActionDone: 'Sovrin',
    },
    ru: {
      goalMetBadge: 'Дневная цель выполнена!',
      goalTargetBadge: `Дневная цель: ${goal} упражнения`,
      dailyStarLabel: `Звезда дня: ${progress.dailyStarsCount ?? 1}`,
      congratsTitle: `Молодец, ${progress.studentName}!`,
      todayGoalHeading: `Цель на сегодня: ${goal} упражнения`,
      metDesc: `Ты успешно выполнил ${goal} упражнения сегодня и получил почётную награду «Звезда дня»!`,
      pendingDesc: `Выполняй ${goal} упражнения каждый день и получай «Звезду дня»! Сегодня осталось ещё ${remaining}.`,
      stepLabel: (s: number) => `Упр. ${s}`,
      progressText: `Прогресс за сегодня: ${todayCount} / ${goal}`,
      starChip: 'ЗВЕЗДА ДНЯ',
      openAward: 'Открыть грамоту',
      confetti: 'Конфетти',
      ttsCongrats: `Молодец, ${progress.studentName}! Дневная цель из ${goal} упражнений успешно выполнена! Ты получил Звезду дня!`,
      continueBtn: 'Продолжить упражнения',
      remainingHint: `Ещё ${remaining} упр. → ⭐ Звезда дня`,
      ringActionPending: 'Начать',
      ringActionDone: 'Награда',
    },
    en: {
      goalMetBadge: 'Daily goal completed!',
      goalTargetBadge: `Daily goal: ${goal} exercises`,
      dailyStarLabel: `Daily Stars: ${progress.dailyStarsCount ?? 1}`,
      congratsTitle: `Great job, ${progress.studentName}!`,
      todayGoalHeading: `Today's goal: ${goal} exercises`,
      metDesc: `You finished all ${goal} exercises today and earned the proud Daily Star award!`,
      pendingDesc: `Complete ${goal} exercises every day to earn a Daily Star! ${remaining} more left today.`,
      stepLabel: (s: number) => `Step ${s}`,
      progressText: `Today's progress: ${todayCount} / ${goal} exercises`,
      starChip: 'DAILY STAR',
      openAward: 'Open certificate',
      confetti: 'Confetti',
      ttsCongrats: `Great job, ${progress.studentName}! You completed your daily goal of ${goal} exercises and earned today's Daily Star!`,
      continueBtn: 'Continue practicing',
      remainingHint: `${remaining} more left → ⭐ Daily Star`,
      ringActionPending: 'Practice',
      ringActionDone: 'Reward',
    },
    kaa: {
      goalMetBadge: 'Күнлик мақсет орынланды!',
      goalTargetBadge: `Күнлик мақсет: ${goal} шынығыў`,
      dailyStarLabel: `Күнлик Жулдыз: ${progress.dailyStarsCount ?? 1}`,
      congratsTitle: `Бәрекелла, ${progress.studentName}!`,
      todayGoalHeading: `Бүгинги мақсет: ${goal} шынығыў`,
      metDesc: `Сиз бүгин ${goal} шынығыўды табыслы жуўмақладыңыз ҳәм «Күнлик Жулдыз» ийеси болдыңыз!`,
      pendingDesc: `Ҳәр күни ${goal} шынығыў орынлаң ҳәм «Күнлик Жулдыз» ийеси болың! Бүгин және ${remaining} шынығыў қалды.`,
      stepLabel: (s: number) => `${s}-шынығыў`,
      progressText: `Бүгинги өсим: ${todayCount} / ${goal} шынығыў`,
      starChip: 'КҮНЛИК ЖУЛДЫЗ',
      openAward: 'Қутлықлаўды ашыў',
      confetti: 'Конфетти',
      ttsCongrats: `Бәрекелла, ${progress.studentName}! Бүгинги ${goal} шынығыўдан ибарат күнлик мақсетиңиз табыслы орынланды! Сиз Күнлик Жулдыз ийесисиз!`,
      continueBtn: 'Шынығыўды даўам етиў',
      remainingHint: `Және ${remaining} шынығыў → ⭐ Күнлик Жулдыз`,
      ringActionPending: 'Баслаў',
      ringActionDone: 'Сыйлық',
    },
  }[lang];

  const [hasCelebrated, setHasCelebrated] = useState(false);
  const celebrationTriggeredRef = useRef(false);

  // Trigger multi-cannon confetti once per calendar day if daily goal is met
  useEffect(() => {
    if (isGoalMet && !celebrationTriggeredRef.current) {
      celebrationTriggeredRef.current = true;
      const fired = launchDailyGoalConfettiBlastOnceToday(progress.studentName || 'student');
      if (fired) {
        setHasCelebrated(true);
      }
    }
  }, [isGoalMet, progress.studentName]);

  const triggerCelebration = () => {
    setHasCelebrated(true);
    audioManager.playFanfareSound();

    try {
      // Confetti burst from both sides
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.65, x: 0.3 },
      });
      setTimeout(() => {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.65, x: 0.7 },
        });
      }, 200);
    } catch {
      // Safe fallback
    }
  };

  const handleRingClick = () => {
    if (onRequireAuth) {
      onRequireAuth();
      return;
    }

    if (todayCount < goal) {
      if (
        nextExercise.kind === 'sound_level' &&
        nextExercise.sound &&
        nextExercise.level &&
        onStartLevel
      ) {
        onStartLevel(nextExercise.sound, nextExercise.level);
        return;
      }

      if (nextExercise.view) {
        onNavigate(nextExercise.view);
        return;
      }

      const homeSections = document.getElementById('home-exercise-sections');
      if (homeSections) {
        homeSections.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      onNavigate('tovush');
      return;
    }

    if (onOpenRewardModal) {
      onOpenRewardModal();
    } else {
      triggerCelebration();
    }
  };

  const percent = Math.min(100, Math.round((todayCount / goal) * 100));

  return (
    <div 
      id="daily-goal-block"
      className={`relative overflow-hidden rounded-3xl border transition-all duration-300 shadow-sm ${
        isMobile ? 'p-4 sm:p-5' : 'p-6 sm:p-7'
      } ${
        isGoalMet 
          ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white border-amber-300 shadow-amber-200/50' 
          : 'bg-white border-amber-200/80'
      }`}
    >
      {/* Background festive glow */}
      {isGoalMet && (
        <>
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/15 rounded-full blur-xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-yellow-300/20 rounded-full blur-xl pointer-events-none" />
        </>
      )}

      <div className={`relative z-10 flex ${isMobile ? 'flex-col' : 'flex-col md:flex-row'} items-center justify-between gap-5 sm:gap-6`}>
        
        {/* Left Side: Goal Info & Progress Status */}
        <div className={`space-y-3 flex-1 w-full ${isMobile ? 'text-center' : 'text-center md:text-left'}`}>
          
          <div className={`flex flex-wrap items-center justify-center ${isMobile ? '' : 'md:justify-start'} gap-2`}>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
              isGoalMet 
                ? 'bg-white/20 text-white border border-white/30 backdrop-blur-xs' 
                : 'bg-amber-100 text-amber-800'
            }`}>
              {isGoalMet ? (
                <>
                  <PartyPopper className="w-3.5 h-3.5 text-yellow-200" />
                  <span>{ui.goalMetBadge}</span>
                </>
              ) : (
                <>
                  <Target className="w-3.5 h-3.5 text-amber-600" />
                  <span>{ui.goalTargetBadge}</span>
                </>
              )}
            </div>

            {/* Kunlik Yulduz Tizimi Badge */}
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isGoalMet
                ? 'bg-yellow-300 text-amber-950 shadow-xs'
                : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}>
              <Star className={`w-3.5 h-3.5 ${isGoalMet ? 'fill-amber-950 text-amber-950' : 'text-amber-500 fill-amber-500'}`} />
              <span>{ui.dailyStarLabel}</span>
            </div>
          </div>

          <div>
            <h3 className={`font-display font-black tracking-tight ${
              isMobile ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            } ${
              isGoalMet ? 'text-white' : 'text-slate-800'
            }`}>
              {isGoalMet ? (
                <span className={`flex items-center justify-center ${isMobile ? '' : 'md:justify-start'} gap-2`}>
                  <span>{ui.congratsTitle}</span>
                  <span className="animate-bounce inline-block">🌟</span>
                </span>
              ) : (
                <span>{ui.todayGoalHeading}</span>
              )}
            </h3>

            <p className={`text-xs sm:text-sm mt-1 max-w-xl font-medium leading-relaxed ${
              isGoalMet ? 'text-amber-100' : 'text-slate-500'
            }`}>
              {isGoalMet ? ui.metDesc : ui.pendingDesc}
            </p>
          </div>

          {/* Step Badges (1, 2, 3) */}
          <div className={`flex flex-wrap items-center justify-center ${isMobile ? '' : 'md:justify-start'} gap-2 sm:gap-3 pt-1`}>
            {[1, 2, 3].map((step) => {
              const isDone = todayCount >= step;

              return (
                <div 
                  key={step}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                    isGoalMet
                      ? 'bg-white/25 text-white border border-white/40'
                      : isDone
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className={`w-3.5 h-3.5 ${isGoalMet ? 'text-yellow-200' : 'text-emerald-600'}`} />
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]">
                      {step}
                    </span>
                  )}
                  <span>{ui.stepLabel(step)}</span>
                </div>
              );
            })}
          </div>

          {/* Quiet textual progress summary (pairing tabular numerals with circular ring) */}
          <div className={`flex flex-wrap items-center justify-center ${isMobile ? '' : 'md:justify-start'} gap-2 text-xs font-bold tabular-nums`}>
            <span className={isGoalMet ? 'text-amber-100' : 'text-slate-600'}>
              {ui.progressText}
            </span>
            <span aria-hidden="true" className={isGoalMet ? 'text-white/50' : 'text-slate-300'}>·</span>
            <span className={isGoalMet ? 'text-yellow-200 font-extrabold' : 'text-amber-700'}>
              {percent}%
            </span>
          </div>

        </div>

        {/* Right Side: Interactive 3-Segment Circular Progress Ring + Contextual Actions */}
        <div className={`flex flex-col items-center justify-center gap-3 w-full ${isMobile ? 'max-w-xs' : 'sm:w-auto shrink-0'}`}>
          <DailyGoalRing
            completed={todayCount}
            goal={goal}
            size={isMobile ? 124 : 138}
            isOnGradientSurface={isGoalMet}
            label={
              isGoalMet
                ? `${ui.progressText}. ${ui.openAward}`
                : `${ui.progressText}. ${nextExercise.fullLabel}`
            }
            actionHint={isGoalMet ? ui.ringActionDone : nextExercise.shortLabel}
            onClick={handleRingClick}
          />

          {isGoalMet ? (
            <div className="text-center space-y-2 w-full">
              <div className="flex flex-col gap-2 w-full">
                {onOpenRewardModal && (
                  <button
                    type="button"
                    id="open-reward-modal-card-btn"
                    onClick={onOpenRewardModal}
                    className="flex items-center justify-center gap-2 bg-white text-orange-600 hover:bg-amber-50 font-black text-xs px-4 py-2.5 rounded-2xl shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer w-full whitespace-nowrap"
                  >
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span>{ui.openAward}</span>
                  </button>
                )}

                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    id="celebrate-again-btn"
                    onClick={triggerCelebration}
                    className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white font-bold text-xs px-3 py-2 rounded-xl border border-white/40 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PartyPopper className="w-3.5 h-3.5" />
                    <span>{ui.confetti}</span>
                  </button>

                  <AudioButton
                    textToSpeak={ui.ttsCongrats}
                    label={t('common.listen')}
                    size="sm"
                    variant="subtle"
                    className="text-white hover:text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-1.5 w-full">
              <button
                type="button"
                id="daily-goal-start-btn"
                onClick={handleRingClick}
                title={nextExercise.fullLabel}
                className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs sm:text-sm px-4 py-2.5 sm:py-3 rounded-2xl shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="truncate">{nextExercise.fullLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <span className="text-[11px] text-slate-500 block font-medium">
                {ui.remainingHint}
              </span>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
