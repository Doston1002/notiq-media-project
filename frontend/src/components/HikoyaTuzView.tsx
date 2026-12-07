'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { HikoyaStep, ViewMode, UserProgress } from '../types';
import { getHikoyaExercises } from '../data/contentRegistry';
import { audioManager } from '../utils/audio';
import { useAppLanguage } from '../i18n';
import { AudioButton } from './AudioButton';
import { ExerciseInstructionBanner } from './ExerciseInstructionBanner';
import { 
  CheckCircle, 
  ArrowRight, 
  RotateCcw, 
  BookOpen, 
  Play, 
  HelpCircle,
  Sparkles,
  MoveLeft,
  MoveRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface HikoyaTuzViewProps {
  onNavigate: (view: ViewMode) => void;
  onRecordAttempt: (module: 'hikoya', isCorrect: boolean, stars?: number) => void;
  progress: UserProgress;
}

export const HikoyaTuzView: React.FC<HikoyaTuzViewProps> = ({
  onNavigate,
  onRecordAttempt,
}) => {
  const { lang, option, t } = useAppLanguage();
  const stories = useMemo(() => getHikoyaExercises(lang), [lang]);

  const [storyIndex, setStoryIndex] = useState(0);
  const currentStory = stories[storyIndex] || stories[0];

  // Deterministic initial sequence for SSR parity; shuffled client-side in useEffect
  const [currentSteps, setCurrentSteps] = useState<HikoyaStep[]>(() => {
    const steps = currentStory?.steps || [];
    return steps.length > 1 ? [...steps.slice(1), steps[0]] : [...steps];
  });

  const [isSortedCorrectly, setIsSortedCorrectly] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setStoryIndex(0);
    setCurrentSteps([...(stories[0]?.steps || [])].sort(() => Math.random() - 0.5));
    setIsSortedCorrectly(false);
    setIsCompleted(false);
    setScore(0);
  }, [lang, stories]);

  const ui = {
    uz: {
      moduleNumber: '5-mashq: Bog‘lanishli nutq va mantiq',
      masterTitle: 'Mohir hikoyanavis!',
      masterDesc: 'Siz barcha rasmli voqealar ketma-ketligini to‘g‘ri joylashtirib, chiroyli hikoyalar tuzdingiz!',
      listenCongrats: 'Tabrikni tinglash',
      earnedStars: 'To‘plangan yulduzlar',
      viewResults: 'Natijalarimni ko‘rish',
      fullStory: 'To‘liq hikoya',
      themeLabel: 'Mavzu',
      orderHeading: 'Rasmlarni voqealar ketma-ketligida tartiblang:',
      listenInstruction: 'Ko‘rsatmani tinglash',
      stepQuestionsHint: 'Har bir bosqichdagi savollarga quloq soling: «Avval nima bo‘ldi?», «Keyin nima bo‘ldi?», «Oxirida nima bo‘ldi?»',
      firstQ: 'Avval nima bo‘ldi?',
      nextQ: 'Keyin nima bo‘ldi?',
      lastQ: 'Oxirida nima bo‘ldi?',
      moveLeft: 'Chapga surish',
      moveRight: 'O‘ngga surish',
      positionLabel: 'O‘rni',
      rightOrder: 'To‘g‘ri tartib!',
      reshuffle: 'Qaytadan aralashtirish',
      successTitle: 'Ajoyib! Hikoya to‘liq va mantiqiy tartiblandi!',
      moralPrefix: 'Hikoyadan xulosa',
      listenMoral: 'Xulosani tinglash',
      nextStory: 'Keyingi hikoyaga o‘tish',
    },
    ru: {
      moduleNumber: 'Упражнение 5: Связная речь и логика',
      masterTitle: 'Мастер рассказов!',
      masterDesc: 'Ты правильно расставил все картинки по порядку и составил красивые истории!',
      listenCongrats: 'Послушать поздравление',
      earnedStars: 'Заработано звёзд',
      viewResults: 'Посмотреть результаты',
      fullStory: 'Вся история',
      themeLabel: 'Тема',
      orderHeading: 'Расставь картинки по порядку событий:',
      listenInstruction: 'Прослушать задание',
      stepQuestionsHint: 'Подумай на каждом шаге: «Что было сначала?», «Что было потом?», «Чем всё закончилось?»',
      firstQ: 'Что было сначала?',
      nextQ: 'Что было потом?',
      lastQ: 'Чем закончилось?',
      moveLeft: 'Сдвинуть влево',
      moveRight: 'Сдвинуть вправо',
      positionLabel: 'Место',
      rightOrder: 'Верный порядок!',
      reshuffle: 'Перемешать заново',
      successTitle: 'Отлично! История сложилась логично и правильно!',
      moralPrefix: 'Вывод истории',
      listenMoral: 'Послушать вывод',
      nextStory: 'Перейти к следующей истории',
    },
    en: {
      moduleNumber: 'Exercise 5: Connected Speech & Logic',
      masterTitle: 'Master Storyteller!',
      masterDesc: 'You arranged every picture sequence in the right order and told great stories!',
      listenCongrats: 'Listen to praise',
      earnedStars: 'Stars earned',
      viewResults: 'View my results',
      fullStory: 'Full story',
      themeLabel: 'Theme',
      orderHeading: 'Put the pictures in the right story order:',
      listenInstruction: 'Listen to instructions',
      stepQuestionsHint: 'Ask yourself at each step: "What happened first?", "What happened next?", "What happened at the end?"',
      firstQ: 'What happened first?',
      nextQ: 'What happened next?',
      lastQ: 'What happened last?',
      moveLeft: 'Move left',
      moveRight: 'Move right',
      positionLabel: 'Slot',
      rightOrder: 'Right order!',
      reshuffle: 'Shuffle again',
      successTitle: 'Awesome! The story is in complete logical order!',
      moralPrefix: 'Story takeaway',
      listenMoral: 'Listen to takeaway',
      nextStory: 'Go to next story',
    },
    kaa: {
      moduleNumber: '5-шынығыў: Байланыслы сөйлеў ҳәм логика',
      masterTitle: 'Шебер гүрриңши!',
      masterDesc: 'Сиз барлық сүўретли ўақыялар избе-излигин дурыс жайластырып, шырайлы гүрриңлер дүздиңиз!',
      listenCongrats: 'Қутлықлаўды тыңлаў',
      earnedStars: 'Жыйналған жулдызлар',
      viewResults: 'Нәтийжелеримди көриў',
      fullStory: 'Толық гүрриң',
      themeLabel: 'Тема',
      orderHeading: 'Сүўретлерди ўақыялар избе-излигинде тәртиплең:',
      listenInstruction: 'Көрсетпени тыңлаў',
      stepQuestionsHint: 'Ҳәр бир басқыштағы сораўларға қулақ салың: «Дәслеп не болды?», «Кейин не болды?», «Ақырында не болды?»',
      firstQ: 'Дәслеп не болды?',
      nextQ: 'Кейин не болды?',
      lastQ: 'Ақырында не болды?',
      moveLeft: 'Шепке жылжытыў',
      moveRight: 'Оңға жылжытыў',
      positionLabel: 'Орны',
      rightOrder: 'Дурыс тәртип!',
      reshuffle: 'Қайтадан араластырыў',
      successTitle: 'Әжайып! Гүрриң толық ҳәм логикалық тәртипленди!',
      moralPrefix: 'Гүрриңнен жуўмақ',
      listenMoral: 'Жуўмақты тыңлаў',
      nextStory: 'Кейинги гүрриңге өтиў',
    },
  }[lang];

  // Move step left in order
  const handleMoveLeft = (index: number) => {
    if (index === 0) return;
    audioManager.playPopSound();
    const updated = [...currentSteps];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setCurrentSteps(updated);
    checkOrder(updated);
  };

  // Move step right in order
  const handleMoveRight = (index: number) => {
    if (index === currentSteps.length - 1) return;
    audioManager.playPopSound();
    const updated = [...currentSteps];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setCurrentSteps(updated);
    checkOrder(updated);
  };

  const checkOrder = (steps: HikoyaStep[]) => {
    const isCorrect = steps.every((s, i) => s.stepNumber === i + 1);
    if (isCorrect) {
      audioManager.playSuccessSound();
      setIsSortedCorrectly(true);
      setScore((prev) => prev + 1);
      onRecordAttempt('hikoya', true, 2);

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // safe fallback
      }
    }
  };

  // Read full story sequentially in active language storytelling intonation
  const handlePlayFullStory = () => {
    const fullText = [...currentStory.steps]
      .sort((a, b) => a.stepNumber - b.stepNumber)
      .map((s) => s.text)
      .join(' ');
    audioManager.speakUzbekWithProfile(fullText, {
      lang,
      locale: option.locale,
      intonation: 'story',
      rate: 0.86,
    });
  };

  const handleNextStory = () => {
    if (storyIndex < stories.length - 1) {
      const nextIdx = storyIndex + 1;
      setStoryIndex(nextIdx);
      setCurrentSteps([...stories[nextIdx].steps].sort(() => Math.random() - 0.5));
      setIsSortedCorrectly(false);
    } else {
      setIsCompleted(true);
      audioManager.playFanfareSound();
    }
  };

  const handleResetStory = () => {
    setCurrentSteps([...currentStory.steps].sort(() => Math.random() - 0.5));
    setIsSortedCorrectly(false);
  };

  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-rose-100 text-rose-600 flex items-center justify-center text-5xl">
          📖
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

        <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl inline-block">
          <span className="text-xs uppercase tracking-wider text-rose-800 font-bold block mb-1">
            {ui.earnedStars}
          </span>
          <span className="font-display font-black text-3xl text-rose-600">
            +{score * 2} ⭐
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => {
              setStoryIndex(0);
              setCurrentSteps([...stories[0].steps].sort(() => Math.random() - 0.5));
              setIsSortedCorrectly(false);
              setIsCompleted(false);
            }}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3 rounded-2xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {t('exercises.playAgain')}
          </button>
          
          <button
            onClick={() => onNavigate('natijalar')}
            className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold px-6 py-3 rounded-2xl shadow-sm transition-colors cursor-pointer"
          >
            <span>{ui.viewResults}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* Child-friendly TTS Instruction Banner */}
      <ExerciseInstructionBanner
        moduleNumber={ui.moduleNumber}
        moduleName={`${t('exercises.hikoyaTitle')}: «${currentStory.title}»`}
        instruction={t('exercises.hikoyaSubtitle')}
        hint={`${ui.themeLabel}: ${currentStory.theme}. ${ui.stepQuestionsHint}`}
        textToSpeak={`${t('exercises.hikoyaTitle')}, ${currentStory.title}. ${ui.orderHeading} ${ui.stepQuestionsHint}`}
        stepIndicator={`${storyIndex + 1} / ${stories.length}`}
        colorScheme="rose"
        intonation="instruction"
        extraAction={
          <button
            onClick={handlePlayFullStory}
            className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>{ui.fullStory}</span>
          </button>
        }
      />

      {/* Main Story Board Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
        
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-bold bg-rose-100 text-rose-900 px-3 py-1 rounded-full inline-block">
            {ui.themeLabel}: {currentStory.theme}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <h3 className="font-display font-bold text-2xl text-slate-800">
              {ui.orderHeading}
            </h3>
            <AudioButton
              textToSpeak={`${ui.orderHeading} ${ui.stepQuestionsHint}`}
              label={ui.listenInstruction}
              size="sm"
              variant="subtle"
              intonation="instruction"
            />
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            {ui.stepQuestionsHint}
          </p>
        </div>

        {/* 4 Interactive Chronological Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentSteps.map((step, idx) => {
            const promptQuestion =
              idx === 0
                ? ui.firstQ
                : idx === currentSteps.length - 1
                  ? ui.lastQ
                  : ui.nextQ;

            return (
              <div
                key={step.id}
                className={`p-4 rounded-3xl border-2 flex flex-col justify-between transition-all duration-300 ${
                  isSortedCorrectly
                    ? 'border-emerald-500 bg-emerald-50/50 shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 hover:border-rose-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-rose-700 bg-rose-100/80 px-2.5 py-1 rounded-lg">
                      {idx + 1}. {promptQuestion}
                    </span>
                    <AudioButton
                      textToSpeak={`${promptQuestion} ${step.text}`}
                      size="sm"
                      variant="pill"
                      intonation="story"
                      rate={0.86}
                    />
                  </div>

                  {/* Step Scene Emoji & Card */}
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-4xl shadow-2xs mb-3">
                    {step.emoji}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed text-center mb-4">
                    {step.text}
                  </p>
                </div>

                {/* Move Left / Right Controls */}
                {!isSortedCorrectly && (
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/60">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveLeft(idx)}
                      title={ui.moveLeft}
                      className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition-colors ${
                        idx === 0
                          ? 'opacity-30 cursor-not-allowed border-slate-200 text-slate-400'
                          : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700 cursor-pointer'
                      }`}
                    >
                      <MoveLeft className="w-4 h-4" />
                    </button>

                    <span className="text-xs font-bold text-slate-400">
                      {ui.positionLabel}: {idx + 1}
                    </span>

                    <button
                      type="button"
                      disabled={idx === currentSteps.length - 1}
                      onClick={() => handleMoveRight(idx)}
                      title={ui.moveRight}
                      className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition-colors ${
                        idx === currentSteps.length - 1
                          ? 'opacity-30 cursor-not-allowed border-slate-200 text-slate-400'
                          : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700 cursor-pointer'
                      }`}
                    >
                      <MoveRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {isSortedCorrectly && (
                  <div className="text-center pt-2 border-t border-emerald-200 text-emerald-700 font-bold text-xs flex items-center justify-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    {ui.rightOrder}
                  </div>
                )}

              </div>
            );
          })}
        </div>

        {/* Action / Reset row */}
        {!isSortedCorrectly && (
          <div className="text-center pt-2">
            <button
              onClick={handleResetStory}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 px-4 py-2 rounded-xl cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {ui.reshuffle}
            </button>
          </div>
        )}

        {/* Story Success / Moral Announcement */}
        {isSortedCorrectly && (
          <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-7 h-7 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="font-display font-bold text-xl text-emerald-900">
                    {ui.successTitle}
                  </h4>
                  <p className="text-xs text-emerald-700">
                    💡 {ui.moralPrefix}: {currentStory.moral}
                  </p>
                </div>
              </div>

              <AudioButton 
                textToSpeak={currentStory.moral}
                label={ui.listenMoral}
                size="sm"
                variant="subtle"
                intonation="story"
                rate={0.86}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handleNextStory}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-xs transition-colors cursor-pointer"
              >
                <span>{ui.nextStory}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
