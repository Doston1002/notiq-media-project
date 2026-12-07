import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {
  CheckCircle2,
  Flame,
  Star,
  TrendingUp,
  Volume2,
} from 'lucide-react-native';
import { UserProgress } from '../types';
import { mobileAudioService } from '../services/audioService';
import {
  CORE_SOUNDS,
  SOUND_META,
  calculateAccuracyPercent,
} from '../services/storageService';
import { useResponsive } from '../hooks/useResponsive';
import { ResultsSkeleton } from '../components/ShimmerSkeleton';

interface NatijalarScreenProps {
  progress: UserProgress;
  subtitle?: string;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

const BADGE_CATALOG = [
  { id: 'first_step', title: 'Birinchi qadam', emoji: '👣' },
  { id: 'active_learner', title: 'Faol o‘quvchi', emoji: '🎯' },
  { id: 'star_collector', title: 'Yulduzlar yig‘uvchi', emoji: '⭐' },
  { id: 'streak_3', title: '3 kunlik zanjir', emoji: '🔥' },
  { id: 'diagnostic_done', title: 'Tashxis ustasi', emoji: '📋' },
  { id: 'bright_speaker', title: 'Yosh notiq', emoji: '🎙️' },
];

export const NatijalarScreen: React.FC<NatijalarScreenProps> = ({
  progress,
  subtitle,
  loading = false,
  refreshing = false,
  onRefresh,
}) => {
  const { isTablet, horizontalPadding, contentMaxWidth } = useResponsive();
  if (loading) {
    return (
      <View style={{ backgroundColor: '#FFFDF7' }} className="flex-1">
        <ResultsSkeleton />
      </View>
    );
  }
  const accuracy = calculateAccuracyPercent(progress);
  const unlockedSet = new Set(progress.unlockedBadges || []);

  const kpis = [
    {
      label: 'Yulduzlar',
      value: `${progress.stars}`,
      accent: '#d97706',
      icon: <Star size={14} color="#f59e0b" fill="#f59e0b" />,
    },
    {
      label: 'Zanjir',
      value: `${progress.streakDays} kun`,
      accent: '#ea580c',
      icon: <Flame size={14} color="#f97316" fill="#f97316" />,
    },
    {
      label: 'Bajarildi',
      value: `${progress.totalExercisesDone}`,
      accent: '#059669',
      icon: <CheckCircle2 size={14} color="#059669" />,
    },
    {
      label: 'Aniqlik',
      value: `${accuracy}%`,
      accent: '#7c3aed',
      icon: <TrendingUp size={14} color="#7c3aed" />,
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
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={{ width: '100%', maxWidth: contentMaxWidth }}>
        {/* Profile Summary */}
        <View className="bg-white rounded-2xl p-4 border border-amber-200/80 flex-row items-center justify-between gap-3 mb-4">
          <View className="flex-1 min-w-0">
            <Text numberOfLines={1} className="font-black text-lg text-slate-900">
              {progress.studentName}
            </Text>
            <Text numberOfLines={1} className="text-xs text-slate-500 font-semibold mt-0.5">
              {subtitle || `${progress.grade} · Nutq rivojlanish dinamikasi`}
            </Text>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Natijalarni ovozda eshitish"
            onPress={() =>
              mobileAudioService.speak(
                `Barakalla ${progress.studentName}! Jami ${progress.stars} ta yulduz, ${progress.totalExercisesDone} ta mashq va ${accuracy} foiz aniqlik.`
              )
            }
            className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-xl bg-purple-50 border border-purple-200 items-center justify-center shrink-0"
          >
            <Volume2 size={18} color="#7c3aed" />
          </TouchableOpacity>
        </View>

        {/* Responsive KPI Grid (2 cols phone, 4 cols tablet) */}
        <View className="flex-row flex-wrap -mx-1.5 mb-2">
          {kpis.map((item) => (
            <View
              key={item.label}
              style={{ width: isTablet ? '25%' : '50%' }}
              className="px-1.5 mb-3"
            >
              <View className="bg-white p-3.5 rounded-2xl border border-amber-200/80">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[11px] font-bold text-slate-500 uppercase">
                    {item.label}
                  </Text>
                  {item.icon}
                </View>
                <Text
                  style={{ color: item.accent, fontVariant: ['tabular-nums'] }}
                  className="font-black text-2xl mt-1"
                >
                  {item.value}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* 6 Sounds Real Mastery Breakdown */}
        <View className="bg-white rounded-2xl p-4 border border-amber-200/80 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-black text-slate-900 text-sm">
              6 tovush bo‘yicha rivojlanish
            </Text>
            <Text className="text-xs font-bold text-slate-500">8 bosqich</Text>
          </View>

          <View className="flex-row flex-wrap -mx-1.5">
            {CORE_SOUNDS.map((soundKey) => {
              const meta = SOUND_META[soundKey];
              const stat = progress.pronunciationProgress?.[soundKey];
              const completed = stat?.completedLevels?.length || 0;
              const bestAcc = stat?.bestAccuracy || 0;
              const pct = Math.max(bestAcc, Math.round((completed / 8) * 100));

              return (
                <View
                  key={soundKey}
                  style={{ width: isTablet ? '50%' : '100%' }}
                  className="px-1.5 mb-2.5"
                >
                  <View className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex-row items-center justify-between gap-3">
                    <View className="flex-row items-center gap-2.5 flex-1 min-w-0">
                      <View
                        style={{ backgroundColor: meta.color }}
                        className="w-9 h-9 rounded-xl items-center justify-center shrink-0"
                      >
                        <Text className="text-white font-black text-xs">{meta.sound}</Text>
                      </View>
                      <View className="flex-1 min-w-0">
                        <Text className="font-bold text-xs text-slate-900">
                          {meta.title}
                        </Text>
                        <Text
                          style={{ fontVariant: ['tabular-nums'] }}
                          className="text-[11px] text-slate-500 font-semibold"
                        >
                          {completed}/8 bosqich · {stat?.attempts || 0} urinish
                        </Text>
                      </View>
                    </View>

                    <View className="items-end shrink-0">
                      <Text
                        style={{ fontVariant: ['tabular-nums'] }}
                        className="font-black text-xs text-slate-900"
                      >
                        {pct}%
                      </Text>
                      <View className="w-16 bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                        <View
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                          className="h-full rounded-full"
                        />
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Recent Diagnostics */}
        {progress.diagnosticResults.length > 0 && (
          <View className="bg-white rounded-2xl p-4 border border-amber-200/80 mb-4">
            <Text className="font-black text-slate-900 text-sm mb-2.5">
              So‘nggi diagnostikalar
            </Text>
            <View className="divide-y divide-slate-100">
              {progress.diagnosticResults.slice(0, 4).map((diag) => (
                <View
                  key={diag.id}
                  className="py-2.5 flex-row items-center justify-between gap-2"
                >
                  <View className="flex-1 min-w-0">
                    <Text className="text-xs font-bold text-slate-800">
                      {diag.correctCount} / {diag.totalQuestions} to‘g‘ri javob
                    </Text>
                    <Text className="text-[11px] text-slate-500">
                      {new Date(diag.date).toLocaleDateString('uz-UZ')}
                      {diag.recommendedSounds && diag.recommendedSounds.length > 0
                        ? ` · Tavsiya: ${diag.recommendedSounds.join(', ')}`
                        : ''}
                    </Text>
                  </View>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-sm text-sky-600"
                  >
                    {diag.overallScore}%
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Badges */}
        <View className="bg-white rounded-2xl p-4 border border-amber-200/80">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-black text-slate-900 text-sm">Nishonlar</Text>
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-xs font-extrabold text-amber-600"
            >
              {progress.unlockedBadges.length} ta ochilgan
            </Text>
          </View>

          <View className="flex-row flex-wrap gap-2">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = unlockedSet.has(badge.id);
              return (
                <View
                  key={badge.id}
                  className={`px-3 py-2 rounded-xl border flex-row items-center gap-1.5 ${
                    unlocked
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-slate-50 border-slate-200 opacity-50'
                  }`}
                >
                  <Text className="text-base">{badge.emoji}</Text>
                  <Text
                    className={`text-xs font-bold ${
                      unlocked ? 'text-amber-950' : 'text-slate-400'
                    }`}
                  >
                    {badge.title}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};
