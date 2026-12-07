import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import {
  ChevronRight,
  Clock,
  HelpCircle,
  Mic,
  Square,
  Volume2,
} from 'lucide-react-native';
import { mobileAudioService } from '../services/audioService';
import { StudentActivityType, UserProgress } from '../types';
import { deriveBadges } from '../services/storageService';
import { useResponsive } from '../hooks/useResponsive';

interface StoryItem {
  id: string;
  title: string;
  sound: string;
  grade: string;
  emoji: string;
  durationMinutes: number;
  text: string;
  targetWords: string[];
  question: {
    prompt: string;
    options: string[];
    correct: number;
    explanation: string;
  };
}

const STORIES: StoryItem[] = [
  {
    id: 's1',
    title: 'Rasmlar kuni',
    sound: 'R',
    grade: '2-sinf',
    emoji: '🎨',
    durationMinutes: 3,
    text: 'Bahor faslining quyoshli kuni edi. Rustam va Ra’no bog‘dagi katta daraxt soyasida o‘tirishardi. Rustam yangi mo‘yqalam va qizil bo‘yoqlarni oldi. U qog‘ozga baland tog‘lar, yashil daraxtlar va qizil lola rasmini chizdi. Ra’no esa moviy osmonda parvoz qilayotgan chaqqon qaldirg‘ochlarni tasvirladi.',
    targetWords: ['Rustam', 'Ra’no', 'daraxt', 'qizil', 'qaldirg‘och'],
    question: {
      prompt: 'Rustam qog‘ozga qanday rasmlar chizdi?',
      options: [
        'Faqat samolyot va kema',
        'Baland tog‘lar, daraxtlar va qizil lola',
        'Mashina va velosiped',
      ],
      correct: 1,
      explanation: 'Rustam baland tog‘lar, yashil daraxtlar va qizil lola rasmini chizdi.',
    },
  },
  {
    id: 's2',
    title: 'Shirin va Shohrux bog‘da',
    sound: 'SH',
    grade: '1-sinf',
    emoji: '🍑',
    durationMinutes: 2,
    text: 'Quyosh nur sochgan issiq yoz kuni edi. Shirin va uning akasi Shohrux bobosining shinam bog‘iga bordilar. Bog‘da shaftoli va shirin olchalar g‘arq pishgan edi. Shohrux baland shoxdagi eng shirin shaftolini uzib, Shiringa berdi. Shu payt shabada esib, yashil barglar ohista shitirladi: «Sh-sh-sh...».',
    targetWords: ['Shirin', 'Shohrux', 'shinam', 'shaftoli', 'shabada'],
    question: {
      prompt: 'Shabada esganda yashil barglar qanday ovoz chiqardi?',
      options: ['Qars-qurs', '«Sh-sh-sh...» deb shitirladi', 'Jaranglab sado berdi'],
      correct: 1,
      explanation: 'Barglar mayin «Sh-sh-sh...» deb shitirladi.',
    },
  },
  {
    id: 's3',
    title: 'Lola va Oq Laylak',
    sound: 'L',
    grade: '2-sinf',
    emoji: '🌷',
    durationMinutes: 3,
    text: 'Lola bahorda hovlisiga lola va binafshalar ekdi. U har kuni ertalab gullarga toza suv quyardi. Kunlardan bir kuni uzoq ellardan oq laylak uchib keldi. Laylak baland daraxt ustiga o‘ziga uya qurgandi. Lola laylakka qarab quvonch bilan qo‘l siltadi.',
    targetWords: ['Lola', 'laylak', 'binafsha', 'ellardan', 'siltadi'],
    question: {
      prompt: 'Lola hovlisiga qanday gullarni ekdi?',
      options: ['Atirgul va lola', 'Lola va binafshalar', 'Kaktus va moychechak'],
      correct: 1,
      explanation: 'Lola bahorda lola va binafshalar ekdi.',
    },
  },
];

interface HikoyalarScreenProps {
  progress?: UserProgress;
  readOnlyMode?: boolean;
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
      targetSound?: string;
    },
    updatedProgress?: UserProgress
  ) => void;
}

export const HikoyalarScreen: React.FC<HikoyalarScreenProps> = ({
  progress,
  readOnlyMode = false,
  onUpdateProgress,
  onRecordActivity,
}) => {
  const { isTablet, horizontalPadding, contentMaxWidth } = useResponsive();

  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isRecordingStory, setIsRecordingStory] = useState(false);
  const [retellCompleted, setRetellCompleted] = useState(false);

  const story = STORIES[selectedStoryIndex];

  const switchStory = (idx: number) => {
    mobileAudioService.stopSpeech();
    setIsPlayingAudio(false);
    setSelectedStoryIndex(idx);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    setRetellCompleted(false);
  };

  const handleTogglePlayAudio = () => {
    if (isPlayingAudio) {
      mobileAudioService.stopSpeech();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      mobileAudioService.speak(story.text, () => setIsPlayingAudio(false));
    }
  };

  const handleSelectOption = (idx: number) => {
    if (isAnswerChecked) return;
    setSelectedAnswer(idx);
    setIsAnswerChecked(true);
    const isCorrect = idx === story.question.correct;

    if (isCorrect) {
      mobileAudioService.speak('Barakalla! To‘g‘ri javob!');
    } else {
      mobileAudioService.speak('Yana bir bor eshitib ko‘ring, to‘g‘ri javob belgilandi.');
    }

    if (!readOnlyMode && progress && onUpdateProgress) {
      const starsEarned = isCorrect ? 2 : 1;
      const updated: UserProgress = {
        ...progress,
        stars: progress.stars + starsEarned,
        dailyStarsCount: progress.dailyStarsCount + starsEarned,
        todayExercisesDone: progress.todayExercisesDone + 1,
        totalExercisesDone: progress.totalExercisesDone + 1,
        correctAnswersCount: progress.correctAnswersCount + (isCorrect ? 1 : 0),
        lastActiveDate: new Date().toISOString().slice(0, 10),
      };
      updated.unlockedBadges = deriveBadges(updated);
      onUpdateProgress(updated);
      onRecordActivity?.(
        {
          type: 'story',
          moduleKey: 'hikoyalar',
          title: `Hikoya testi: «${story.title}»`,
          detail: isCorrect
            ? 'Tushunish savoliga to‘g‘ri javob berildi.'
            : 'Hikoya savoli yakunlandi va izoh o‘rganildi.',
          isSuccess: isCorrect,
          score: isCorrect ? 100 : 50,
          starsEarned,
          targetSound: story.sound,
        },
        updated
      );
    }
  };

  const handleToggleRecord = async () => {
    if (isRecordingStory) {
      await mobileAudioService.stopRecording();
      setIsRecordingStory(false);
      setRetellCompleted(true);
      mobileAudioService.speak('Ajoyib hikoya qilib berdingiz!');

      if (!readOnlyMode && progress && onUpdateProgress) {
        const starsEarned = 3;
        const updated: UserProgress = {
          ...progress,
          stars: progress.stars + starsEarned,
          dailyStarsCount: progress.dailyStarsCount + starsEarned,
          todayExercisesDone: progress.todayExercisesDone + 1,
          totalExercisesDone: progress.totalExercisesDone + 1,
          correctAnswersCount: progress.correctAnswersCount + 1,
          lastActiveDate: new Date().toISOString().slice(0, 10),
        };
        updated.unlockedBadges = deriveBadges(updated);
        onUpdateProgress(updated);
        onRecordActivity?.(
          {
            type: 'story',
            moduleKey: 'hikoyalar',
            title: `Hikoyani qayta so‘zlash: «${story.title}»`,
            detail: `«${story.sound}» tovushli hikoya ovozli qayta so‘zlab berildi.`,
            isSuccess: true,
            score: 95,
            starsEarned,
            targetSound: story.sound,
          },
          updated
        );
      }
    } else {
      const started = await mobileAudioService.startRecording();
      if (started) {
        setIsRecordingStory(true);
      }
    }
  };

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
      <View style={{ width: '100%', maxWidth: contentMaxWidth }}>
        {/* Story Selector */}
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-xs font-black text-slate-700 uppercase tracking-wider">
            Hikoyalar kutubxonasi
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => switchStory((selectedStoryIndex + 1) % STORIES.length)}
            className="min-h-[36px] px-2.5 flex-row items-center gap-1"
          >
            <Text className="text-xs font-extrabold text-indigo-600">Keyingisi</Text>
            <ChevronRight size={14} color="#4f46e5" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 14 }}
        >
          {STORIES.map((s, idx) => {
            const isSelected = selectedStoryIndex === idx;
            return (
              <TouchableOpacity
                key={s.id}
                accessibilityRole="button"
                onPress={() => switchStory(idx)}
                className={`px-3.5 py-2.5 rounded-2xl min-h-[54px] flex-row items-center gap-2.5 border ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-700'
                    : 'bg-white border-amber-200/80'
                }`}
              >
                <Text className="text-2xl">{s.emoji}</Text>
                <View>
                  <Text
                    numberOfLines={1}
                    className={`font-black text-xs ${
                      isSelected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {s.title}
                  </Text>
                  <Text
                    className={`text-[10px] font-semibold ${
                      isSelected ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    {s.grade} · «{s.sound}» tovushi
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Responsive Body */}
        <View className={isTablet ? 'flex-row gap-4 items-start' : ''}>
          {/* Story Text Card */}
          <View
            className={`bg-white rounded-3xl p-5 border border-amber-200/80 mb-4 ${
              isTablet ? 'flex-1' : 'w-full'
            }`}
          >
            <View className="flex-row items-center justify-between gap-3 mb-3">
              <View className="flex-row items-center gap-2.5 flex-1 min-w-0">
                <View className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 items-center justify-center shrink-0">
                  <Text className="text-2xl">{story.emoji}</Text>
                </View>
                <View className="flex-1 min-w-0">
                  <Text numberOfLines={1} className="font-black text-slate-900 text-base">
                    {story.title}
                  </Text>
                  <View className="flex-row items-center gap-1 mt-0.5">
                    <Clock size={12} color="#64748b" />
                    <Text className="text-xs text-slate-500 font-semibold">
                      {story.durationMinutes} daqiqa · «{story.sound}» tovushi
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={isPlayingAudio ? 'Audioni to‘xtatish' : 'Audioni eshitish'}
                onPress={handleTogglePlayAudio}
                className={`w-12 h-12 min-h-[44px] min-w-[44px] rounded-2xl items-center justify-center shrink-0 ${
                  isPlayingAudio ? 'bg-rose-500' : 'bg-indigo-600'
                }`}
              >
                {isPlayingAudio ? (
                  <Square size={18} color="#ffffff" />
                ) : (
                  <Volume2 size={20} color="#ffffff" />
                )}
              </TouchableOpacity>
            </View>

            <Text className="text-slate-700 text-sm leading-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {story.text}
            </Text>

            <Text className="text-[11px] font-bold text-slate-500 mt-3">
              Tayanch so‘zlar:{' '}
              <Text className="text-indigo-700 font-extrabold">
                {story.targetWords.join(' · ')}
              </Text>
            </Text>
          </View>

          {/* Quiz & Retell Column */}
          <View className={isTablet ? 'flex-1' : 'w-full'}>
            <View className="bg-white rounded-3xl p-5 border border-amber-200/80 mb-4">
              <View className="flex-row items-center gap-2 mb-2">
                <HelpCircle size={16} color="#4f46e5" />
                <Text className="font-black text-slate-800 text-xs uppercase tracking-wider">
                  Tushunish sinovi
                </Text>
              </View>

              <Text className="text-slate-900 font-black text-base mb-3">
                {story.question.prompt}
              </Text>

              <View className="gap-2">
                {story.question.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswer === optIdx;
                  const isCorrect = optIdx === story.question.correct;
                  let boxClass = 'bg-slate-50 border-slate-200';
                  let txtClass = 'text-slate-700 font-bold';

                  if (isAnswerChecked) {
                    if (isCorrect) {
                      boxClass = 'bg-emerald-50 border-emerald-500';
                      txtClass = 'text-emerald-900 font-black';
                    } else if (isSelected) {
                      boxClass = 'bg-rose-50 border-rose-400';
                      txtClass = 'text-rose-900 font-bold';
                    }
                  }

                  return (
                    <TouchableOpacity
                      key={optIdx}
                      accessibilityRole="button"
                      onPress={() => handleSelectOption(optIdx)}
                      className={`p-3.5 rounded-2xl border min-h-[48px] justify-center ${boxClass}`}
                    >
                      <Text className={`text-sm ${txtClass}`}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {isAnswerChecked && (
                <Text className="mt-3 text-xs font-semibold text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl p-3 leading-5">
                  {story.question.explanation}
                </Text>
              )}
            </View>

            <View className="bg-white rounded-3xl p-5 border border-amber-200/80 mb-4">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="font-black text-slate-900 text-sm">
                  Hikoyani qayta so‘zlab bering
                </Text>
                <Text className="text-xs font-extrabold text-amber-600">+3 yulduz</Text>
              </View>
              <Text className="text-xs text-slate-500 mb-3 leading-5">
                Hikoyani eslab qolganingizcha mikrofon orqali o‘z so‘zlaringiz bilan aytib bering.
              </Text>

              <TouchableOpacity
                accessibilityRole="button"
                onPress={handleToggleRecord}
                className={`w-full min-h-[50px] rounded-2xl flex-row items-center justify-center gap-2 ${
                  isRecordingStory ? 'bg-slate-900' : 'bg-indigo-600'
                }`}
              >
                {isRecordingStory ? (
                  <Square size={18} color="#f43f5e" />
                ) : (
                  <Mic size={18} color="#ffffff" />
                )}
                <Text className="text-white font-black text-sm">
                  {isRecordingStory ? 'Yozishni to‘xtatish' : 'O‘z ovozimda aytib beraman'}
                </Text>
              </TouchableOpacity>

              {retellCompleted && (
                <Text className="text-xs font-bold text-emerald-700 mt-2.5 text-center">
                  Barakalla! Qayta so‘zlash natijangiz saqlandi.
                </Text>
              )}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};
