import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Award,
  BookMarked,
  BookOpen,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Flame,
  Gamepad2,
  Heart,
  Lock,
  MessageSquare,
  Mic,
  Music,
  Sparkles,
  Star,
  Wind,
  X,
} from 'lucide-react-native';
import { AppLanguage, MobileTabKey, StudentAssignment, UserProgress } from '../types';
import { useResponsive } from '../hooks/useResponsive';
import { calculateAccuracyPercent } from '../services/storageService';
import { resolveMobileNextDailyExercise } from '../services/nextExercise';
import { useMobileLang } from '../i18n';
import { DashboardSkeleton } from '../components/ShimmerSkeleton';
import { DailyGoalRing } from '../components/DailyGoalRing';

const GOAL_COPY: Record<
  AppLanguage,
  {
    title: string;
    remaining: (n: number) => string;
    completed: string;
    stepLabel: (n: number) => string;
    ringActionPending: string;
    ringActionDone: string;
    ringA11yPending: (done: number, goal: number) => string;
    ringA11yDone: (done: number, goal: number) => string;
    modalBadge: string;
    modalTitle: string;
    modalBody: (goal: number) => string;
    modalStarsLabel: string;
    modalContinue: string;
    modalClose: string;
  }
> = {
  uz: {
    title: 'Kunlik 3 mashq maqsadi',
    remaining: (n) => `Yana ${n} ta mashq bajaring — oltin yulduz sizni kutmoqda!`,
    completed: 'Ajoyib! Bugungi barcha 3 ta mashq bajarildi!',
    stepLabel: (n) => `${n}-mashq`,
    ringActionPending: 'Boshlash',
    ringActionDone: 'Sovrin',
    ringA11yPending: (done, goal) => `Kunlik maqsad: ${done} dan ${goal}. Keyingi mashqni boshlash`,
    ringA11yDone: (done, goal) => `Kunlik maqsad bajarildi: ${done} dan ${goal}. Mukofotni ko‘rish`,
    modalBadge: 'KUNLIK MUKOFOT',
    modalTitle: 'Oltin yulduz qo‘lga kiritildi!',
    modalBody: (goal) =>
      `Barakalla! Bugungi ${goal} ta mashqning barchasini muvaffaqiyatli bajardingiz.`,
    modalStarsLabel: 'Jami yulduzlaringiz',
    modalContinue: 'Yana mashq qilish',
    modalClose: 'Yopish',
  },
  ru: {
    title: 'Дневная цель: 3 упражнения',
    remaining: (n) => `Осталось ${n} упр. — золотая звезда уже близко!`,
    completed: 'Отлично! Все 3 упражнения на сегодня выполнены!',
    stepLabel: (n) => `Упр. ${n}`,
    ringActionPending: 'Начать',
    ringActionDone: 'Награда',
    ringA11yPending: (done, goal) => `Дневная цель: ${done} из ${goal}. Начать следующее упражнение`,
    ringA11yDone: (done, goal) => `Дневная цель выполнена: ${done} из ${goal}. Открыть награду`,
    modalBadge: 'ДНЕВНАЯ НАГРАДА',
    modalTitle: 'Золотая звезда получена!',
    modalBody: (goal) =>
      `Молодец! Ты успешно выполнил все ${goal} ежедневных упражнения.`,
    modalStarsLabel: 'Всего звёзд',
    modalContinue: 'Продолжить занятия',
    modalClose: 'Закрыть',
  },
  en: {
    title: 'Daily 3-exercise goal',
    remaining: (n) => `${n} more to go — earn your golden star today!`,
    completed: 'Awesome! All 3 daily exercises completed!',
    stepLabel: (n) => `Ex ${n}`,
    ringActionPending: 'Start',
    ringActionDone: 'Reward',
    ringA11yPending: (done, goal) => `Daily goal: ${done} of ${goal}. Start next exercise`,
    ringA11yDone: (done, goal) => `Daily goal complete: ${done} of ${goal}. Open reward modal`,
    modalBadge: 'DAILY REWARD',
    modalTitle: 'Golden star unlocked!',
    modalBody: (goal) =>
      `Way to go! You completed all ${goal} of today's speech exercises.`,
    modalStarsLabel: 'Total stars',
    modalContinue: 'Keep practicing',
    modalClose: 'Close',
  },
  kaa: {
    title: 'Күнлик 3 шынығыў мақсети',
    remaining: (n) => `Және ${n} шынығыў қалды — алтын жулдыз сизди күтпекте!`,
    completed: 'Жуда жақсы! Бүгинги барлық 3 шынығыў орынланды!',
    stepLabel: (n) => `${n}-шын.`,
    ringActionPending: 'Баслаў',
    ringActionDone: 'Сыйлық',
    ringA11yPending: (done, goal) => `Күнлик мақсет: ${done} / ${goal}. Кейинги шынығыўды баслаў`,
    ringA11yDone: (done, goal) => `Күнлик мақсет орынланды: ${done} / ${goal}. Сыйлықты көриў`,
    modalBadge: 'КҮНЛИК СЫЙЛЫҚ',
    modalTitle: 'Алтын жулдыз қолыңызда!',
    modalBody: (goal) =>
      `Бәрекелла! Бүгинги ${goal} шынығыўдың барлығын табыслы орынладыңыз.`,
    modalStarsLabel: 'Жәми жулдызларыңыз',
    modalContinue: 'Және шынығыў',
    modalClose: 'Жабыў',
  },
};

interface HomeScreenProps {
  progress: UserProgress;
  assignments: StudentAssignment[];
  isGuest: boolean;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  onNavigate: (tab: MobileTabKey) => void;
  onRequireAuth: () => void;
  onToggleAssignment?: (assignmentId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  assignments,
  isGuest,
  loading = false,
  refreshing = false,
  onRefresh,
  onNavigate,
  onRequireAuth,
  onToggleAssignment,
}) => {
  const { isCompact, isTablet, horizontalPadding, contentMaxWidth } = useResponsive();
  const { lang, dict } = useMobileLang();
  const [showRewardModal, setShowRewardModal] = useState(false);

  const nextExercise = useMemo(
    () => resolveMobileNextDailyExercise(progress, assignments, lang),
    [progress, assignments, lang]
  );

  if (loading && !isGuest) {
    return (
      <View style={{ backgroundColor: '#FFFDF7' }} className="flex-1">
        <DashboardSkeleton />
      </View>
    );
  }

  const dailyGoal = Math.max(1, progress.dailyGoal || 3);
  const completedToday = Math.max(0, progress.todayExercisesDone || 0);
  const remainingToday = Math.max(0, dailyGoal - completedToday);
  const isGoalMet = completedToday >= dailyGoal;
  const goalCopy = GOAL_COPY[lang] || GOAL_COPY.uz;
  const accuracy = calculateAccuracyPercent(progress);
  const pendingAssignments = assignments.filter((a) => !a.completed);

  const handleStartAction = (targetTab: MobileTabKey) => {
    if (isGuest) {
      onRequireAuth();
      return;
    }
    onNavigate(targetTab);
  };

  const handleGoalRingPress = () => {
    if (isGuest) {
      onRequireAuth();
      return;
    }
    if (completedToday < dailyGoal) {
      onNavigate(nextExercise.tab);
      return;
    }
    setShowRewardModal(true);
  };

  const modules: {
    key: MobileTabKey;
    title: string;
    subtitle: string;
    accent: string;
    bg: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'talaffuz',
      title: dict.tabs.talaffuz,
      subtitle: '6 tovush · 8 bosqich · AI baho',
      accent: '#e11d48',
      bg: '#fff1f2',
      icon: <Mic size={22} color="#e11d48" />,
    },
    {
      key: 'exercises_hub',
      title: dict.modules.exercisesHub,
      subtitle: 'Tovush, Rasm, So‘z, Gap, Hikoya',
      accent: '#d97706',
      bg: '#fef3c7',
      icon: <Gamepad2 size={22} color="#d97706" />,
    },
    {
      key: 'artikulyatsiya',
      title: dict.modules.artikulyatsiya,
      subtitle: 'Til-lab mashqi va sharcha nafas',
      accent: '#0284c7',
      bg: '#e0f2fe',
      icon: <Wind size={22} color="#0284c7" />,
    },
    {
      key: 'tez_aytish',
      title: dict.modules.tezAytish,
      subtitle: '60–140 BPM ritmik metronom',
      accent: '#4f46e5',
      bg: '#eef2ff',
      icon: <Music size={22} color="#4f46e5" />,
    },
    {
      key: 'reja',
      title: dict.modules.reja,
      subtitle: 'Shaxsiy 14 kunlik mashq rejasi',
      accent: '#7c3aed',
      bg: '#f5f3ff',
      icon: <Calendar size={22} color="#7c3aed" />,
    },
    {
      key: 'dost',
      title: dict.modules.dost,
      subtitle: 'Virtual do‘st va yulduzlar do‘koni',
      accent: '#e11d48',
      bg: '#ffe4e6',
      icon: <Heart size={22} color="#e11d48" />,
    },
    {
      key: 'hikoyalar',
      title: dict.tabs.hikoyalar,
      subtitle: 'Tinglash · Savol · Qayta so‘zlash',
      accent: '#4f46e5',
      bg: '#eef2ff',
      icon: <BookOpen size={22} color="#4f46e5" />,
    },
    {
      key: 'diagnostika',
      title: dict.modules.diagnostika,
      subtitle: '4 bo‘lim · Tezkor tahlil',
      accent: '#0284c7',
      bg: '#f0f9ff',
      icon: <ClipboardCheck size={22} color="#0284c7" />,
    },
    {
      key: 'ai_helper',
      title: dict.modules.aiHelper,
      subtitle: 'AI chat va ovozdan matnga',
      accent: '#4338ca',
      bg: '#e0e7ff',
      icon: <Bot size={22} color="#4338ca" />,
    },
    {
      key: 'chat',
      title: dict.tabs.chat,
      subtitle: 'Logoped bilan jonli muloqot',
      accent: '#059669',
      bg: '#d1fae5',
      icon: <MessageSquare size={22} color="#059669" />,
    },
    {
      key: 'kutubxona',
      title: dict.modules.kutubxona,
      subtitle: 'Logopedik qo‘llanmalar',
      accent: '#b45309',
      bg: '#fef3c7',
      icon: <BookMarked size={22} color="#b45309" />,
    },
    {
      key: 'natijalar',
      title: dict.tabs.natijalar,
      subtitle: `${progress.unlockedBadges.length} nishon · ${accuracy}% aniqlik`,
      accent: '#7c3aed',
      bg: '#f5f3ff',
      icon: <Award size={22} color="#7c3aed" />,
    },
  ];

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
      refreshControl={
        onRefresh && !isGuest ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={{ width: '100%', maxWidth: contentMaxWidth }}>
        {/* Hero Banner */}
        <LinearGradient
          colors={['#f59e0b', '#ea580c']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: isCompact ? 16 : 20, marginBottom: 16 }}
        >
          <View className="flex-row flex-wrap items-center justify-between gap-2 mb-3">
            <View className="flex-1 min-w-[160px]">
              <Text className="text-amber-100 text-xs font-bold">
                {isGuest ? 'O‘quvchi paneli ko‘rinishi' : `${progress.grade} · Shaxsiy kabinet`}
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                className="text-white font-black text-xl mt-0.5"
              >
                Salom, {progress.studentName}!
              </Text>
            </View>

            <View className="flex-row items-center gap-2 shrink-0">
              <View className="bg-white/20 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1">
                <Star size={14} color="#fef08a" fill="#fef08a" />
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-white font-black text-xs"
                >
                  {progress.stars}
                </Text>
              </View>
              <View className="bg-white/20 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1">
                <Flame size={14} color="#fed7aa" fill="#fed7aa" />
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-white font-black text-xs"
                >
                  {progress.streakDays}
                </Text>
              </View>
            </View>
          </View>

          {/* Interactive 3-Segment Circular Daily Goal */}
          <View className="bg-black/15 rounded-2xl p-3.5 mb-3.5 flex-row items-center justify-between gap-3">
            <View className="flex-1 min-w-0">
              <Text className="text-white text-sm font-black">
                {goalCopy.title}
              </Text>
              <Text className="text-amber-100 text-xs font-semibold mt-1 leading-4">
                {isGoalMet ? goalCopy.completed : goalCopy.remaining(remainingToday)}
              </Text>

              {/* 3 Step Indicators */}
              <View className="flex-row flex-wrap items-center gap-1.5 mt-2.5">
                {Array.from({ length: Math.min(dailyGoal, 5) }).map((_, idx) => {
                  const done = idx < completedToday;
                  return (
                    <View
                      key={idx}
                      className={`px-2 py-1 rounded-lg flex-row items-center gap-1 ${
                        done ? 'bg-amber-200/30 border border-amber-200/50' : 'bg-white/10'
                      }`}
                    >
                      {done ? (
                        <Check size={11} color="#fef08a" strokeWidth={3} />
                      ) : (
                        <Text
                          style={{ fontVariant: ['tabular-nums'] }}
                          className="text-white/75 text-[10px] font-black"
                        >
                          {idx + 1}
                        </Text>
                      )}
                      <Text
                        className={`text-[10px] font-bold ${
                          done ? 'text-amber-100' : 'text-white/80'
                        }`}
                      >
                        {goalCopy.stepLabel(idx + 1)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            <View className="shrink-0">
              <DailyGoalRing
                completed={completedToday}
                goal={dailyGoal}
                size={isCompact ? 94 : 104}
                surface="gradient"
                actionHint={isGoalMet ? goalCopy.ringActionDone : nextExercise.shortLabel}
                accessibilityLabel={
                  isGoalMet
                    ? goalCopy.ringA11yDone(Math.min(completedToday, dailyGoal), dailyGoal)
                    : `${goalCopy.ringA11yPending(completedToday, dailyGoal)}: ${nextExercise.fullLabel}`
                }
                onPress={handleGoalRingPress}
              />
            </View>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={
              isGuest
                ? 'Boshlash (Ro‘yxatdan o‘tish)'
                : isGoalMet
                  ? goalCopy.modalContinue
                  : nextExercise.fullLabel
            }
            onPress={() => handleStartAction(nextExercise.tab)}
            className="min-h-[48px] bg-white rounded-2xl px-4 flex-row items-center justify-center gap-2 active:opacity-90"
          >
            {isGuest ? <Lock size={16} color="#ea580c" /> : <Mic size={16} color="#ea580c" />}
            <Text numberOfLines={1} className="text-orange-600 font-black text-sm">
              {isGuest ? 'Boshlash (Ro‘yxatdan o‘tish)' : nextExercise.fullLabel}
            </Text>
            <ChevronRight size={16} color="#ea580c" />
          </TouchableOpacity>
        </LinearGradient>

        {/* Guest Notice */}
        {isGuest && (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={onRequireAuth}
            className="bg-sky-50 border border-sky-200 rounded-2xl p-3.5 mb-4 flex-row items-center justify-between gap-3 active:bg-sky-100"
          >
            <View className="flex-1">
              <Text className="font-black text-sky-950 text-xs">
                Ota-ona sifatida ro‘yxatdan o‘ting
              </Text>
              <Text className="text-[11px] text-sky-800 font-semibold mt-0.5 leading-4">
                Istalgan mashqni boshlash va farzandingiz natijalarini saqlash uchun tizimga kiring.
              </Text>
            </View>
            <ChevronRight size={18} color="#0284c7" />
          </TouchableOpacity>
        )}

        {/* Section: Learning Modules */}
        <Text className="font-black text-slate-900 text-sm mb-2.5">
          Mashq bo‘limlari
        </Text>

        <View className="flex-row flex-wrap -mx-1.5 mb-4">
          {modules.map((mod) => (
            <View
              key={mod.key}
              style={{ width: isTablet ? '25%' : isCompact ? '100%' : '50%' }}
              className="px-1.5 mb-3"
            >
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={mod.title}
                onPress={() => handleStartAction(mod.key)}
                className="bg-white rounded-2xl border border-amber-200/80 p-3.5 min-h-[124px] justify-between active:bg-amber-50/40"
              >
                <View className="flex-row items-center justify-between">
                  <View
                    style={{ backgroundColor: mod.bg }}
                    className="w-11 h-11 rounded-xl items-center justify-center"
                  >
                    {mod.icon}
                  </View>
                  <ChevronRight size={16} color="#94a3b8" />
                </View>

                <View className="mt-3">
                  <Text
                    numberOfLines={1}
                    className="font-black text-slate-900 text-sm"
                  >
                    {mod.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    className="text-[11px] font-semibold text-slate-500 mt-0.5"
                  >
                    {mod.subtitle}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Teacher Assignments Section */}
        <View className="bg-white rounded-2xl border border-amber-200/80 p-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-black text-slate-900 text-sm">
              Logoped vazifalari
            </Text>
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-xs font-bold text-slate-500"
            >
              {pendingAssignments.length} ta kutilmoqda
            </Text>
          </View>

          {assignments.length === 0 ? (
            <Text className="text-xs font-semibold text-slate-500 py-3">
              {isGuest
                ? 'Ro‘yxatdan o‘tganingizdan so‘ng logoped biriktirgan uyga vazifalar shu yerda ko‘rinadi.'
                : 'Hozircha yangi uyga vazifa berilmagan. Mustaqil talaffuz mashqlarini davom ettiring.'}
            </Text>
          ) : (
            <View className="divide-y divide-slate-100">
              {assignments.map((asg) => (
                <TouchableOpacity
                  key={asg.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: asg.completed }}
                  onPress={() => {
                    if (isGuest) {
                      onRequireAuth();
                    } else {
                      onToggleAssignment?.(asg.id);
                    }
                  }}
                  className="py-3 min-h-[52px] flex-row items-center gap-3 active:opacity-75"
                >
                  {asg.completed ? (
                    <CheckCircle2 size={22} color="#059669" />
                  ) : (
                    <Circle size={22} color="#94a3b8" />
                  )}

                  <View className="flex-1 min-w-0">
                    <Text
                      numberOfLines={1}
                      className={`text-sm font-bold ${
                        asg.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {asg.title}
                    </Text>
                    <Text numberOfLines={1} className="text-xs text-slate-500 mt-0.5">
                      {asg.targetSound ? `«${asg.targetSound}» tovushi · ` : ''}
                      Muddat: {asg.dueDate}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* Celebratory Daily Star Reward Modal (opens when tapping 3/3 ring) */}
      <Modal
        visible={showRewardModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRewardModal(false)}
      >
        <Pressable
          onPress={() => setShowRewardModal(false)}
          className="flex-1 bg-slate-900/55 items-center justify-center px-5"
        >
          <Pressable
            onPress={() => {}}
            className="w-full max-w-[360px] bg-white rounded-3xl p-6 items-center border border-amber-200"
          >
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={goalCopy.modalClose}
              onPress={() => setShowRewardModal(false)}
              className="absolute right-4 top-4 w-9 h-9 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={18} color="#475569" />
            </TouchableOpacity>

            <View className="flex-row items-center gap-1.5 bg-amber-100 px-3 py-1 rounded-full mb-4">
              <Sparkles size={13} color="#b45309" />
              <Text className="text-[11px] font-black text-amber-800 tracking-wide">
                {goalCopy.modalBadge}
              </Text>
            </View>

            <DailyGoalRing
              completed={dailyGoal}
              goal={dailyGoal}
              size={126}
              surface="light"
            />

            <Text className="text-slate-900 font-black text-xl text-center mt-4">
              {goalCopy.modalTitle}
            </Text>
            <Text className="text-slate-600 font-semibold text-sm text-center mt-1.5 leading-5">
              {goalCopy.modalBody(dailyGoal)}
            </Text>

            <View className="w-full bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mt-4 flex-row items-center justify-between">
              <Text className="text-xs font-bold text-amber-900">
                {goalCopy.modalStarsLabel}
              </Text>
              <View className="flex-row items-center gap-1.5">
                <Star size={16} color="#f59e0b" fill="#f59e0b" />
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-base font-black text-amber-950"
                >
                  {progress.stars}
                </Text>
              </View>
            </View>

            <View className="w-full flex-row gap-2.5 mt-5">
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setShowRewardModal(false)}
                className="flex-1 min-h-[46px] rounded-2xl bg-slate-100 items-center justify-center px-3 active:bg-slate-200"
              >
                <Text className="text-slate-700 font-extrabold text-sm">
                  {goalCopy.modalClose}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setShowRewardModal(false);
                  onNavigate(nextExercise.tab);
                }}
                className="flex-1 min-h-[46px] rounded-2xl bg-orange-500 items-center justify-center px-3 active:bg-orange-600"
              >
                <Text className="text-white font-black text-sm">
                  {goalCopy.modalContinue}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
};
