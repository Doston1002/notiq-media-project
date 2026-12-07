import React, { useState } from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { LogIn, LogOut, MessageCircle, Sparkles, X } from 'lucide-react-native';
import { AppLanguage, AuthUser, RealtimeConnectionState } from '../types';
import { LANGUAGE_OPTIONS, useMobileLang } from '../i18n';
import { getMobileStreakFlameVisual } from '../services/streakService';

interface AppTopBarProps {
  user: AuthUser | null;
  stars?: number;
  streakDays?: number;
  todayExercisesDone?: number;
  dailyGoal?: number;
  realtimeState: RealtimeConnectionState;
  onOpenAuth?: () => void;
  onOpenResults?: () => void;
  onOpenProfile?: () => void;
  onLogout?: () => void;
}

const MOBILE_STREAK_COPY: Record<
  AppLanguage,
  {
    title: string;
    daysUnit: (n: number) => string;
    goalDoneToday: string;
    goalPendingToday: (left: number) => string;
    nextFlame: (target: number) => string;
    maxFlame: string;
    openResults: string;
    close: string;
    todayLabel: string;
  }
> = {
  uz: {
    title: 'Kunlik seriya',
    daysUnit: (n) => `${n} kun ketma-ket`,
    goalDoneToday: 'Bugungi kunlik maqsad bajarildi — olov yonmoqda!',
    goalPendingToday: (left) => `Seriyani uzaytirish uchun bugun yana ${left} ta mashq bajaring.`,
    nextFlame: (target) => `Keyingi olov darajasi: ${target} kun`,
    maxFlame: 'Eng yuqori chempion oloviga yetdingiz!',
    openResults: 'Natijalarni ko‘rish',
    close: 'Yopish',
    todayLabel: 'Bugungi maqsad',
  },
  ru: {
    title: 'Ежедневная серия',
    daysUnit: (n) => `${n} дн. подряд`,
    goalDoneToday: 'Дневная цель выполнена — огонёк горит!',
    goalPendingToday: (left) => `Выполните ещё ${left} упр. сегодня, чтобы продлить серию.`,
    nextFlame: (target) => `Следующий рост огонька: ${target} дн.`,
    maxFlame: 'Достигнут максимальный огонёк чемпиона!',
    openResults: 'Открыть результаты',
    close: 'Закрыть',
    todayLabel: 'Цель на сегодня',
  },
  en: {
    title: 'Daily Streak',
    daysUnit: (n) => (n === 1 ? '1 day in a row' : `${n} days in a row`),
    goalDoneToday: "Today's daily goal is met — your streak is locked in!",
    goalPendingToday: (left) => `Complete ${left} more today to keep your flame growing.`,
    nextFlame: (target) => `Next flame boost: ${target} days`,
    maxFlame: 'Maximum champion flame unlocked!',
    openResults: 'View Results',
    close: 'Close',
    todayLabel: "Today's goal",
  },
  kaa: {
    title: 'Күнлик серия',
    daysUnit: (n) => `${n} күн избе-из`,
    goalDoneToday: 'Бүгинги күнлик мақсет орынланды — жалын жанбақта!',
    goalPendingToday: (left) => `Серияны даўам етиў ушын бүгин және ${left} шынығыў орынлаң.`,
    nextFlame: (target) => `Кейинги жалын дәрежеси: ${target} күн`,
    maxFlame: 'Ең жоқары чемпион жалынына жеттиңиз!',
    openResults: 'Нәтийжелерди көриў',
    close: 'Жабыў',
    todayLabel: 'Бүгинги мақсет',
  },
};

export const AppTopBar: React.FC<AppTopBarProps> = ({
  user,
  stars,
  streakDays,
  todayExercisesDone = 0,
  dailyGoal = 3,
  realtimeState,
  onOpenAuth,
  onOpenResults,
  onOpenProfile,
  onLogout,
}) => {
  const insets = useSafeAreaInsets();
  const { lang, setLang, dict } = useMobileLang();
  const [streakPopoverOpen, setStreakPopoverOpen] = useState(false);

  const cycleLanguage = () => {
    const idx = LANGUAGE_OPTIONS.findIndex((o) => o.code === lang);
    const next = LANGUAGE_OPTIONS[(idx + 1) % LANGUAGE_OPTIONS.length];
    setLang(next.code);
  };

  const currentLangOption =
    LANGUAGE_OPTIONS.find((o) => o.code === lang) || LANGUAGE_OPTIONS[0];

  const liveLabel =
    realtimeState === 'connected'
      ? dict.online
      : realtimeState === 'connecting' || realtimeState === 'reconnecting'
        ? dict.reconnecting
        : dict.offline;

  const liveColor =
    realtimeState === 'connected'
      ? 'text-emerald-700'
      : realtimeState === 'connecting' || realtimeState === 'reconnecting'
        ? 'text-amber-700'
        : 'text-slate-400';

  const showStreakCounter =
    typeof streakDays === 'number' && (!user || user.role === 'student');
  const safeStreak = Math.max(0, Math.round(streakDays || 0));
  const flame = getMobileStreakFlameVisual(safeStreak);
  const safeGoal = Math.max(1, dailyGoal || 3);
  const safeToday = Math.max(0, todayExercisesDone || 0);
  const remaining = Math.max(0, safeGoal - safeToday);
  const isGoalMetToday = safeToday >= safeGoal;
  const streakCopy = MOBILE_STREAK_COPY[lang] || MOBILE_STREAK_COPY.uz;

  return (
    <View
      style={{ paddingTop: Math.max(insets.top, 8) }}
      className="bg-white border-b border-amber-100 px-3.5 pb-2.5"
    >
      <View className="flex-row items-center justify-between gap-2 min-h-[42px]">
        {/* Brand */}
        <View className="flex-row items-center gap-2 shrink">
          <LinearGradient
            colors={['#f59e0b', '#ea580c', '#e11d48']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MessageCircle size={18} color="#ffffff" strokeWidth={2.5} />
          </LinearGradient>
          <View className="shrink">
            <Text numberOfLines={1} className="text-base font-extrabold text-slate-900">
              Notiq<Text className="text-orange-600">-Kids</Text>
            </Text>
            {user ? (
              <Text numberOfLines={1} className="text-[10px] font-semibold text-slate-500">
                {dict.roles[user.role]} ·{' '}
                <Text className={liveColor}>{liveLabel}</Text>
              </Text>
            ) : (
              <Text numberOfLines={1} className="text-[10px] font-semibold text-slate-500">
                {dict.guestStudent}
              </Text>
            )}
          </View>
        </View>

        {/* Compact Actions */}
        <View className="flex-row items-center gap-1.5">
          {/* Daily Streak Counter with Progressively Growing Fire Emoji */}
          {showStreakCounter && (
            <Pressable
              onPress={() => setStreakPopoverOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`${streakCopy.title}: ${streakCopy.daysUnit(safeStreak)}`}
              className={`flex-row items-center gap-1 px-2 h-9 rounded-xl border ${
                safeStreak > 0
                  ? 'bg-orange-50 border-orange-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <Text
                style={{
                  fontSize: flame.fontSize,
                  lineHeight: flame.fontSize + 4,
                  opacity: flame.muted ? 0.5 : 1,
                }}
              >
                🔥
              </Text>
              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className={`text-xs font-extrabold ${
                  safeStreak > 0 ? 'text-orange-950' : 'text-slate-600'
                }`}
              >
                {safeStreak}
              </Text>
            </Pressable>
          )}

          {typeof stars === 'number' && user?.role === 'student' && (
            <View className="flex-row items-center gap-1 px-2.5 h-9 rounded-xl bg-amber-50 border border-amber-200">
              <Sparkles size={13} color="#d97706" />
              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className="text-xs font-extrabold text-amber-900"
              >
                {stars}
              </Text>
            </View>
          )}

          {/* 4-Language Switcher */}
          <Pressable
            onPress={cycleLanguage}
            accessibilityLabel="Tilni almashtirish"
            className="h-9 px-2.5 rounded-xl bg-slate-100 border border-slate-200 items-center justify-center min-w-[40px]"
          >
            <Text className="text-xs font-extrabold text-slate-800">{currentLangOption.short}</Text>
          </Pressable>

          {user ? (
            <>
              <Pressable
                onPress={onOpenProfile}
                accessibilityRole="button"
                accessibilityLabel={`${user.name} — ${dict.roles[user.role]}`}
                className="w-9 h-9 rounded-full bg-sky-100 border border-sky-300 items-center justify-center"
              >
                <Text className="text-base">{user.avatar || '👦'}</Text>
              </Pressable>
              <Pressable
                onPress={onLogout}
                accessibilityLabel={dict.logout}
                className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 items-center justify-center"
              >
                <LogOut size={16} color="#be123c" />
              </Pressable>
            </>
          ) : (
            <Pressable
              onPress={onOpenAuth}
              className="flex-row items-center gap-1.5 h-9 px-3 rounded-xl bg-indigo-600"
            >
              <LogIn size={14} color="#ffffff" />
              <Text className="text-xs font-bold text-white">{dict.login}</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Streak Details Popover Modal */}
      <Modal
        visible={streakPopoverOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStreakPopoverOpen(false)}
      >
        <Pressable
          onPress={() => setStreakPopoverOpen(false)}
          className="flex-1 bg-slate-900/45 items-center justify-center px-5"
        >
          <Pressable
            onPress={() => {}}
            className="w-full max-w-[330px] bg-white rounded-3xl p-5 border border-orange-200"
          >
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={streakCopy.close}
              onPress={() => setStreakPopoverOpen(false)}
              className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color="#475569" />
            </TouchableOpacity>

            <View className="flex-row items-center gap-3 pb-3.5 border-b border-slate-100">
              <View className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 items-center justify-center">
                <Text
                  style={{
                    fontSize: flame.fontSize + 9,
                    lineHeight: flame.fontSize + 14,
                    opacity: flame.muted ? 0.5 : 1,
                  }}
                >
                  🔥
                </Text>
              </View>
              <View className="flex-1 pr-6">
                <Text className="text-xs font-bold text-slate-500">{streakCopy.title}</Text>
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-lg font-black text-slate-900"
                >
                  {streakCopy.daysUnit(safeStreak)}
                </Text>
              </View>
            </View>

            <View className="py-3.5">
              <Text className="text-xs font-semibold text-slate-700 leading-5">
                {isGoalMetToday
                  ? streakCopy.goalDoneToday
                  : streakCopy.goalPendingToday(remaining)}
              </Text>

              <View className="flex-row items-center justify-between bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2.5 mt-3">
                <Text className="text-xs font-bold text-amber-900">
                  {streakCopy.todayLabel}
                </Text>
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-xs font-black text-orange-700"
                >
                  {Math.min(safeToday, safeGoal)} / {safeGoal}
                </Text>
              </View>

              <Text className="text-[11px] font-bold text-slate-500 mt-2.5">
                {flame.nextMilestone
                  ? streakCopy.nextFlame(flame.nextMilestone)
                  : streakCopy.maxFlame}
              </Text>
            </View>

            <View className="flex-row gap-2.5">
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setStreakPopoverOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-slate-100 items-center justify-center px-3"
              >
                <Text className="text-slate-700 font-extrabold text-xs">
                  {streakCopy.close}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setStreakPopoverOpen(false);
                  if (user && onOpenResults) {
                    onOpenResults();
                  } else if (!user && onOpenAuth) {
                    onOpenAuth();
                  }
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-orange-500 items-center justify-center px-3"
              >
                <Text className="text-white font-black text-xs">
                  {streakCopy.openResults}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};
