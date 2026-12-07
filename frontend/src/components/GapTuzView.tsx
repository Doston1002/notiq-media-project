'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ViewMode, UserProgress } from '../types';
import { getGapTuzExercises } from '../data/contentRegistry';
import { audioManager } from '../utils/audio';
import { useAppLanguage } from '../i18n';
import { AudioButton } from './AudioButton';
import { ExerciseInstructionBanner } from './ExerciseInstructionBanner';
import { 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  Volume2, 
  Sparkles, 
  Undo2,
  Filter
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface GapTuzViewProps {
  onNavigate: (view: ViewMode) => void;
  onRecordAttempt: (module: 'gap', isCorrect: boolean, stars?: number) => void;
  progress: UserProgress;
}

export const GapTuzView: React.FC<GapTuzViewProps> = ({
  onNavigate,
  onRecordAttempt,
}) => {
  const { lang, option, t } = useAppLanguage();
  const allExercises = useMemo(() => getGapTuzExercises(lang), [lang]);

  const [selectedDifficulty, setSelectedDifficulty] = useState<'barchasi' | 'oson' | 'orta' | 'murakkab'>('barchasi');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Filter exercises
  const filteredExercises = useMemo(
    () =>
      selectedDifficulty === 'barchasi'
        ? allExercises
        : allExercises.filter((e) => e.difficulty === selectedDifficulty),
    [allExercises, selectedDifficulty]
  );

  const currentExercise = filteredExercises[currentIndex] || filteredExercises[0] || allExercises[0];

  const [placedWords, setPlacedWords] = useState<string[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>(
    currentExercise ? currentExercise.scrambledWords : []
  );

  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    setSelectedDifficulty('barchasi');
    setCurrentIndex(0);
    setPlacedWords([]);
    setAvailableWords(allExercises[0]?.scrambledWords || []);
    setIsSuccess(false);
    setErrorMessage(null);
    setScore(0);
    setIsCompleted(false);
  }, [lang, allExercises]);

  const ui = {
    uz: {
      moduleNumber: '4-mashq: Grammatik gap qurilishi',
      wrongOrder: 'Gap tuzilishi noto‘g‘ri bo‘ldi. So‘zlarni mantiqiy tartibda qayta joylashtiring.',
      masterTitle: 'Ofarin, gap tuzuvchi usta!',
      masterDesc: 'Siz rasmlar asosida barcha to‘g‘ri gaplarni tuzib chiqdingiz!',
      listenCongrats: 'Tabrikni tinglash',
      earnedStars: 'To‘plangan yulduzlar',
      nextSection: 'Keyingi bo‘lim: «Hikoya tuz»',
      difficultyLabel: 'Qiyinlik darajasi:',
      sequenceLabel: 'Rasmli belgilar ketma-ketligi:',
      andWord: ' va ',
      placeholder: 'Gap tuzish uchun quyidagi so‘zlarni bosing...',
      removeTitle: 'O‘chirish uchun bosing',
      wordsLabel: 'Kerakli so‘zlar:',
      resetWords: 'Qayta terish',
      successPraise: 'Barakalla! Mazmunli va to‘g‘ri gap tuzdingiz!',
      nextExercise: 'Keyingi mashq',
    },
    ru: {
      moduleNumber: 'Упражнение 4: Построение предложений',
      wrongOrder: 'Порядок слов неверный. Расставь слова по смыслу ещё раз.',
      masterTitle: 'Молодец, мастер предложений!',
      masterDesc: 'Ты правильно составил все предложения по картинкам!',
      listenCongrats: 'Послушать поздравление',
      earnedStars: 'Заработано звёзд',
      nextSection: 'Следующий раздел: «Составь историю»',
      difficultyLabel: 'Уровень сложности:',
      sequenceLabel: 'Последовательность картинок:',
      andWord: ' и ',
      placeholder: 'Нажимай на слова ниже, чтобы составить предложение...',
      removeTitle: 'Нажми, чтобы убрать',
      wordsLabel: 'Нужные слова:',
      resetWords: 'Собрать заново',
      successPraise: 'Отлично! Получилось красивое и правильное предложение!',
      nextExercise: 'Следующее упражнение',
    },
    en: {
      moduleNumber: 'Exercise 4: Sentence Building',
      wrongOrder: 'The sentence order is not right yet. Try arranging the words in logical order.',
      masterTitle: 'Great job, Sentence Master!',
      masterDesc: 'You built all the sentences accurately from the picture clues!',
      listenCongrats: 'Listen to praise',
      earnedStars: 'Stars earned',
      nextSection: 'Next section: Build a Story',
      difficultyLabel: 'Difficulty level:',
      sequenceLabel: 'Picture sequence:',
      andWord: ' and ',
      placeholder: 'Tap the words below to build a sentence...',
      removeTitle: 'Click to remove',
      wordsLabel: 'Available words:',
      resetWords: 'Clear & retry',
      successPraise: 'Awesome! You built a clear and correct sentence!',
      nextExercise: 'Next exercise',
    },
    kaa: {
      moduleNumber: '4-шынығыў: Грамматикалық гәп дүзиў',
      wrongOrder: 'Гәп дүзилиси қәте болды. Сөзлерди мазмунлы тәртипте қайта жайластырың.',
      masterTitle: 'Бәрекелла, гәп дүзиўши уста!',
      masterDesc: 'Сиз сүўретлер тийкарында барлық дурыс гәплерди дүзип шықтыңыз!',
      listenCongrats: 'Қутлықлаўды тыңлаў',
      earnedStars: 'Жыйналған жулдызлар',
      nextSection: 'Кейинги бөлим: «Гүрриң дүз»',
      difficultyLabel: 'Қыйынлық дәрежеси:',
      sequenceLabel: 'Сүўретли белгилер избе-излиги:',
      andWord: ' ҳәм ',
      placeholder: 'Гәп дүзиў ушын төмендеги сөзлерди басың...',
      removeTitle: 'Өшириў ушын басың',
      wordsLabel: 'Керекли сөзлер:',
      resetWords: 'Қайта териў',
      successPraise: 'Бәрекелла! Мазмунлы ҳәм дурыс гәп дүздиңиз!',
      nextExercise: 'Кейинги шынығыў',
    },
  }[lang];

  // Click a word to add to sentence
  const handleAddWord = (word: string, indexInAvailable: number) => {
    if (isSuccess) return;

    audioManager.speakUzbekWithProfile(word, {
      lang,
      locale: option.locale,
      intonation: 'word',
      rate: 0.88,
    });
    setErrorMessage(null);

    const newPlaced = [...placedWords, word];
    const newAvailable = availableWords.filter((_, i) => i !== indexInAvailable);

    setPlacedWords(newPlaced);
    setAvailableWords(newAvailable);

    // If all words placed, check sentence
    if (newPlaced.length === currentExercise.scrambledWords.length) {
      checkSentence(newPlaced);
    }
  };

  // Remove word from sentence
  const handleRemoveWord = (indexInPlaced: number) => {
    if (isSuccess) return;

    audioManager.playPopSound();
    setErrorMessage(null);

    const wordToRemove = placedWords[indexInPlaced];
    const newPlaced = placedWords.filter((_, i) => i !== indexInPlaced);
    const newAvailable = [...availableWords, wordToRemove];

    setPlacedWords(newPlaced);
    setAvailableWords(newAvailable);
  };

  const handleResetCurrent = () => {
    setPlacedWords([]);
    setAvailableWords(currentExercise.scrambledWords);
    setIsSuccess(false);
    setErrorMessage(null);
  };

  const checkSentence = (placed: string[]) => {
    const assembledSentence = placed.join(' ').trim().toLowerCase();
    const correctClean = currentExercise.correctSentence.trim().toLowerCase();

    if (assembledSentence === correctClean) {
      audioManager.playSuccessSound();
      setIsSuccess(true);
      setScore((prev) => prev + 1);
      onRecordAttempt('gap', true, 1);

      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // safe fallback
      }
    } else {
      audioManager.playRetrySound();
      setErrorMessage(ui.wrongOrder);
      onRecordAttempt('gap', false, 0);
    }
  };

  const handleNextExercise = () => {
    if (currentIndex < filteredExercises.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setPlacedWords([]);
      setAvailableWords(filteredExercises[nextIndex].scrambledWords);
      setIsSuccess(false);
      setErrorMessage(null);
    } else {
      setIsCompleted(true);
      audioManager.playFanfareSound();
    }
  };

  const handleDifficultyChange = (diff: 'barchasi' | 'oson' | 'orta' | 'murakkab') => {
    setSelectedDifficulty(diff);
    setCurrentIndex(0);
    const subset = diff === 'barchasi' ? allExercises : allExercises.filter(e => e.difficulty === diff);
    setPlacedWords([]);
    setAvailableWords(subset[0]?.scrambledWords || []);
    setIsSuccess(false);
    setErrorMessage(null);
    setIsCompleted(false);
  };

  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-violet-100 text-violet-600 flex items-center justify-center text-5xl">
          ✍️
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

        <div className="bg-violet-50 border border-violet-200 p-6 rounded-2xl inline-block">
          <span className="text-xs uppercase tracking-wider text-violet-800 font-bold block mb-1">
            {ui.earnedStars}
          </span>
          <span className="font-display font-black text-3xl text-violet-600">
            +{score} ⭐
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => handleDifficultyChange('barchasi')}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3 rounded-2xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {t('exercises.playAgain')}
          </button>
          
          <button
            onClick={() => onNavigate('hikoya')}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-2xl shadow-sm transition-colors cursor-pointer"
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
        moduleName={t('exercises.gapTitle')}
        instruction={t('exercises.gapSubtitle')}
        hint={`${t('exercises.hintLabel')}: ${currentExercise.hint}`}
        textToSpeak={`${t('exercises.gapTitle')}. ${currentExercise.pictureSequence.map(p => p.label).join(ui.andWord)}. ${currentExercise.hint}.`}
        stepIndicator={`${currentIndex + 1} / ${filteredExercises.length}`}
        colorScheme="violet"
        intonation="instruction"
      />

      {/* Difficulty Selector Tabs */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-500 ml-2">{ui.difficultyLabel}</span>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => handleDifficultyChange('barchasi')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedDifficulty === 'barchasi' ? 'bg-white text-violet-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('common.all')}
          </button>
          <button
            onClick={() => handleDifficultyChange('oson')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedDifficulty === 'oson' ? 'bg-emerald-500 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('common.easy')}
          </button>
          <button
            onClick={() => handleDifficultyChange('orta')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedDifficulty === 'orta' ? 'bg-amber-500 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('common.medium')}
          </button>
          <button
            onClick={() => handleDifficultyChange('murakkab')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedDifficulty === 'murakkab' ? 'bg-rose-500 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('common.hard')}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
        <div 
          className="bg-violet-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${((currentIndex + 1) / filteredExercises.length) * 100}%` }}
        />
      </div>

      {/* Main Exercise Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8 text-center">
        
        {/* Pictures Sequence Row (e.g. 👧 + 📚 + 🏫) */}
        <div>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              {ui.sequenceLabel}
            </span>
            <AudioButton
              textToSpeak={`${currentExercise.pictureSequence.map(p => p.label).join(ui.andWord)}. ${t('exercises.hintLabel')}: ${currentExercise.hint}`}
              label={t('common.listen')}
              size="sm"
              variant="subtle"
              intonation="instruction"
            />
          </div>
          <div className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap">
            {currentExercise.pictureSequence.map((pic, idx) => (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center bg-violet-50/70 border border-violet-200 p-4 rounded-3xl shadow-2xs">
                  <span className="text-5xl sm:text-6xl mb-1">{pic.emoji}</span>
                  <span className="text-xs font-bold text-violet-800">{pic.label}</span>
                </div>
                {idx < currentExercise.pictureSequence.length - 1 && (
                  <span className="text-2xl font-bold text-slate-300">+</span>
                )}
              </React.Fragment>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-4">
            💡 {t('exercises.hintLabel')}: {currentExercise.hint}
          </p>
        </div>

        {/* Target Sentence Box */}
        <div className="bg-slate-50 border-2 border-dashed border-violet-300 rounded-3xl p-6 min-h-[90px] flex items-center justify-center flex-wrap gap-2.5">
          {placedWords.length === 0 ? (
            <span className="text-sm font-semibold text-slate-400 italic">
              {ui.placeholder}
            </span>
          ) : (
            placedWords.map((word, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleRemoveWord(i)}
                title={ui.removeTitle}
                className={`group px-4 py-2.5 rounded-xl font-bold text-lg shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSuccess
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white text-violet-800 border border-violet-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300'
                }`}
              >
                <span>{word}</span>
                {!isSuccess && <span className="text-xs opacity-50">✕</span>}
              </button>
            ))
          )}
        </div>

        {/* Available Words Pool */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            {ui.wordsLabel}
          </span>
          <div className="flex items-center justify-center flex-wrap gap-2.5">
            {availableWords.map((word, idx) => (
              <button
                key={`${word}-${idx}`}
                type="button"
                onClick={() => handleAddWord(word, idx)}
                className="px-5 py-3 rounded-2xl bg-violet-50 hover:bg-violet-100 text-violet-900 border border-violet-200 font-bold text-base shadow-2xs hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                {word}
              </button>
            ))}
          </div>
        </div>

        {/* Undo Button */}
        {placedWords.length > 0 && !isSuccess && (
          <button
            onClick={handleResetCurrent}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 px-4 py-2 rounded-xl cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
            {ui.resetWords}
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
              <span className="font-display font-bold text-xl sm:text-2xl text-emerald-900">
                «{currentExercise.correctSentence}.»
              </span>
              <AudioButton 
                textToSpeak={currentExercise.correctSentence}
                size="sm"
                variant="subtle"
                intonation="sentence"
                rate={0.86}
              />
            </div>
            
            <p className="text-xs sm:text-sm text-emerald-700 font-medium">
              {ui.successPraise}
            </p>

            <button
              onClick={handleNextExercise}
              className="mt-2 inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-xs transition-colors cursor-pointer"
            >
              <span>{ui.nextExercise}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>

    </div>
  );
};
