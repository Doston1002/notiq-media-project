import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowLeft, Calendar, CheckCircle2, Sparkles } from 'lucide-react-native';
import { MobileTabKey, PersonalPlan14Day, UserProgress } from '../types';
import { mobileApi } from '../services/apiClient';
import { CORE_SOUNDS } from '../services/storageService';
import { useMobileLang } from '../i18n';
import { NotiqVoiceWaveLoader } from '../components/VoiceWaveLoader';
import { Plan14DaySkeleton } from '../components/ShimmerSkeleton';

interface PersonalPlanScreenProps {
  progress: UserProgress;
  onUpdateProgress: (next: UserProgress) => void;
  onNavigate: (tab: MobileTabKey) => void;
}

export const PersonalPlanScreen: React.FC<PersonalPlanScreenProps> = ({
  progress,
  onUpdateProgress,
  onNavigate,
}) => {
  const { lang, dict } = useMobileLang();
  const [selectedDay, setSelectedDay] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plan: PersonalPlan14Day | undefined = progress.personalPlan14Day;

  const weakSounds = useMemo(() => {
    const scored = CORE_SOUNDS.map((s) => ({
      sound: s,
      acc: progress.pronunciationProgress[s]?.bestAccuracy || 0,
    })).sort((a, b) => a.acc - b.acc);
    return scored.slice(0, 3).map((x) => x.sound);
  }, [progress]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const latestDiag = progress.diagnosticResults?.[0]?.overallScore ?? null;
      const created = await mobileApi.generatePersonalPlan14Day({
        studentName: progress.studentName,
        lang,
        weakSounds,
        diagnosticScore: latestDiag,
      });
      onUpdateProgress({
        ...progress,
        personalPlan14Day: created,
      });
      setSelectedDay(1);
    } catch (err: any) {
      setError(err?.message || '14 kunlik AI rejani tuzib bo‘lmadi');
    } finally {
      setGenerating(false);
    }
  };

  const toggleTask = (dayNumber: number, taskId: string) => {
    if (!plan) return;
    const nextPlan: PersonalPlan14Day = {
      ...plan,
      days: plan.days.map((d) =>
        d.day !== dayNumber
          ? d
          : {
              ...d,
              tasks: d.tasks.map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
            }
      ),
    };
    onUpdateProgress({
      ...progress,
      personalPlan14Day: nextPlan,
    });
  };

  const currentDay = plan?.days.find((d) => d.day === selectedDay) || plan?.days[0];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#FFFDF7' }}
      contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-2.5">
        <Pressable
          onPress={() => onNavigate('home')}
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 items-center justify-center"
        >
          <ArrowLeft size={18} color="#334155" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-lg font-extrabold text-slate-900">{dict.modules.reja}</Text>
          <Text className="text-xs text-slate-500">
            Fokus tovushlar: {weakSounds.join(', ')}
          </Text>
        </View>
      </View>

      {error ? (
        <View className="bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2.5">
          <Text className="text-xs font-bold text-rose-700">{error}</Text>
        </View>
      ) : null}

      <Pressable
        onPress={handleGenerate}
        disabled={generating}
        className="h-12 rounded-2xl bg-indigo-600 flex-row items-center justify-center gap-2"
      >
        <Sparkles size={17} color="#ffffff" />
        <Text className="text-sm font-extrabold text-white">
          {plan ? 'AI rejani qayta tuzish' : '14 kunlik shaxsiy AI reja yaratish'}
        </Text>
      </Pressable>

      {generating ? (
        <View className="gap-3">
          <NotiqVoiceWaveLoader
            variant="card"
            accent="ai"
            label={dict.aiAnalyzing}
            sublabel="Shaxsiy 14 kunlik logopedik mashq rejasi tuzilmoqda..."
          />
          <Plan14DaySkeleton />
        </View>
      ) : !plan ? (
        <View className="bg-white border border-indigo-200 rounded-3xl p-6 items-center gap-2">
          <Calendar size={32} color="#4f46e5" />
          <Text className="text-base font-extrabold text-slate-900 text-center">
            Shaxsiy 14 kunlik mashq rejasi
          </Text>
          <Text className="text-xs text-slate-500 text-center leading-5">
            AI o‘quvchining diagnostika va talaffuz natijalariga asoslanib har kuni 10–15 daqiqalik
            qulay mashqlar rejasini tuzib beradi.
          </Text>
        </View>
      ) : (
        <View className="gap-3.5">
          <View className="bg-white border border-indigo-200 rounded-3xl p-4 gap-1.5">
            <Text className="text-xs font-extrabold text-indigo-700">
              AI XULOSA ({plan.focusSounds.join(', ')})
            </Text>
            <Text className="text-sm font-semibold text-slate-800 leading-5">{plan.summary}</Text>
          </View>

          {/* 1-14 Day Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {plan.days.map((d) => {
              const active = d.day === (currentDay?.day ?? 1);
              const allDone = d.tasks.length > 0 && d.tasks.every((t) => t.completed);
              return (
                <Pressable
                  key={d.day}
                  onPress={() => setSelectedDay(d.day)}
                  className={`w-16 h-16 rounded-2xl border items-center justify-center ${
                    active
                      ? 'bg-indigo-600 border-indigo-600'
                      : allDone
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className={`text-base font-extrabold ${
                      active ? 'text-white' : allDone ? 'text-emerald-800' : 'text-slate-900'
                    }`}
                  >
                    {d.day}
                  </Text>
                  <Text
                    className={`text-[10px] font-bold ${
                      active ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {d.focusSound}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Current Day Tasks */}
          {currentDay ? (
            <View className="bg-white border border-amber-200 rounded-3xl p-4 gap-3">
              <View>
                <Text className="text-xs font-extrabold text-amber-700">
                  {currentDay.day}-KUN · {currentDay.focusSound} TOVUSHI
                </Text>
                <Text className="text-base font-extrabold text-slate-900 mt-0.5">
                  {currentDay.theme}
                </Text>
                {currentDay.tip ? (
                  <Text className="text-xs text-slate-500 mt-1">{currentDay.tip}</Text>
                ) : null}
              </View>

              {currentDay.tasks.map((task) => (
                <Pressable
                  key={task.id}
                  onPress={() => toggleTask(currentDay.day, task.id)}
                  className={`rounded-2xl p-3.5 border flex-row items-start gap-3 ${
                    task.completed
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <CheckCircle2
                    size={20}
                    color={task.completed ? '#059669' : '#94a3b8'}
                  />
                  <View className="flex-1">
                    <Text
                      className={`text-sm font-extrabold ${
                        task.completed ? 'text-emerald-900 line-through' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </Text>
                    <Text className="text-xs text-slate-600 mt-0.5">{task.description}</Text>
                    <Text className="text-[10px] font-bold text-indigo-700 mt-1">
                      ⏱ {task.durationMinutes} daqiqa
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
};
