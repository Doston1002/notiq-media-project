'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ViewMode, UserProgress } from '../types';
import { getTovushExercises } from '../data/contentRegistry';
import { audioManager } from '../utils/audio';
import { AudioButton } from './AudioButton';
import { ExerciseInstructionBanner } from './ExerciseInstructionBanner';
import { useAppLanguage } from '../i18n';
import { 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TovushniTopViewProps {
  onNavigate: (view: ViewMode) => void;
  onRecordAttempt: (module: 'tovush', isCorrect: boolean, stars?: number) => void;
  progress: UserProgress;
  isMobile?: boolean;
}

export const TovushniTopView: React.FC<TovushniTopViewProps> = ({
  onNavigate,
  onRecordAttempt,
  isMobile = false,
}) => {
  const { lang, t } = useAppLanguage();
  const exercises = useMemo(() => getTovushExercises(lang), [lang]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    audioManager.stopSpeaking();
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setFeedback(null);
    setScore(0);
    setIsCompleted(false);
  }, [lang]);

  const currentExercise = exercises[currentIndex] || exercises[0];

  const handleSelectOption = (option: { id: string; word: string; hasSound: boolean }) => {
    if (selectedOptionId) return; // Prevent double clicking

    setSelectedOptionId(option.id);

    if (option.hasSound) {
      audioManager.playSuccessSound();
      setFeedback({
        isCorrect: true,
        text: currentExercise.feedbackCorrect,
      });
      setScore((prev) => prev + 1);
      onRecordAttempt('tovush', true, 1);
      
      try {
        confetti({
          particleCount: 50,
          spread: 50,
          origin: { y: 0.7 },
        });
      } catch {
        // safe fallback
      }
    } else {
      audioManager.playRetrySound();
      setFeedback({
        isCorrect: false,
        text: currentExercise.feedbackWrong,
      });
      onRecordAttempt('tovush', false, 0);
    }
  };

  const handleNext = () => {
    setSelectedOptionId(null);
    setFeedback(null);

    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsCompleted(true);
      audioManager.playFanfareSound();
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setFeedback(null);
    setScore(0);
    setIsCompleted(false);
  };

  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-5xl">
          🌟
        </div>
        
        <h2 className="font-display font-black text-3xl text-slate-800">
          {t('exercises.completedTitle')}
        </h2>
        <p className="text-slate-600 text-base max-w-md mx-auto">
          {t('exercises.completedDesc')}
        </p>

        <div className="flex justify-center">
          <AudioButton
            textToSpeak={`${t('exercises.completedTitle')} ${t('exercises.completedDesc')}`}
            label={t('common.listen')}
            size="md"
            variant="instruction"
            intonation="celebration"
            rate={0.88}
          />
        </div>

        <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl inline-block">
          <span className="text-xs uppercase tracking-wider text-amber-800 font-bold block mb-1">
            {t('home.totalStarsLabel')}
          </span>
          <span className="font-display font-black text-3xl text-amber-600">
            +{score} ⭐
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3 rounded-2xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {t('exercises.playAgain')}
          </button>
          
          <button
            onClick={() => onNavigate('rasm')}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3 rounded-2xl shadow-sm transition-colors cursor-pointer"
          >
            <span>{t('common.next')}: {t('exercises.rasmTitle')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      <ExerciseInstructionBanner
        moduleNumber={t('exercises.tovushTitle')}
        moduleName={`${currentExercise.targetSound} ${t('common.soundSuffix')}`}
        instruction={currentExercise.audioPrompt}
        hint={t('exercises.tovushSubtitle')}
        textToSpeak={currentExercise.audioPrompt}
        stepIndicator={`${currentIndex + 1} / ${exercises.length}`}
        colorScheme="emerald"
        intonation="instruction"
        targetSound={currentExercise.targetSound}
      />

      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${((currentIndex + 1) / Math.max(1, exercises.length)) * 100}%` }}
        />
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 text-center">
        <div className="inline-flex flex-col items-center">
          <span className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">
            {t('stories.filterBySound')}:
          </span>
          <div className="w-20 h-20 rounded-3xl bg-emerald-100 border-2 border-emerald-300 text-emerald-700 font-display font-black text-4xl flex items-center justify-center shadow-xs">
            {currentExercise.targetSound}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <h3 className="font-display font-bold text-2xl sm:text-3xl text-slate-800">
            {currentExercise.audioPrompt}
          </h3>
          <AudioButton
            textToSpeak={currentExercise.audioPrompt}
            label={t('common.listen')}
            size="sm"
            variant="subtle"
            intonation="instruction"
            targetSound={currentExercise.targetSound}
          />
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-3 gap-4'}`}>
          {currentExercise.options.map((opt) => {
            const isSelected = selectedOptionId === opt.id;
            let btnStyle = 'border-slate-200 hover:border-emerald-300 bg-white hover:bg-emerald-50/40 text-slate-800';

            if (isSelected) {
              if (opt.hasSound) {
                btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-4 ring-emerald-200/60 scale-102';
              } else {
                btnStyle = 'border-rose-400 bg-rose-50 text-rose-800 ring-4 ring-rose-200/60';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                id={`tovush-opt-${opt.id}`}
                onClick={() => handleSelectOption(opt)}
                className={`p-6 rounded-3xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-3 cursor-pointer group shadow-2xs ${btnStyle}`}
              >
                <span className="text-5xl group-hover:scale-110 transition-transform">
                  {opt.emoji}
                </span>
                
                <span className="font-display font-bold text-xl">
                  {opt.word}
                </span>

                <AudioButton
                  textToSpeak={opt.word}
                  size="sm"
                  variant="pill"
                  intonation="phoneme"
                  targetSound={currentExercise.targetSound}
                  rate={0.82}
                  className="mt-1"
                />
              </button>
            );
          })}
        </div>

        {feedback && (
          <div 
            className={`p-4 rounded-2xl flex items-center justify-between border animate-in fade-in zoom-in-95 duration-200 ${
              feedback.isCorrect 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-3 text-left">
              {feedback.isCorrect ? (
                <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base block">
                    {feedback.isCorrect ? t('common.correct') : t('common.wrong')}
                  </span>
                  <AudioButton
                    textToSpeak={feedback.text}
                    size="sm"
                    variant="pill"
                    intonation={feedback.isCorrect ? 'celebration' : 'instruction'}
                    targetSound={currentExercise.targetSound}
                  />
                </div>
                <span className="text-xs opacity-90">{feedback.text}</span>
              </div>
            </div>

            <button
              onClick={handleNext}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow-xs transition-transform active:scale-95 cursor-pointer shrink-0 ml-3 ${
                feedback.isCorrect ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-700 hover:bg-slate-800'
              }`}
            >
              <span>{t('common.next')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
