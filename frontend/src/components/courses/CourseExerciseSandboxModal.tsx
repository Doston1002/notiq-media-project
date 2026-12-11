'use client';

import React, { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  Maximize2,
  Minimize2,
  RotateCcw,
  Star,
  Target,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { DiagnosticResult, UserProgress, ViewMode } from '../../types';
import type { CourseLinkedExerciseView } from '../../services/coursesApi';
import {
  computeSoundProgression,
  createFreshSoundStat,
  createFreshStudentProgress,
  recordDiagnosticResult,
  recordExerciseAttempt,
} from '../../utils/storage';
import { motion } from 'motion/react';
import { retryDynamicImport } from '../../utils/chunkRecovery';
import { findNotiqExercise } from './CourseExercisePickerModal';
import { BACKDROP_TRANSITION, SPRING_MODAL, SPRING_PANEL } from './studioMotionPresets';

const SandboxLoadingFallback = () => (
  <div className="w-full min-h-[320px] flex items-center justify-center py-10">
    <div className="flex flex-col items-center gap-3">
      <div className="w-9 h-9 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
      <span className="text-xs font-bold text-slate-500">Notiq-Kids...</span>
    </div>
  </div>
);

const TalaffuzniRivojlantirishView = dynamic(
  () =>
    retryDynamicImport(() => import('../TalaffuzniRivojlantirishView')).then(
      (m) => m.TalaffuzniRivojlantirishView
    ),
  { loading: SandboxLoadingFallback, ssr: false }
);
const ArticulationMirrorView = dynamic(
  () =>
    retryDynamicImport(() => import('../ArticulationMirrorView')).then(
      (m) => m.ArticulationMirrorView
    ),
  { loading: SandboxLoadingFallback, ssr: false }
);
const TovushniTopView = dynamic(
  () => retryDynamicImport(() => import('../TovushniTopView')).then((m) => m.TovushniTopView),
  { loading: SandboxLoadingFallback, ssr: false }
);
const RasminiNomlaView = dynamic(
  () => retryDynamicImport(() => import('../RasminiNomlaView')).then((m) => m.RasminiNomlaView),
  { loading: SandboxLoadingFallback, ssr: false }
);
const SozniTuzView = dynamic(
  () => retryDynamicImport(() => import('../SozniTuzView')).then((m) => m.SozniTuzView),
  { loading: SandboxLoadingFallback, ssr: false }
);
const GapTuzView = dynamic(
  () => retryDynamicImport(() => import('../GapTuzView')).then((m) => m.GapTuzView),
  { loading: SandboxLoadingFallback, ssr: false }
);
const HikoyaTuzView = dynamic(
  () => retryDynamicImport(() => import('../HikoyaTuzView')).then((m) => m.HikoyaTuzView),
  { loading: SandboxLoadingFallback, ssr: false }
);
const HikoyachalarView = dynamic(
  () => retryDynamicImport(() => import('../HikoyachalarView')).then((m) => m.HikoyachalarView),
  { loading: SandboxLoadingFallback, ssr: false }
);
const TongueTwistersMetronomeView = dynamic(
  () =>
    retryDynamicImport(() => import('../TongueTwistersMetronomeView')).then(
      (m) => m.TongueTwistersMetronomeView
    ),
  { loading: SandboxLoadingFallback, ssr: false }
);
const DiagnostikaView = dynamic(
  () => retryDynamicImport(() => import('../DiagnostikaView')).then((m) => m.DiagnostikaView),
  { loading: SandboxLoadingFallback, ssr: false }
);

const SANDBOX_COPY: Record<
  AppLanguage,
  {
    sandboxTag: string;
    sandboxNote: string;
    goalLabel: string;
    attemptsLabel: string;
    accuracyLabel: string;
    goalReached: string;
    resetBtn: string;
    returnBtn: string;
    closeInlineBtn: string;
    expandBtn: string;
    collapseBtn: string;
    repsUnit: string;
  }
> = {
  uz: {
    sandboxTag: 'Jonli sinov (Sandbox)',
    sandboxNote: 'Haqiqiy o‘quvchi natijalariga ta’sir qilmaydi',
    goalLabel: 'Maqsad',
    attemptsLabel: 'Urinish',
    accuracyLabel: 'Aniqlik',
    goalReached: 'Mezon bajarildi',
    resetBtn: 'Qayta boshlash',
    returnBtn: 'Kursga qaytish',
    closeInlineBtn: 'Mashqni yopish',
    expandBtn: 'To‘liq ekran',
    collapseBtn: 'Kichraytirish',
    repsUnit: 'marta',
  },
  ru: {
    sandboxTag: 'Живой тест (Sandbox)',
    sandboxNote: 'Не изменяет статистику учеников',
    goalLabel: 'Цель',
    attemptsLabel: 'Попытки',
    accuracyLabel: 'Точность',
    goalReached: 'Цель достигнута',
    resetBtn: 'Сбросить',
    returnBtn: 'Вернуться к курсу',
    closeInlineBtn: 'Свернуть тренажёр',
    expandBtn: 'Во весь экран',
    collapseBtn: 'Свернуть',
    repsUnit: 'раз',
  },
  en: {
    sandboxTag: 'Live Sandbox',
    sandboxNote: 'Student records remain untouched',
    goalLabel: 'Goal',
    attemptsLabel: 'Attempts',
    accuracyLabel: 'Accuracy',
    goalReached: 'Goal reached',
    resetBtn: 'Reset',
    returnBtn: 'Return to Course',
    closeInlineBtn: 'Close Exercise',
    expandBtn: 'Fullscreen',
    collapseBtn: 'Exit Fullscreen',
    repsUnit: 'reps',
  },
  kaa: {
    sandboxTag: 'Жанлы сынақ (Sandbox)',
    sandboxNote: 'Оқыўшы нәтийжелерине тәсир етпейди',
    goalLabel: 'Мақсет',
    attemptsLabel: 'Урыныў',
    accuracyLabel: 'Анықлық',
    goalReached: 'Өлшем орынланды',
    resetBtn: 'Қайта баслаў',
    returnBtn: 'Курсқа қайтыў',
    closeInlineBtn: 'Шынығыўды жабыў',
    expandBtn: 'Толық экран',
    collapseBtn: 'Киширейтиў',
    repsUnit: 'мәрте',
  },
};

export interface CourseExerciseSandboxStageProps {
  lang: AppLanguage;
  exerciseView: CourseLinkedExerciseView;
  lessonTitle?: string;
  targetSound?: string;
  targetAccuracyPct?: number;
  targetReps?: number;
  mode?: 'inline' | 'modal';
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onClose?: () => void;
}

export const CourseExerciseSandboxStage: React.FC<CourseExerciseSandboxStageProps> = ({
  lang,
  exerciseView,
  lessonTitle,
  targetSound,
  targetAccuracyPct,
  targetReps,
  mode = 'inline',
  isExpanded = false,
  onToggleExpand,
  onClose,
}) => {
  const copy = SANDBOX_COPY[lang] || SANDBOX_COPY.uz;
  const exMeta = useMemo(() => findNotiqExercise(exerciseView), [exerciseView]);

  const [sandboxKey, setSandboxKey] = useState(0);
  const [sandboxProgress, setSandboxProgress] = useState<UserProgress>(() =>
    createFreshStudentProgress('Sinov o‘quvchisi', 'Notiq-Kids Sandbox')
  );
  const [attempts, setAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [scoreSamples, setScoreSamples] = useState<number[]>([]);
  const [starsEarned, setStarsEarned] = useState(0);
  const [diagnosticDone, setDiagnosticDone] = useState(false);

  const normalizedSound =
    targetSound && targetSound !== 'ALL' ? targetSound.toUpperCase() : undefined;

  const liveAccuracyPct = useMemo(() => {
    if (scoreSamples.length > 0) {
      return Math.round(scoreSamples.reduce((s, n) => s + n, 0) / scoreSamples.length);
    }
    if (attempts > 0) {
      return Math.round((correctCount / attempts) * 100);
    }
    return null;
  }, [scoreSamples, attempts, correctCount]);

  const goalMet = useMemo(() => {
    if (!targetAccuracyPct && !targetReps) return false;
    const repsOk = targetReps ? attempts >= targetReps : attempts >= 1 || diagnosticDone;
    const accOk = targetAccuracyPct
      ? liveAccuracyPct !== null && liveAccuracyPct >= targetAccuracyPct
      : true;
    return repsOk && accOk;
  }, [targetAccuracyPct, targetReps, attempts, liveAccuracyPct, diagnosticDone]);

  const handleReset = useCallback(() => {
    setSandboxKey((k) => k + 1);
    setSandboxProgress(createFreshStudentProgress('Sinov o‘quvchisi', 'Notiq-Kids Sandbox'));
    setAttempts(0);
    setCorrectCount(0);
    setScoreSamples([]);
    setStarsEarned(0);
    setDiagnosticDone(false);
  }, []);

  const handleSandboxNavigate = useCallback(
    (_view: ViewMode) => {
      onClose?.();
    },
    [onClose]
  );

  const handleRecordAttempt = useCallback(
    (moduleKey: 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya', isCorrect: boolean) => {
      setSandboxProgress((prev) => recordExerciseAttempt(prev, moduleKey, isCorrect).updated);
      setAttempts((a) => a + 1);
      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        setStarsEarned((s) => s + 1);
      }
    },
    []
  );

  const handleEarnStars = useCallback((amount: number) => {
    const safe = Math.max(0, Math.round(amount));
    setStarsEarned((s) => s + safe);
    setAttempts((a) => a + 1);
    setCorrectCount((c) => c + 1);
    setSandboxProgress((prev) => ({
      ...prev,
      stars: prev.stars + safe,
      totalExercisesDone: prev.totalExercisesDone + 1,
    }));
  }, []);

  const handleUpdateSoundProgress = useCallback(
    (
      sound: string,
      isCorrect: boolean,
      level: number,
      exerciseId?: string,
      attemptScore?: number
    ) => {
      setAttempts((a) => a + 1);
      if (isCorrect) setCorrectCount((c) => c + 1);
      if (typeof attemptScore === 'number' && Number.isFinite(attemptScore)) {
        setScoreSamples((prev) => [...prev, Math.max(0, Math.min(100, Math.round(attemptScore)))]);
      }

      setSandboxProgress((prev) => {
        const existing = prev.pronunciationStats?.[sound] || createFreshSoundStat(sound, lang);
        const total = existing.totalAttempts + 1;
        const correct = existing.correctAttempts + (isCorrect ? 1 : 0);
        const completedExercisesByLevel: Record<string, string[]> = {
          ...(existing.completedExercisesByLevel || {}),
        };
        if (isCorrect && level >= 1 && level <= 8) {
          const lvlKey = String(level);
          const prevIds = Array.isArray(completedExercisesByLevel[lvlKey])
            ? completedExercisesByLevel[lvlKey]
            : [];
          const exId = exerciseId || `sb-${sound}-${level}-${prevIds.length + 1}`;
          completedExercisesByLevel[lvlKey] = Array.from(new Set([...prevIds, exId]));
        }
        const nextProg = computeSoundProgression({
          ...existing,
          completedExercisesByLevel,
        });
        return {
          ...prev,
          stars: prev.stars + (isCorrect ? 2 : 0),
          pronunciationStats: {
            ...(prev.pronunciationStats || {}),
            [sound]: {
              ...existing,
              totalAttempts: total,
              correctAttempts: correct,
              accuracy: Math.round((correct / total) * 100),
              currentLevel: nextProg.unlockedMaxLevel,
              completedLevels: nextProg.completedLevels,
              completedExercisesByLevel,
              lastPracticed: 'Hozirgina',
            },
          },
        };
      });
    },
    [lang]
  );

  const handleSaveDiagnostic = useCallback((result: DiagnosticResult) => {
    setSandboxProgress((prev) => recordDiagnosticResult(prev, result));
    setDiagnosticDone(true);
    setAttempts((a) => a + 1);
    setCorrectCount((c) => c + 1);
    if (typeof result.totalScore === 'number' && Number.isFinite(result.totalScore)) {
      setScoreSamples((prev) => [
        ...prev,
        Math.max(0, Math.min(100, Math.round(result.totalScore))),
      ]);
    }
  }, []);

  const isOverlayMode = isExpanded || mode === 'modal';

  const stageBody = (
    <motion.div
      initial={{
        opacity: 0,
        scale: isOverlayMode ? 0.96 : 0.985,
        y: isOverlayMode ? 14 : 8,
      }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{
        opacity: 0,
        scale: isOverlayMode ? 0.97 : 0.985,
        y: isOverlayMode ? 10 : -6,
      }}
      transition={isOverlayMode ? SPRING_MODAL : SPRING_PANEL}
      className={
        isExpanded
          ? 'bg-slate-50 w-full h-full rounded-none sm:rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden'
          : mode === 'modal'
            ? 'bg-slate-50 w-full max-w-6xl h-[92vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden'
            : 'bg-slate-50 w-full rounded-2xl border border-slate-300 flex flex-col overflow-hidden'
      }
    >
      {/* Sandbox Control & Live Telemetry Bar */}
      <div className="bg-slate-900 text-white px-3.5 sm:px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0">
            <FlaskConical className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
              <span className="text-emerald-400">{copy.sandboxTag}</span>
              <span className="text-slate-500">·</span>
              <span className="text-white truncate">
                {exMeta ? exMeta.labels[lang] || exMeta.labels.uz : exerciseView}
              </span>
              {normalizedSound && (
                <>
                  <span className="text-slate-500">·</span>
                  <span className="text-amber-300">{normalizedSound}</span>
                </>
              )}
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {lessonTitle ? `${lessonTitle} · ` : ''}
              {copy.sandboxNote}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Live Telemetry */}
          <div className="flex flex-wrap items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-[11px] tabular-nums">
            {(targetAccuracyPct || targetReps) && (
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <Target className="w-3 h-3 shrink-0" />
                <span>
                  {targetAccuracyPct ? `${targetAccuracyPct}%` : ''}
                  {targetAccuracyPct && targetReps ? ' · ' : ''}
                  {targetReps ? `${targetReps} ${copy.repsUnit}` : ''}
                </span>
              </span>
            )}
            {(targetAccuracyPct || targetReps) && <span className="text-slate-600">|</span>}
            <span className="text-slate-200 font-semibold">
              {copy.attemptsLabel}:{' '}
              <strong className="text-white">
                {attempts}
                {targetReps ? `/${targetReps}` : ''}
              </strong>
            </span>
            {liveAccuracyPct !== null && (
              <span className="text-slate-200 font-semibold">
                {copy.accuracyLabel}:{' '}
                <strong
                  className={
                    targetAccuracyPct && liveAccuracyPct >= targetAccuracyPct
                      ? 'text-emerald-400'
                      : 'text-white'
                  }
                >
                  {liveAccuracyPct}%
                </strong>
              </span>
            )}
            {starsEarned > 0 && (
              <span className="inline-flex items-center gap-0.5 text-amber-300 font-bold">
                <Star className="w-3 h-3 fill-amber-300" />
                {starsEarned}
              </span>
            )}
            {goalMet && (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-extrabold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {copy.goalReached}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleReset}
            title={copy.resetBtn}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">{copy.resetBtn}</span>
          </button>

          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-3 h-3" />
                  <span>{copy.collapseBtn}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" />
                  <span>{copy.expandBtn}</span>
                </>
              )}
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-[11px] font-bold cursor-pointer"
            >
              {mode === 'modal' ? (
                <>
                  <ArrowLeft className="w-3 h-3" />
                  <span>{copy.returnBtn}</span>
                </>
              ) : (
                <>
                  <X className="w-3 h-3" />
                  <span>{copy.closeInlineBtn}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Live Mounted Notiq-Kids Interactive Module */}
      <div
        key={sandboxKey}
        className={`flex-1 overflow-y-auto bg-amber-50/30 p-3 sm:p-4 ${
          mode === 'inline' && !isExpanded ? 'max-h-[580px]' : ''
        }`}
      >
        <div className="max-w-5xl mx-auto">
          {exerciseView === 'talaffuz' && (
            <TalaffuzniRivojlantirishView
              onNavigate={handleSandboxNavigate}
              onEarnStars={handleEarnStars}
              initialSound={normalizedSound}
              initialLevel={1}
              soundProgress={sandboxProgress.pronunciationStats}
              starPathHistory={sandboxProgress.starPathHistory}
              onUpdateSoundProgress={handleUpdateSoundProgress}
            />
          )}

          {exerciseView === 'artikulyatsiya' && (
            <ArticulationMirrorView
              onBack={() => onClose?.()}
              onAddStars={handleEarnStars}
            />
          )}

          {exerciseView === 'tovush' && (
            <TovushniTopView
              onNavigate={handleSandboxNavigate}
              onRecordAttempt={handleRecordAttempt}
              progress={sandboxProgress}
            />
          )}

          {exerciseView === 'rasm' && (
            <RasminiNomlaView
              onNavigate={handleSandboxNavigate}
              onRecordAttempt={handleRecordAttempt}
              progress={sandboxProgress}
            />
          )}

          {exerciseView === 'soz' && (
            <SozniTuzView
              onNavigate={handleSandboxNavigate}
              onRecordAttempt={handleRecordAttempt}
              progress={sandboxProgress}
            />
          )}

          {exerciseView === 'gap' && (
            <GapTuzView
              onNavigate={handleSandboxNavigate}
              onRecordAttempt={handleRecordAttempt}
              progress={sandboxProgress}
            />
          )}

          {exerciseView === 'hikoya' && (
            <HikoyaTuzView
              onNavigate={handleSandboxNavigate}
              onRecordAttempt={handleRecordAttempt}
              progress={sandboxProgress}
            />
          )}

          {exerciseView === 'hikoyachalar' && (
            <HikoyachalarView
              onNavigate={handleSandboxNavigate}
              onEarnStars={handleEarnStars}
            />
          )}

          {exerciseView === 'tez_aytish' && (
            <TongueTwistersMetronomeView
              onBack={() => onClose?.()}
              onAddStars={handleEarnStars}
            />
          )}

          {exerciseView === 'diagnostika' && (
            <DiagnostikaView
              onNavigate={handleSandboxNavigate}
              onSaveResult={handleSaveDiagnostic}
              lastResult={sandboxProgress.diagnosticHistory[0]}
            />
          )}
        </div>
      </div>
    </motion.div>
  );

  if (isExpanded) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={BACKDROP_TRANSITION}
        className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label={copy.sandboxTag}
      >
        {stageBody}
      </motion.div>
    );
  }

  return stageBody;
};

export interface CourseExerciseSandboxModalProps {
  lang: AppLanguage;
  exerciseView: CourseLinkedExerciseView;
  lessonTitle?: string;
  targetSound?: string;
  targetAccuracyPct?: number;
  targetReps?: number;
  onClose: () => void;
}

export const CourseExerciseSandboxModal: React.FC<CourseExerciseSandboxModalProps> = ({
  lang,
  exerciseView,
  lessonTitle,
  targetSound,
  targetAccuracyPct,
  targetReps,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={BACKDROP_TRANSITION}
      className="fixed inset-0 z-[75] bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Notiq-Kids Live Sandbox"
    >
      <CourseExerciseSandboxStage
        lang={lang}
        exerciseView={exerciseView}
        lessonTitle={lessonTitle}
        targetSound={targetSound}
        targetAccuracyPct={targetAccuracyPct}
        targetReps={targetReps}
        mode="modal"
        onClose={onClose}
      />
    </motion.div>
  );
};
