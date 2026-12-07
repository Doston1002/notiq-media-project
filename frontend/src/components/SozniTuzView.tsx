'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ViewMode, UserProgress } from '../types';
import { getSozTuzExercises } from '../data/contentRegistry';
import { audioManager } from '../utils/audio';
import { useAppLanguage } from '../i18n';
import { AudioButton } from './AudioButton';
import { ExerciseInstructionBanner } from './ExerciseInstructionBanner';
import { 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  Sparkles, 
  Puzzle,
  Undo2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SozniTuzViewProps {
  onNavigate: (view: ViewMode) => void;
  onRecordAttempt: (module: 'soz', isCorrect: boolean, stars?: number) => void;
  progress: UserProgress;
}

export const SozniTuzView: React.FC<SozniTuzViewProps> = ({
  onNavigate,
  onRecordAttempt,
}) => {
  const { lang, option, t } = useAppLanguage();
  const exercises = useMemo(() => getSozTuzExercises(lang), [lang]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const currentExercise = exercises[currentIndex] || exercises[0];

  // Placed syllables in the answer box
  const [placedSyllables, setPlacedSyllables] = useState<string[]>([]);
  // Available pool of syllables
  const [availableSyllables, setAvailableSyllables] = useState<string[]>(
    currentExercise.scrambledSyllables
  );
  
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setPlacedSyllables([]);
    setAvailableSyllables(exercises[0]?.scrambledSyllables || []);
    setIsSuccess(false);
    setErrorMessage(null);
    setScore(0);
    setIsCompleted(false);
  }, [lang, exercises]);

  const ui = {
    uz: {
      moduleNumber: '3-mashq: Bo‘g‘inli sintez',
      wrongOrder: 'Bo‘g‘inlar tartibi noto‘g‘ri bo‘ldi. Qaytadan urinib ko‘ring.',
      masterTitle: 'Bo‘g‘inlar ustasi!',
      masterDesc: `Siz «So‘zni tuz» bo‘limidagi barcha ${exercises.length} ta so‘zni bo‘g‘inlardan to‘g‘ri yig‘ib chiqdingiz!`,
      listenCongrats: 'Tabrikni tinglash',
      earnedPoints: 'To‘plangan ball',
      nextSection: 'Keyingi bo‘lim: «Gap tuz»',
      combinePrompt: 'Bo‘g‘inlarni to‘g‘ri tartibda birlashtiring:',
      listenInstruction: 'Ko‘rsatmani tinglash',
      clickPoolPlaceholder: 'Quyidagi bo‘g‘inlarni bosing...',
      removeTitle: 'Bekor qilish uchun bosing',
      availableLabel: 'Mavjud bo‘g‘inlar:',
      startOver: 'Boshidan terish',
      nextWord: 'Keyingi so‘z',
    },
    ru: {
      moduleNumber: 'Упражнение 3: Слоговой синтез',
      wrongOrder: 'Порядок слогов неверный. Попробуй ещё раз.',
      masterTitle: 'Мастер слогов!',
      masterDesc: `Ты правильно собрал из слогов все ${exercises.length} слов в разделе «Собери слово»!`,
      listenCongrats: 'Послушать поздравление',
      earnedPoints: 'Набрано баллов',
      nextSection: 'Следующий раздел: «Составь предложение»',
      combinePrompt: 'Соедини слоги в правильном порядке:',
      listenInstruction: 'Прослушать задание',
      clickPoolPlaceholder: 'Нажимай на слоги ниже...',
      removeTitle: 'Нажми, чтобы убрать',
      availableLabel: 'Доступные слоги:',
      startOver: 'Собрать заново',
      nextWord: 'Следующее слово',
    },
    en: {
      moduleNumber: 'Exercise 3: Syllable Synthesis',
      wrongOrder: 'The syllable order is not right yet. Try again!',
      masterTitle: 'Syllable Master!',
      masterDesc: `You built all ${exercises.length} words from syllables in the Build a Word section!`,
      listenCongrats: 'Listen to praise',
      earnedPoints: 'Points earned',
      nextSection: 'Next section: Build a Sentence',
      combinePrompt: 'Combine the syllables in the right order:',
      listenInstruction: 'Listen to instructions',
      clickPoolPlaceholder: 'Tap the syllables below...',
      removeTitle: 'Click to remove',
      availableLabel: 'Available syllables:',
      startOver: 'Start over',
      nextWord: 'Next word',
    },
    kaa: {
      moduleNumber: '3-шынығыў: Буўынлы синтез',
      wrongOrder: 'Буўынлар тәртиби қәте болды. Қайтадан урынып көриң.',
      masterTitle: 'Буўынлар устасы!',
      masterDesc: `Сиз «Сөзди дүз» бөлиминдеги барлық ${exercises.length} сөзди буўынлардан дурыс жыйып шықтыңыз!`,
      listenCongrats: 'Қутлықлаўды тыңлаў',
      earnedPoints: 'Жыйналған балл',
      nextSection: 'Кейинги бөлим: «Гәп дүз»',
      combinePrompt: 'Буўынларды дурыс тәртипте бириктириң:',
      listenInstruction: 'Көрсетпени тыңлаў',
      clickPoolPlaceholder: 'Төмендеги буўынларды басың...',
      removeTitle: 'Бийкар етиў ушын басың',
      availableLabel: 'Бар буўынлар:',
      startOver: 'Басынан териў',
      nextWord: 'Кейинги сөз',
    },
  }[lang];

  // Click a syllable from pool to put into answer box
  const handleAddSyllable = (syl: string, indexInAvailable: number) => {
    if (isSuccess) return;

    audioManager.speakUzbekWithProfile(syl, {
      lang,
      locale: option.locale,
      intonation: 'syllable',
      rate: 0.85,
    });
    setErrorMessage(null);

    const newPlaced = [...placedSyllables, syl];
    const newAvailable = availableSyllables.filter((_, i) => i !== indexInAvailable);

    setPlacedSyllables(newPlaced);
    setAvailableSyllables(newAvailable);

    // If all syllables placed, check correctness
    if (newPlaced.length === currentExercise.syllables.length) {
      checkResult(newPlaced);
    }
  };

  // Remove a syllable from answer box back to pool
  const handleRemoveSyllable = (indexInPlaced: number) => {
    if (isSuccess) return;

    audioManager.playPopSound();
    setErrorMessage(null);

    const sylToRemove = placedSyllables[indexInPlaced];
    const newPlaced = placedSyllables.filter((_, i) => i !== indexInPlaced);
    const newAvailable = [...availableSyllables, sylToRemove];

    setPlacedSyllables(newPlaced);
    setAvailableSyllables(newAvailable);
  };

  // Reset current word attempt
  const handleResetCurrent = () => {
    setPlacedSyllables([]);
    setAvailableSyllables(currentExercise.scrambledSyllables);
    setIsSuccess(false);
    setErrorMessage(null);
  };

  // Check if assembled syllables match correct order
  const checkResult = (placed: string[]) => {
    const assembledWord = placed.join('');
    const targetWord = currentExercise.syllables.join('');

    if (assembledWord === targetWord) {
      audioManager.playSuccessSound();
      setIsSuccess(true);
      setScore((prev) => prev + 1);
      onRecordAttempt('soz', true, 1);

      try {
        confetti({
          particleCount: 60,
          spread: 55,
          origin: { y: 0.7 },
        });
      } catch {
        // safe fallback
      }
    } else {
      audioManager.playRetrySound();
      setErrorMessage(ui.wrongOrder);
      onRecordAttempt('soz', false, 0);
    }
  };

  const handleNextWord = () => {
    if (currentIndex < exercises.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setPlacedSyllables([]);
      setAvailableSyllables(exercises[nextIndex].scrambledSyllables);
      setIsSuccess(false);
      setErrorMessage(null);
    } else {
      setIsCompleted(true);
      audioManager.playFanfareSound();
    }
  };

  const handleFullReset = () => {
    setCurrentIndex(0);
    setPlacedSyllables([]);
    setAvailableSyllables(exercises[0].scrambledSyllables);
    setIsSuccess(false);
    setErrorMessage(null);
    setScore(0);
    setIsCompleted(false);
  };

  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-5xl">
          🧩
        </div>
        
        <h2 className="font-display font-black text-3xl text-slate-800">
          {ui.masterTitle}
        </h2>
        <p className="text-slate-600 text-base max-w-md mx-auto">
          {ui.masterDesc}
        </p>

        <div className="flex justify-center">
          <AudioButton
            textToSpeak={`${ui.masterTitle} ${ui.masterDesc}`}
            label={ui.listenCongrats}
            size="md"
            variant="instruction"
            intonation="celebration"
            rate={0.88}
          />
        </div>

        <div className="bg-indigo-50 border border-indigo-200 p-6 rounded-2xl inline-block">
          <span className="text-xs uppercase tracking-wider text-indigo-800 font-bold block mb-1">
            {ui.earnedPoints}
          </span>
          <span className="font-display font-black text-3xl text-indigo-600">
            +{score} ⭐
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={handleFullReset}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3 rounded-2xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {t('exercises.playAgain')}
          </button>
          
          <button
            onClick={() => onNavigate('gap')}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-2xl shadow-sm transition-colors cursor-pointer"
          >
            <span>{ui.nextSection}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      
      {/* Child-friendly TTS Instruction Banner */}
      <ExerciseInstructionBanner
        moduleNumber={ui.moduleNumber}
        moduleName={t('exercises.sozTitle')}
        instruction={t('exercises.sozSubtitle')}
        hint={`${t('exercises.hintLabel')}: ${currentExercise.hint}`}
        textToSpeak={`${t('exercises.sozTitle')}. ${t('exercises.sozSubtitle')}. ${t('exercises.hintLabel')}: ${currentExercise.hint}.`}
        stepIndicator={`${currentIndex + 1} / ${exercises.length}`}
        colorScheme="indigo"
        intonation="instruction"
      />

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
        <div 
          className="bg-indigo-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }}
        />
      </div>

      {/* Main Builder Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 text-center">
        
        {/* Hint + Emoji */}
        <div>
          <div className="w-24 h-24 mx-auto rounded-3xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-5xl mb-3 shadow-2xs">
            {currentExercise.emoji}
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-3">
            <h3 className="font-display font-bold text-xl text-slate-800">
              {ui.combinePrompt}
            </h3>
            <AudioButton
              textToSpeak={`${ui.combinePrompt} ${t('exercises.hintLabel')}: ${currentExercise.hint}`}
              label={ui.listenInstruction}
              size="sm"
              variant="subtle"
              intonation="instruction"
            />
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            💡 {t('exercises.hintLabel')}: {currentExercise.hint}
          </p>
        </div>

        {/* Target Assembled Word Dropzone / Box */}
        <div className="bg-slate-50 border-2 border-dashed border-indigo-300 rounded-3xl p-6 min-h-[110px] flex items-center justify-center flex-wrap gap-3">
          {placedSyllables.length === 0 ? (
            <span className="text-sm font-semibold text-slate-400 italic">
              {ui.clickPoolPlaceholder}
            </span>
          ) : (
            placedSyllables.map((syl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleRemoveSyllable(i)}
                title={ui.removeTitle}
                className={`group px-6 py-4 rounded-2xl font-display font-black text-2xl shadow-sm transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                  isSuccess
                    ? 'bg-emerald-500 text-white ring-4 ring-emerald-200'
                    : 'bg-white text-indigo-700 border-2 border-indigo-400 hover:bg-rose-50 hover:border-rose-400 hover:text-rose-700'
                }`}
              >
                <span>{syl}</span>
                {!isSuccess && (
                  <span className="text-xs opacity-60 group-hover:opacity-100">✕</span>
                )}
              </button>
            ))
          )}
        </div>

        {/* Available Syllables Pool */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            {ui.availableLabel}
          </span>
          <div className="flex items-center justify-center flex-wrap gap-3">
            {availableSyllables.map((syl, idx) => (
              <button
                key={`${syl}-${idx}`}
                type="button"
                id={`syllable-btn-${syl.toLowerCase()}`}
                onClick={() => handleAddSyllable(syl, idx)}
                className="px-6 py-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-2 border-indigo-200 font-display font-black text-2xl shadow-2xs hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                {syl}
              </button>
            ))}
          </div>
        </div>

        {/* Clear / Undo Row */}
        {placedSyllables.length > 0 && !isSuccess && (
          <button
            onClick={handleResetCurrent}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 px-4 py-2 rounded-xl cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
            {ui.startOver}
          </button>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>{errorMessage}</span>
              <AudioButton
                textToSpeak={errorMessage}
                size="sm"
                variant="pill"
                intonation="instruction"
              />
            </div>
            <button
              onClick={handleResetCurrent}
              className="text-xs bg-rose-200 hover:bg-rose-300 text-rose-900 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              {t('common.retry')}
            </button>
          </div>
        )}

        {/* Success Announcement */}
        {isSuccess && (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
              <span className="font-display font-bold text-2xl text-emerald-800">
                {currentExercise.word}!
              </span>
              <AudioButton 
                textToSpeak={`${currentExercise.word}! ${currentExercise.sentenceExample}`}
                label={t('common.listen')}
                size="sm"
                variant="subtle"
                intonation="sentence"
                rate={0.86}
              />
            </div>
            
            <p className="text-xs sm:text-sm text-emerald-700 font-medium">
              «{currentExercise.sentenceExample}»
            </p>

            <button
              onClick={handleNextWord}
              className="mt-2 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-xs transition-colors cursor-pointer"
            >
              <span>{ui.nextWord}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>

    </div>
  );
};
