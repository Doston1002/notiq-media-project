import React from 'react';
import { View, Text } from 'react-native';
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Mic,
  Sparkles,
  Star,
} from 'lucide-react-native';
import { StudentActivityEvent, StudentActivityType } from '../types';

interface StudentLiveActivityFeedProps {
  activities: StudentActivityEvent[];
  isOnline: boolean;
  studentName?: string;
  maxItems?: number;
}

function formatRelativeTimeUz(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return 'Hozirgina';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 30) return 'Hozirgina';
  if (diffSec < 60) return `${diffSec} son oldin`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} daq oldin`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} soat oldin`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} kun oldin`;
}

function getActivityMeta(type: StudentActivityType): {
  label: string;
  color: string;
  bg: string;
  renderIcon: () => React.ReactNode;
} {
  switch (type) {
    case 'pronunciation':
      return {
        label: 'Talaffuz',
        color: '#e11d48',
        bg: '#fff1f2',
        renderIcon: () => <Mic size={15} color="#e11d48" />,
      };
    case 'story':
      return {
        label: 'Hikoya',
        color: '#4f46e5',
        bg: '#eef2ff',
        renderIcon: () => <BookOpen size={15} color="#4f46e5" />,
      };
    case 'diagnostic':
      return {
        label: 'Diagnostika',
        color: '#0284c7',
        bg: '#f0f9ff',
        renderIcon: () => <ClipboardCheck size={15} color="#0284c7" />,
      };
    case 'assignment':
      return {
        label: 'Vazifa',
        color: '#059669',
        bg: '#ecfdf5',
        renderIcon: () => <CheckCircle2 size={15} color="#059669" />,
      };
    case 'mastery':
      return {
        label: 'Mahorat',
        color: '#d97706',
        bg: '#fffbeb',
        renderIcon: () => <Award size={15} color="#d97706" />,
      };
    default:
      return {
        label: 'Mashq',
        color: '#7c3aed',
        bg: '#f5f3ff',
        renderIcon: () => <Sparkles size={15} color="#7c3aed" />,
      };
  }
}

export const StudentLiveActivityFeed: React.FC<StudentLiveActivityFeedProps> = ({
  activities,
  isOnline,
  studentName,
  maxItems = 12,
}) => {
  const visible = activities.slice(0, maxItems);

  return (
    <View className="bg-white rounded-2xl border border-slate-200 p-4">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2 flex-1 min-w-0">
          <Activity size={16} color="#0f172a" />
          <Text numberOfLines={1} className="font-black text-slate-900 text-sm">
            Jonli mashq jarayonlari
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5 shrink-0">
          <View
            className={`w-2 h-2 rounded-full ${
              isOnline ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          />
          <Text
            className={`text-xs font-bold ${
              isOnline ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            {isOnline ? 'Onlayn' : 'Oflayn'}
          </Text>
        </View>
      </View>

      {visible.length === 0 ? (
        <View className="py-6 items-center">
          <Text className="text-slate-500 font-semibold text-xs text-center">
            {studentName
              ? `${studentName} hali mashq boshlamadi. Har bir bajarilgan mashq shu yerda darhol ko‘rinadi.`
              : 'Hozircha faoliyat qayd etilmagan.'}
          </Text>
        </View>
      ) : (
        <View className="divide-y divide-slate-100">
          {visible.map((item) => {
            const meta = getActivityMeta(item.type);
            return (
              <View key={item.id} className="py-2.5 flex-row items-start gap-3">
                <View
                  style={{ backgroundColor: meta.bg }}
                  className="w-8 h-8 rounded-xl items-center justify-center mt-0.5 shrink-0"
                >
                  {meta.renderIcon()}
                </View>

                <View className="flex-1 min-w-0">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text
                      numberOfLines={1}
                      className="font-bold text-slate-900 text-xs flex-1"
                    >
                      {item.title}
                    </Text>
                    <Text className="text-[10px] font-semibold text-slate-400 shrink-0">
                      {formatRelativeTimeUz(item.createdAt)}
                    </Text>
                  </View>

                  {Boolean(item.detail) && (
                    <Text
                      numberOfLines={2}
                      className="text-xs text-slate-600 mt-0.5 leading-4"
                    >
                      {item.detail}
                    </Text>
                  )}

                  <View className="flex-row items-center flex-wrap gap-2 mt-1">
                    <Text style={{ color: meta.color }} className="text-[11px] font-bold">
                      {meta.label}
                    </Text>
                    {item.targetSound && (
                      <Text className="text-[11px] font-semibold text-slate-500">
                        · «{item.targetSound}» tovushi
                      </Text>
                    )}
                    {typeof item.score === 'number' && (
                      <Text
                        style={{ fontVariant: ['tabular-nums'] }}
                        className="text-[11px] font-extrabold text-slate-700"
                      >
                        · {item.score}%
                      </Text>
                    )}
                    {typeof item.starsEarned === 'number' && item.starsEarned > 0 && (
                      <View className="flex-row items-center gap-0.5">
                        <Star size={11} color="#f59e0b" fill="#f59e0b" />
                        <Text
                          style={{ fontVariant: ['tabular-nums'] }}
                          className="text-[11px] font-extrabold text-amber-700"
                        >
                          +{item.starsEarned}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};
