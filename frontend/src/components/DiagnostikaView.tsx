'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { DiagnosticArea, DiagnosticResult, ViewMode } from '../types';
import { getDiagnosticQuestions, getDiagnosticAreasMeta } from '../data/contentRegistry';
import { audioManager } from '../utils/audio';
import { AudioButton } from './AudioButton';
import { ExerciseInstructionBanner } from './ExerciseInstructionBanner';
import { useAppLanguage } from '../i18n';
import { 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw, 
  Sparkles, 
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DiagnostikaViewProps {
  onNavigate: (view: ViewMode) => void;
  onSaveResult: (result: DiagnosticResult) => void;
  lastResult?: DiagnosticResult;
}

export const DiagnostikaView: React.FC<DiagnostikaViewProps> = ({
  onNavigate,
  onSaveResult,
  lastResult,
}) => {
  const { lang, option, t } = useAppLanguage();
  const questions = useMemo(() => getDiagnosticQuestions(lang), [lang]);
  const areasMeta = useMemo(() => getDiagnosticAreasMeta(lang), [lang]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentResult, setCurrentResult] = useState<DiagnosticResult | null>(lastResult || null);

  useEffect(() => {
    audioManager.stopSpeaking();
    setCurrentIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setCurrentResult(lastResult || null);
  }, [lang]);

  const currentQ = questions[currentIndex] || questions[0];
  const progressPercent = Math.round(((currentIndex + 1) / Math.max(1, questions.length)) * 100);

  const handleSelectOption = (optionId: string, optionText?: string) => {
    if (isSubmitted) return;

    if (optionText) {
      audioManager.speakUzbekWithProfile(optionText, {
        lang,
        locale: option.locale,
        intonation: 'diagnostic',
        rate: 0.88,
      });
    } else {
      audioManager.playPopSound();
    }
    const updated = { ...selectedAnswers, [currentQ.id]: optionId };
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishDiagnostic();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const finishDiagnostic = () => {
    const areaStats: Record<DiagnosticArea, { correct: number; total: number }> = {
      tovush_farqlash: { correct: 0, total: 0 },
      tovush_aniqlash: { correct: 0, total: 0 },
      lugat_boyligi: { correct: 0, total: 0 },
      gap_tuzish: { correct: 0, total: 0 },
      boglanishli_nutq: { correct: 0, total: 0 },
    };

    questions.forEach((q) => {
      const selected = selectedAnswers[q.id];
      const correctOpt = q.options.find((o) => o.isCorrect);
      areaStats[q.area].total += 1;
      if (selected && correctOpt && selected === correctOpt.id) {
        areaStats[q.area].correct += 1;
      }
    });

    const pct = (a: DiagnosticArea) =>
      areaStats[a].total > 0 ? Math.round((areaStats[a].correct / areaStats[a].total) * 100) : 0;

    const scores: Record<DiagnosticArea, number> = {
      tovush_farqlash: pct('tovush_farqlash'),
      tovush_aniqlash: pct('tovush_aniqlash'),
      lugat_boyligi: pct('lugat_boyligi'),
      gap_tuzish: pct('gap_tuzish'),
      boglanishli_nutq: pct('boglanishli_nutq'),
    };

    const areaKeys = Object.keys(scores) as DiagnosticArea[];
    const sorted = [...areaKeys].sort((a, b) => scores[a] - scores[b]);
    const weakest = sorted.slice(0, 2);
    const strongest = sorted.slice(-2).reverse();

    const totalScore = Math.round(
      areaKeys.reduce((acc, k) => acc + scores[k], 0) / areaKeys.length
    );

    const recommendations: DiagnosticResult['recommendations'] = [];

    if (scores.tovush_farqlash < 75 || scores.tovush_aniqlash < 75) {
      recommendations.push({
        moduleId: 'tovush',
        moduleTitle: t('home.modules.tovushTitle'),
        description: t('home.modules.tovushDesc'),
        reason: areasMeta.tovush_farqlash.desc,
      });
    }

    if (scores.lugat_boyligi < 75) {
      recommendations.push({
        moduleId: 'rasm',
        moduleTitle: t('home.modules.rasmTitle'),
        description: t('home.modules.rasmDesc'),
        reason: areasMeta.lugat_boyligi.desc,
      });
    }

    if (scores.gap_tuzish < 75) {
      recommendations.push({
        moduleId: 'gap',
        moduleTitle: t('home.modules.gapTitle'),
        description: t('home.modules.gapDesc'),
        reason: areasMeta.gap_tuzish.desc,
      });
    }

    if (scores.boglanishli_nutq < 75) {
      recommendations.push({
        moduleId: 'hikoya',
        moduleTitle: t('home.modules.hikoyaTitle'),
        description: t('home.modules.hikoyaDesc'),
        reason: areasMeta.boglanishli_nutq.desc,
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        moduleId: 'hikoya',
        moduleTitle: t('home.modules.hikoyaTitle'),
        description: t('home.modules.hikoyaDesc'),
        reason: areasMeta.boglanishli_nutq.desc,
      });
      recommendations.push({
        moduleId: 'soz',
        moduleTitle: t('home.modules.sozTitle'),
        description: t('home.modules.sozDesc'),
        reason: t('exercises.sozSubtitle'),
      });
    }

    const result: DiagnosticResult = {
      date: new Date().toISOString().split('T')[0],
      scores,
      totalScore,
      weakestAreas: weakest,
      strongestAreas: strongest,
      recommendations,
    };

    setCurrentResult(result);
    setIsSubmitted(true);
    onSaveResult(result);

    audioManager.playFanfareSound();
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // safe fallback
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setIsSubmitted(false);
  };

  if (isSubmitted && currentResult) {
    const summarySpeech = `${t('diagnostika.resultTitle')}. ${t('diagnostika.totalScore')}: ${currentResult.totalScore}%. ${
      currentResult.weakestAreas.length > 0
        ? `${t('diagnostika.focusAreas')}: ${currentResult.weakestAreas.map((a) => areasMeta[a].title).join(', ')}.`
        : t('common.correct')
    }`;

    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-16">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm text-center relative overflow-hidden">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-4xl mb-4 shadow-xs">
            🏆
          </div>
          
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 mb-2 inline-block">
            {t('common.completed')}
          </span>

          <h2 className="font-display font-black text-3xl sm:text-4xl text-slate-800 mb-2">
            {t('diagnostika.resultTitle')}
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto mb-6">
            {t('diagnostika.subtitle')}
          </p>

          <div className="inline-flex items-center gap-3 bg-amber-50 border border-amber-200 px-6 py-3 rounded-2xl mb-4">
            <span className="text-sm font-semibold text-amber-900">{t('diagnostika.totalScore')}:</span>
            <span className="font-display font-black text-3xl text-amber-600">
              {currentResult.totalScore}%
            </span>
          </div>

          <div className="flex justify-center mb-8">
            <AudioButton
              textToSpeak={summarySpeech}
              label={t('common.listen')}
              size="md"
              variant="instruction"
              intonation="celebration"
              rate={0.88}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left mb-8">
            {(Object.keys(currentResult.scores) as DiagnosticArea[]).map((area) => {
              const meta = areasMeta[area];
              const score = currentResult.scores[area];
              const isWeak = currentResult.weakestAreas.includes(area);

              return (
                <div 
                  key={area}
                  className={`p-4 rounded-2xl border transition-all ${
                    isWeak 
                      ? 'bg-rose-50/60 border-rose-200' 
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      {meta.title}
                    </span>
                    <span className={`font-display font-black text-lg ${
                      score >= 70 ? 'text-emerald-600' : score >= 50 ? 'text-amber-600' : 'text-rose-600'
                    }`}>
                      {score}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden mb-2">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        score >= 70 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${score}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-500 leading-tight">
                    {meta.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="bg-sky-50/70 border border-sky-200 rounded-3xl p-6 sm:p-8 text-left space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-slate-800">
                  {t('diagnostika.recommendations')}
                </h3>
                <p className="text-xs text-slate-500">
                  {t('diagnostika.focusAreas')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {currentResult.recommendations.map((rec, i) => (
                <div 
                  key={i}
                  className="bg-white p-5 rounded-2xl border border-sky-100 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-sky-700 bg-sky-100/70 px-2.5 py-1 rounded-md mb-2 inline-block">
                      #{i + 1}
                    </span>
                    <h4 className="font-bold text-slate-800 text-base mb-1">
                      {rec.moduleTitle}
                    </h4>
                    <p className="text-xs text-slate-500 mb-2">
                      {rec.description}
                    </p>
                    <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-100">
                      💡 {rec.reason}
                    </p>
                  </div>

                  <button
                    onClick={() => onNavigate(rec.moduleId)}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm py-2.5 px-4 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <span>{t('diagnostika.startModule')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={handleRestart}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 font-bold px-6 py-3 rounded-2xl transition-colors cursor-pointer text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              {t('diagnostika.retakeTest')}
            </button>

            <button
              onClick={() => onNavigate('natijalar')}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-3 rounded-2xl shadow-sm transition-colors cursor-pointer text-sm"
            >
              <Award className="w-4 h-4" />
              {t('nav.natijalar')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentAreaMeta = areasMeta[currentQ.area];
  const selectedOptionId = selectedAnswers[currentQ.id];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      <ExerciseInstructionBanner
        moduleNumber={`${t('nav.diagnostika')}: ${currentAreaMeta.title}`}
        moduleName={currentQ.title}
        instruction={currentQ.instruction}
        hint={currentQ.promptWord ? `«${currentQ.promptWord}»` : undefined}
        textToSpeak={`${currentAreaMeta.title}. ${currentQ.instruction}. ${currentQ.audioText}`}
        stepIndicator={`${currentIndex + 1} / ${questions.length}`}
        colorScheme="sky"
        intonation="diagnostic"
      />

      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
        <div 
          className="bg-sky-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full mb-3 inline-block">
            {currentQ.title}
          </span>
          
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 leading-snug">
              {currentQ.instruction}
            </h2>
            <AudioButton
              textToSpeak={`${currentQ.instruction}. ${currentQ.audioText}`}
              label={t('diagnostika.listenQuestion')}
              size="sm"
              variant="subtle"
              intonation="diagnostic"
              rate={0.86}
            />
          </div>

          {currentQ.promptWord && (
            <div className="mt-3 inline-block bg-slate-100 text-slate-900 font-display font-black text-2xl tracking-widest px-5 py-2 rounded-2xl border border-slate-300">
              {currentQ.promptWord}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 pt-2">
          {currentQ.options.map((opt) => {
            const isSelected = selectedOptionId === opt.id;

            return (
              <div
                key={opt.id}
                className={`w-full p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between ${
                  isSelected
                    ? 'border-sky-500 bg-sky-50/70 shadow-sm scale-101 ring-2 ring-sky-300/50'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  id={`diagnostic-opt-${opt.id}`}
                  onClick={() => handleSelectOption(opt.id, opt.text)}
                  className="flex-1 flex items-center gap-4 text-left cursor-pointer"
                >
                  {opt.emoji && (
                    <span className="text-3xl sm:text-4xl p-2 bg-slate-100 rounded-xl">
                      {opt.emoji}
                    </span>
                  )}
                  <span className="font-bold text-base sm:text-lg text-slate-800">
                    {opt.text}
                  </span>
                </button>

                <div className="flex items-center gap-3 shrink-0 ml-3">
                  <AudioButton
                    textToSpeak={opt.text}
                    size="sm"
                    variant="pill"
                    intonation="diagnostic"
                    rate={0.86}
                  />
                  <button
                    type="button"
                    onClick={() => handleSelectOption(opt.id, opt.text)}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors cursor-pointer ${
                      isSelected ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={handlePrev}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${
              currentIndex === 0
                ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-100'
                : 'text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 cursor-pointer'
            }`}
          >
            {t('common.back')}
          </button>

          <button
            type="button"
            disabled={!selectedOptionId}
            onClick={handleNext}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm shadow-sm transition-all cursor-pointer ${
              selectedOptionId
                ? 'bg-sky-500 hover:bg-sky-600 text-white active:scale-95'
                : 'opacity-50 cursor-not-allowed bg-slate-200 text-slate-400'
            }`}
          >
            <span>
              {currentIndex === questions.length - 1 ? t('diagnostika.finishTest') : t('common.next')}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
