import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { ChevronRight, RotateCcw, Volume2 } from 'lucide-react-native';
import { mobileAudioService } from '../services/audioService';
import { DiagnosticResult, StudentActivityType, UserProgress } from '../types';
import { deriveBadges } from '../services/storageService';
import { useResponsive } from '../hooks/useResponsive';

interface DiagnosticOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface DiagnosticQuestion {
  id: number;
  category: string;
  sound?: string;
  question: string;
  options: DiagnosticOption[];
}

const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 1,
    category: 'Fonematik eshitish',
    sound: 'R',
    question: 'Qaysi so‘zda «R» tovushi bor?',
    options: [
      { id: 'a', text: 'Olma 🍎', isCorrect: false },
      { id: 'b', text: 'Raketa 🚀', isCorrect: true },
      { id: 'c', text: 'Kitob 📖', isCorrect: false },
    ],
  },
  {
    id: 2,
    category: 'Tovush artikulyatsiyasi',
    sound: 'SH',
    question: '«Shamol» so‘zi qaysi tovushdan boshlanadi?',
    options: [
      { id: 'a', text: 'S tovushidan', isCorrect: false },
      { id: 'b', text: 'SH tovushidan', isCorrect: true },
      { id: 'c', text: 'CH tovushidan', isCorrect: false },
    ],
  },
  {
    id: 3,
    category: 'Lug‘at boyligi',
    sound: 'L',
    question: 'Daraxtda nimalar o‘sadi?',
    options: [
      { id: 'a', text: 'Mevalar va yaproqlar 🍃', isCorrect: true },
      { id: 'b', text: 'Samolyotlar ✈️', isCorrect: false },
      { id: 'c', text: 'Velosipedlar 🚲', isCorrect: false },
    ],
  },
  {
    id: 4,
    category: 'Gap tuzish qobiliyati',
    sound: 'S',
    question: 'Qaysi gap mantiqan to‘g‘ri tuzilgan?',
    options: [
      { id: 'a', text: 'Quyosh kechasi nur sochar', isCorrect: false },
      { id: 'b', text: 'Bolalar bog‘da quvnoq o‘ynashdi', isCorrect: true },
      { id: 'c', text: 'Baliq osmonda uchib ketdi', isCorrect: false },
    ],
  },
];

interface DiagnostikaScreenProps {
  progress?: UserProgress;
  onUpdateProgress?: (next: UserProgress) => void;
  onRecordActivity?: (
    payload: {
      type: StudentActivityType;
      moduleKey?: string;
      title: string;
      detail?: string;
      isSuccess?: boolean;
      score?: number;
      starsEarned?: number;
    },
    updatedProgress?: UserProgress
  ) => void;
  onGoResults?: () => void;
}

export const DiagnostikaScreen: React.FC<DiagnostikaScreenProps> = ({
  progress,
  onUpdateProgress,
  onRecordActivity,
  onGoResults,
}) => {
  const { horizontalPadding, contentMaxWidth } = useResponsive();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const currentQ = DIAGNOSTIC_QUESTIONS[currentIndex];
  const isCurrentAnswered = Boolean(selectedAnswers[currentQ.id]);

  const handleSelect = (optionId: string, text: string) => {
    mobileAudioService.speak(text);
    setSelectedAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
  };

  const handleNext = () => {
    if (currentIndex < DIAGNOSTIC_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    let correct = 0;
    const missedSounds: string[] = [];
    DIAGNOSTIC_QUESTIONS.forEach((q) => {
      const selectedId = selectedAnswers[q.id];
      const correctOpt = q.options.find((o) => o.isCorrect);
      if (selectedId && correctOpt && selectedId === correctOpt.id) {
        correct += 1;
      } else if (q.sound) {
        missedSounds.push(q.sound);
      }
    });

    const score = Math.round((correct / DIAGNOSTIC_QUESTIONS.length) * 100);
    setCorrectCount(correct);
    setFinalScore(score);
    setIsCompleted(true);
    mobileAudioService.speak(
      `Diagnostika yakunlandi! Natijangiz ${score} foiz.`
    );

    if (progress && onUpdateProgress) {
      const starsEarned = score >= 75 ? 5 : 3;
      const diagRecord: DiagnosticResult = {
        id: `diag-${Date.now()}`,
        date: new Date().toISOString(),
        overallScore: score,
        correctCount: correct,
        totalQuestions: DIAGNOSTIC_QUESTIONS.length,
        recommendedSounds: missedSounds,
        notes:
          score >= 75
            ? 'Nutqiy ko‘rsatkichlar yaxshi rivojlanmoqda.'
            : 'Fonematik mashqlarni muntazam bajarish tavsiya etiladi.',
      };

      const updated: UserProgress = {
        ...progress,
        stars: progress.stars + starsEarned,
        dailyStarsCount: progress.dailyStarsCount + starsEarned,
        todayExercisesDone: progress.todayExercisesDone + 1,
        totalExercisesDone: progress.totalExercisesDone + DIAGNOSTIC_QUESTIONS.length,
        correctAnswersCount: progress.correctAnswersCount + correct,
        diagnosticResults: [diagRecord, ...(progress.diagnosticResults || [])].slice(0, 15),
        lastActiveDate: new Date().toISOString().slice(0, 10),
      };
      updated.unlockedBadges = deriveBadges(updated);
      onUpdateProgress(updated);
      onRecordActivity?.(
        {
          type: 'diagnostic',
          moduleKey: 'diagnostika',
          title: `Nutqiy diagnostika yakunlandi (${score}%)`,
          detail: `${correct} / ${DIAGNOSTIC_QUESTIONS.length} savol to‘g‘ri topildi.${
            missedSounds.length > 0 ? ` Tavsiya: ${missedSounds.join(', ')} tovushlari.` : ''
          }`,
          isSuccess: score >= 75,
          score,
          starsEarned,
        },
        updated
      );
    }
  };

  if (isCompleted) {
    return (
      <ScrollView
        style={{ backgroundColor: '#FFFDF7' }}
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingVertical: 24,
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <View
          style={{ width: '100%', maxWidth: 420 }}
          className="bg-white p-6 rounded-3xl border border-amber-200/80 items-center"
        >
          <View className="w-16 h-16 rounded-2xl bg-amber-100 items-center justify-center mb-3">
            <Text className="text-4xl">🏆</Text>
          </View>
          <Text className="font-black text-xl text-slate-900 text-center">
            Diagnostika yakunlandi
          </Text>
          <Text className="text-xs text-slate-500 text-center mt-1">
            Natija ota-ona va logoped paneliga real vaqtda yuborildi.
          </Text>

          <View className="bg-sky-50 border border-sky-200 p-4 rounded-2xl w-full my-4 items-center">
            <Text className="text-[11px] font-bold text-sky-800 uppercase">
              Umumiy aniqlik
            </Text>
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-4xl font-black text-sky-600 mt-1"
            >
              {finalScore}%
            </Text>
            <Text className="text-xs font-bold text-sky-900 mt-1">
              {correctCount} / {DIAGNOSTIC_QUESTIONS.length} to‘g‘ri javob
            </Text>
          </View>

          <View className="w-full gap-2.5">
            {onGoResults && (
              <TouchableOpacity
                accessibilityRole="button"
                onPress={onGoResults}
                className="w-full min-h-[48px] bg-sky-600 rounded-2xl items-center justify-center"
              >
                <Text className="text-white font-black text-sm">Natijalarni ko‘rish</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                setIsCompleted(false);
                setCurrentIndex(0);
                setSelectedAnswers({});
              }}
              className="w-full min-h-[48px] bg-slate-100 border border-slate-200 rounded-2xl items-center justify-center flex-row gap-2"
            >
              <RotateCcw size={15} color="#334155" />
              <Text className="text-slate-700 font-bold text-xs">Qaytadan topshirish</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: '#FFFDF7' }}
      className="flex-1"
      contentContainerStyle={{
        paddingHorizontal: horizontalPadding,
        paddingTop: 14,
        paddingBottom: 28,
        alignItems: 'center',
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ width: '100%', maxWidth: Math.min(contentMaxWidth, 640) }}>
        {/* Progress Indicator */}
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-xs font-black text-slate-700 uppercase">
            {currentQ.category}
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="text-xs font-extrabold text-sky-600"
          >
            {currentIndex + 1} / {DIAGNOSTIC_QUESTIONS.length}
          </Text>
        </View>

        <View className="w-full bg-slate-200 h-2 rounded-full mb-4 overflow-hidden">
          <View
            className="bg-sky-600 h-full rounded-full"
            style={{
              width: `${((currentIndex + 1) / DIAGNOSTIC_QUESTIONS.length) * 100}%`,
            }}
          />
        </View>

        <View className="bg-white rounded-3xl p-5 border border-amber-200/80">
          <View className="flex-row items-center justify-between gap-3 mb-4">
            <Text className="font-black text-lg text-slate-900 flex-1 leading-7">
              {currentQ.question}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Savolni ovozda eshitish"
              onPress={() => mobileAudioService.speak(currentQ.question)}
              className="w-11 h-11 min-h-[44px] min-w-[44px] bg-sky-50 border border-sky-200 rounded-xl items-center justify-center shrink-0"
            >
              <Volume2 size={18} color="#0284c7" />
            </TouchableOpacity>
          </View>

          <View className="gap-2.5">
            {currentQ.options.map((opt) => {
              const isSelected = selectedAnswers[currentQ.id] === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => handleSelect(opt.id, opt.text)}
                  className={`p-4 rounded-2xl border min-h-[52px] flex-row items-center justify-between ${
                    isSelected
                      ? 'bg-sky-50 border-sky-500'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-sm flex-1 mr-2 ${
                      isSelected ? 'text-sky-950 font-black' : 'text-slate-700 font-bold'
                    }`}
                  >
                    {opt.text}
                  </Text>
                  <View
                    className={`w-5 h-5 rounded-full border items-center justify-center ${
                      isSelected ? 'bg-sky-600 border-sky-600' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <View className="w-2 h-2 rounded-full bg-white" />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            disabled={!isCurrentAnswered}
            onPress={handleNext}
            className={`w-full min-h-[50px] mt-5 rounded-2xl flex-row items-center justify-center gap-2 ${
              isCurrentAnswered ? 'bg-sky-600' : 'bg-slate-200'
            }`}
          >
            <Text
              className={`font-black text-sm ${
                isCurrentAnswered ? 'text-white' : 'text-slate-400'
              }`}
            >
              {currentIndex < DIAGNOSTIC_QUESTIONS.length - 1
                ? 'Keyingi savol'
                : 'Natijani saqlash'}
            </Text>
            <ChevronRight size={16} color={isCurrentAnswered ? '#ffffff' : '#94a3b8'} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};
