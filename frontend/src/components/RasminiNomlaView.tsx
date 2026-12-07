'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ViewMode, UserProgress } from '../types';
import { getRasmExercises } from '../data/contentRegistry';
import { audioManager } from '../utils/audio';
import { AudioButton } from './AudioButton';
import { ExerciseInstructionBanner } from './ExerciseInstructionBanner';
import { VoiceRecorderComparison } from './VoiceRecorderComparison';
import { useAppLanguage } from '../i18n';
import { 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  Mic
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface RasminiNomlaViewProps {
  onNavigate: (view: ViewMode) => void;
  onRecordAttempt: (module: 'rasm', isCorrect: boolean, stars?: number) => void;
  progress: UserProgress;
  isMobile?: boolean;
}

export const RasminiNomlaView: React.FC<RasminiNomlaViewProps> = ({
  onNavigate,
  onRecordAttempt,
  isMobile = false,
}) => {
  const { lang, t } = useAppLanguage();
  const exercises = useMemo(() => getRasmExercises(lang), [lang]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const [showSyllables, setShowSyllables] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    audioManager.stopSpeaking();
    setCurrentIndex(0);
    setSelectedWord(null);
    setFeedback(null);
    setShowSyllables(false);
    setShowVoiceRecorder(false);
    setScore(0);
    setIsCompleted(false);
  }, [lang]);

  const currentExercise = exercises[currentIndex] || exercises[0];

  const handleSelectWord = (word: string) => {
    if (selectedWord) return;

    setSelectedWord(word);
    const isCorrect = word.toLowerCase() === currentExercise.word.toLowerCase();

    if (isCorrect) {
      audioManager.playSuccessSound();
      setFeedback({
        isCorrect: true,
        text: `${currentExercise.word} — ${currentExercise.description}`,
      });
      setScore((prev) => prev + 1);
      setShowSyllables(true);
      setShowVoiceRecorder(true);
      onRecordAttempt('rasm', true, 1);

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
        text: currentExercise.audioHint,
      });
      onRecordAttempt('rasm', false, 0);
    }
  };

  const handleNext = () => {
    setSelectedWord(null);
    setFeedback(null);
    setShowSyllables(false);
    setShowVoiceRecorder(false);

    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsCompleted(true);
      audioManager.playFanfareSound();
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedWord(null);
    setFeedback(null);
    setShowSyllables(false);
    setShowVoiceRecorder(false);
    setScore(0);
    setIsCompleted(false);
  };

  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-orange-100 text-orange-600 flex items-center justify-center text-5xl">
          🍎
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

        <div className="bg-orange-50 border border-orange-200 p-6 rounded-2xl inline-block">
          <span className="text-xs uppercase tracking-wider text-orange-800 font-bold block mb-1">
            {t('home.totalStarsLabel')}
          </span>
          <span className="font-display font-black text-3xl text-orange-600">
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
            onClick={() => onNavigate('soz')}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-2xl shadow-sm transition-colors cursor-pointer"
          >
            <span>{t('common.next')}: {t('exercises.sozTitle')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      <ExerciseInstructionBanner
        moduleNumber={t('exercises.rasmTitle')}
        moduleName={currentExercise.category}
        instruction={t('exercises.rasmSubtitle')}
        hint={currentExercise.audioHint}
        textToSpeak={`${t('exercises.rasmSubtitle')}. ${currentExercise.audioHint}`}
        stepIndicator={`${currentIndex + 1} / ${exercises.length}`}
        colorScheme="orange"
        intonation="instruction"
      />

      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
        <div 
          className="bg-orange-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${((currentIndex + 1) / Math.max(1, exercises.length)) * 100}%` }}
        />
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 text-center">
        <span className="text-xs font-bold bg-orange-100 text-orange-900 px-3 py-1 rounded-full inline-block">
          {currentExercise.category}
        </span>

        <div className="relative inline-block mx-auto">
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl bg-gradient-to-tr from-amber-50 to-orange-100 border-2 border-orange-200 flex items-center justify-center text-7xl sm:text-8xl shadow-sm">
            {currentExercise.emoji}
          </div>
          
          <AudioButton
            textToSpeak={currentExercise.word}
            size="lg"
            variant="primary"
            intonation="word"
            rate={0.82}
            className="absolute -bottom-3 -right-3 rounded-2xl shadow-md"
            label={t('common.listen')}
          />
        </div>

        <div className="flex flex-col items-center justify-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <h3 className="font-display font-bold text-2xl text-slate-800">
              {t('exercises.rasmTitle')}
            </h3>
            <AudioButton
              textToSpeak={currentExercise.audioHint}
              label={t('exercises.hintLabel')}
              size="sm"
              variant="subtle"
              intonation="instruction"
            />
          </div>
          <p className="text-slate-500 text-xs sm:text-sm">
            {currentExercise.audioHint}
          </p>
        </div>

        {showSyllables && (
          <div className="flex items-center justify-center gap-2 animate-in fade-in zoom-in duration-300">
            <span className="text-xs font-semibold text-slate-400 mr-2">{t('talaffuz.syllablesLabel')}:</span>
            {currentExercise.syllables.map((syl, i) => (
              <span
                key={i}
                className="bg-amber-100 text-amber-900 border border-amber-300 font-display font-black text-lg px-4 py-1.5 rounded-xl uppercase tracking-wider"
              >
                {syl}
              </span>
            ))}
          </div>
        )}

        <div className={`grid ${isMobile ? 'grid-cols-2 gap-2.5' : 'grid-cols-2 sm:grid-cols-4 gap-3'}`}>
          {currentExercise.options.map((opt) => {
            const isSelected = selectedWord === opt;
            const isCorrect = opt.toLowerCase() === currentExercise.word.toLowerCase();

            let btnStyle = 'border-slate-200 hover:border-orange-300 bg-white hover:bg-orange-50/50 text-slate-800';

            if (isSelected) {
              if (isCorrect) {
                btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-3 ring-emerald-200';
              } else {
                btnStyle = 'border-rose-400 bg-rose-50 text-rose-800 ring-3 ring-rose-200';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                id={`rasm-opt-${opt.toLowerCase()}`}
                onClick={() => handleSelectWord(opt)}
                className={`py-4 px-3 rounded-2xl border-2 font-display font-bold text-lg transition-all duration-200 cursor-pointer shadow-2xs ${btnStyle}`}
              >
                {opt}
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
                  />
                </div>
                <span className="text-xs opacity-90">{feedback.text}</span>
              </div>
            </div>

            <button
              onClick={handleNext}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow-xs transition-transform active:scale-95 cursor-pointer shrink-0 ml-3 ${
                feedback.isCorrect ? 'bg-orange-500 hover:bg-orange-600' : 'bg-slate-700 hover:bg-slate-800'
              }`}
            >
              <span>{t('common.next')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {!showVoiceRecorder && (
          <div className="pt-2 text-center">
            <button
              type="button"
              id="open-voice-recorder-toggle"
              onClick={() => setShowVoiceRecorder(true)}
              className="inline-flex items-center gap-2 text-xs font-bold text-orange-700 bg-orange-100/70 hover:bg-orange-200/80 border border-orange-200 px-4 py-2.5 rounded-2xl transition-all cursor-pointer shadow-2xs"
            >
              <Mic className="w-4 h-4 text-orange-600" />
              <span>{t('talaffuz.recordVoice')}</span>
            </button>
          </div>
        )}

        {showVoiceRecorder && (
          <div className="pt-2">
            <VoiceRecorderComparison
              targetWord={currentExercise.word}
              syllables={currentExercise.syllables}
              onBonusStar={() => onRecordAttempt('rasm', true, 1)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
