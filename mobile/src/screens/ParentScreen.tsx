import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Circle,
  Flame,
  GraduationCap,
  Phone,
  Plus,
  RefreshCw,
  Star,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react-native';
import {
  AuthUser,
  ParentChildOverview,
  TeacherOption,
  UserProgress,
} from '../types';
import { mobileApi } from '../services/apiClient';
import { mobileRealtime } from '../services/realtimeClient';
import {
  CORE_SOUNDS,
  SOUND_META,
  calculateAccuracyPercent,
  loadCachedParentOverview,
  normalizeStudentProgress,
  saveCachedParentOverview,
} from '../services/storageService';
import { useResponsive } from '../hooks/useResponsive';
import { StudentLiveActivityFeed } from '../components/StudentLiveActivityFeed';
import { DashboardSkeleton } from '../components/ShimmerSkeleton';
import { VoiceHomeworkScreen } from './VoiceHomeworkScreen';
import { StudentPresenceBadge } from '../components/StudentPresenceBadge';

export type ParentScreenSection = 'overview' | 'live' | 'analytics' | 'homework';

interface ParentScreenProps {
  currentUser: AuthUser;
  section?: ParentScreenSection;
  selectedChildId?: string | null;
  onSelectChildId?: (childId: string) => void;
  onSelectedChildChange?: (progress: UserProgress, childName: string) => void;
  onNotify?: (message: string) => void;
}

export const ParentScreen: React.FC<ParentScreenProps> = ({
  currentUser,
  section = 'overview',
  selectedChildId: controlledChildId,
  onSelectChildId,
  onSelectedChildChange,
  onNotify,
}) => {
  const insets = useSafeAreaInsets();
  const { isCompact, isTablet, horizontalPadding, contentMaxWidth } = useResponsive();

  const [children, setChildren] = useState<ParentChildOverview[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [internalChildId, setInternalChildId] = useState<string | null>(null);
  const selectedChildId = controlledChildId ?? internalChildId;
  const setSelectedChildId = useCallback(
    (updater: string | null | ((prev: string | null) => string | null)) => {
      if (typeof updater === 'function') {
        setInternalChildId((prev) => {
          const next = updater(controlledChildId ?? prev);
          if (next) onSelectChildId?.(next);
          return next;
        });
      } else {
        setInternalChildId(updater);
        if (updater) onSelectChildId?.(updater);
      }
    },
    [controlledChildId, onSelectChildId]
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add Child Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [childName, setChildName] = useState('');
  const [childEmail, setChildEmail] = useState('');
  const [childPassword, setChildPassword] = useState('');
  const [childGrade, setChildGrade] = useState('1-sinf');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const [overview, teacherList] = await Promise.all([
        mobileApi.getParentOverview(),
        mobileApi.listActiveTeachers(),
      ]);
      setChildren(overview);
      setTeachers(teacherList);
      saveCachedParentOverview(currentUser.id, overview).catch(() => {});
      setSelectedChildId((prev) => {
        if (prev && overview.some((c) => c.child.id === prev)) return prev;
        return overview[0]?.child.id || null;
      });
    } catch (err: any) {
      const cached = await loadCachedParentOverview(currentUser.id);
      if (cached.length > 0) {
        setChildren(cached);
        setSelectedChildId((prev) => prev || cached[0]?.child.id || null);
      } else {
        setError(err?.message || 'Farzandlar ma’lumotini yuklab bo‘lmadi');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser.id, setSelectedChildId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Subscribe to real-time WebSocket updates for children
  useEffect(() => {
    return mobileRealtime.subscribe((evt) => {
      if (evt.type === 'connection:state' && evt.state === 'connected') {
        loadData(true);
        return;
      }

      if (evt.type === 'student:presence') {
        const effectiveTs = evt.lastSeenAt || evt.timestamp;
        setChildren((prev) =>
          prev.map((item) =>
            item.child.id === evt.studentId
              ? {
                  ...item,
                  isOnline: evt.online,
                  lastSeenAt: effectiveTs || item.lastSeenAt,
                }
              : item
          )
        );
        return;
      }

      if (evt.type === 'student:progress_updated') {
        setChildren((prev) =>
          prev.map((item) =>
            item.child.id === evt.studentId
              ? {
                  ...item,
                  progress: evt.progress,
                  progressUpdatedAt: evt.updatedAt,
                  isOnline: true,
                  lastSeenAt: evt.updatedAt || item.lastSeenAt,
                }
              : item
          )
        );
        return;
      }

      if (evt.type === 'student:activity') {
        setChildren((prev) =>
          prev.map((item) => {
            if (item.child.id !== evt.studentId) return item;
            const deduped = [
              evt.activity,
              ...item.activities.filter((a) => a.id !== evt.activity.id),
            ].slice(0, 40);
            return {
              ...item,
              activities: deduped,
              progress: evt.progress || item.progress,
              progressUpdatedAt: evt.progressUpdatedAt || item.progressUpdatedAt,
              isOnline: true,
              lastSeenAt:
                evt.activity.createdAt || evt.progressUpdatedAt || item.lastSeenAt,
            };
          })
        );
        onNotify?.(`${evt.studentName}: ${evt.activity.title}`);
        return;
      }

      if (evt.type === 'student:assignment_updated') {
        setChildren((prev) =>
          prev.map((item) => {
            if (item.child.id !== evt.studentId) return item;
            const exists = item.assignments.some((a) => a.id === evt.assignment.id);
            const nextAssignments = exists
              ? item.assignments.map((a) =>
                  a.id === evt.assignment.id ? evt.assignment : a
                )
              : [evt.assignment, ...item.assignments];
            return { ...item, assignments: nextAssignments };
          })
        );
      }
    });
  }, [loadData, onNotify]);

  const selectedOverview =
    children.find((c) => c.child.id === selectedChildId) || children[0] || null;

  const normalizedProgress = selectedOverview
    ? normalizeStudentProgress(
        selectedOverview.progress,
        selectedOverview.child.name,
        selectedOverview.child.organization || '1-sinf'
      )
    : null;

  useEffect(() => {
    if (selectedOverview && normalizedProgress) {
      onSelectedChildChange?.(normalizedProgress, selectedOverview.child.name);
    }
  }, [selectedOverview, normalizedProgress, onSelectedChildChange]);

  const handleToggleAssignment = async (studentId: string, assignmentId: string) => {
    try {
      const updated = await mobileApi.toggleAssignment(studentId, assignmentId);
      setChildren((prev) =>
        prev.map((item) =>
          item.child.id === studentId
            ? {
                ...item,
                assignments: item.assignments.map((a) =>
                  a.id === updated.id ? updated : a
                ),
              }
            : item
        )
      );
    } catch (err: any) {
      onNotify?.(err?.message || 'Vazifani yangilab bo‘lmadi');
    }
  };

  const handleCreateChild = async () => {
    setFormError(null);
    const cleanName = childName.trim();
    const cleanEmail = childEmail.trim().toLowerCase();

    if (cleanName.length < 2) {
      setFormError('Farzand ismini kiriting');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFormError('Farzand kirishi uchun to‘g‘ri email kiriting');
      return;
    }
    if (!childPassword || childPassword.length < 6) {
      setFormError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      return;
    }
    if (teachers.length > 0 && !selectedTeacherId) {
      setFormError('Iltimos, farzandingiz uchun logoped/ustozni tanlang');
      return;
    }

    setSubmitting(true);
    try {
      const created = await mobileApi.createUser({
        name: cleanName,
        role: 'student',
        email: cleanEmail,
        password: childPassword,
        organization: childGrade.trim() || '1-sinf',
        linkedParentId: currentUser.id,
        assignedTeacherId: selectedTeacherId || undefined,
      });
      setShowAddModal(false);
      setChildName('');
      setChildEmail('');
      setChildPassword('');
      setChildGrade('1-sinf');
      setSelectedTeacherId('');
      onNotify?.(`${created.name} muvaffaqiyatli qo‘shildi`);
      await loadData(true);
      setSelectedChildId(created.id);
    } catch (err: any) {
      setFormError(err?.message || 'Farzand yaratishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={{ backgroundColor: '#FFFDF7' }} className="flex-1">
        <DashboardSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ backgroundColor: '#FFFDF7' }} className="flex-1 items-center justify-center p-6">
        <Text className="font-black text-slate-900 text-base text-center mb-1">
          Yuklashda xatolik
        </Text>
        <Text className="text-xs text-slate-500 text-center mb-4">{error}</Text>
        <TouchableOpacity
          onPress={() => loadData()}
          className="min-h-[44px] px-5 bg-sky-600 rounded-xl flex-row items-center gap-2"
        >
          <RefreshCw size={15} color="#ffffff" />
          <Text className="text-white font-bold text-xs">Qayta urinish</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderChildSelectorItem = (item: ParentChildOverview, fullWidth = false) => {
    const isSelected = selectedOverview?.child.id === item.child.id;
    const prog = normalizeStudentProgress(item.progress, item.child.name);
    const lastSeenAt =
      item.lastSeenAt || item.activities?.[0]?.createdAt || item.progressUpdatedAt;
    return (
      <TouchableOpacity
        key={item.child.id}
        accessibilityRole="button"
        onPress={() => setSelectedChildId(item.child.id)}
        className={`p-3 rounded-2xl border min-h-[68px] flex-row items-center gap-2.5 ${
          fullWidth ? 'w-full mb-2' : 'min-w-[205px]'
        } ${
          isSelected
            ? 'bg-sky-600 border-sky-700'
            : 'bg-white border-slate-200'
        }`}
      >
        <View className="relative">
          <View
            className={`w-10 h-10 rounded-xl items-center justify-center ${
              isSelected ? 'bg-white/20' : 'bg-sky-50'
            }`}
          >
            <Text className="text-xl">{item.child.avatar || '🧒'}</Text>
          </View>
          <View
            style={{
              backgroundColor: item.isOnline ? '#10b981' : '#94a3b8',
            }}
            className="w-3 h-3 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5"
          />
        </View>

        <View className="flex-1 min-w-0">
          <Text
            numberOfLines={1}
            className={`font-black text-xs ${
              isSelected ? 'text-white' : 'text-slate-900'
            }`}
          >
            {item.child.name}
          </Text>
          <View className="mt-0.5">
            <StudentPresenceBadge
              isOnline={item.isOnline}
              lastSeenAt={lastSeenAt}
              inverted={isSelected}
            />
          </View>
          <Text
            numberOfLines={1}
            style={{ fontVariant: ['tabular-nums'] }}
            className={`text-[11px] font-semibold mt-0.5 ${
              isSelected ? 'text-sky-100' : 'text-slate-500'
            }`}
          >
            {prog.stars} yulduz · {item.child.organization || '1-sinf'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSelectedChildDetails = () => {
    if (!selectedOverview || !normalizedProgress) {
      return (
        <View className="bg-white rounded-3xl border border-slate-200 p-6 items-center">
          <View className="w-14 h-14 rounded-2xl bg-sky-50 items-center justify-center mb-3">
            <UserPlus size={24} color="#0284c7" />
          </View>
          <Text className="font-black text-slate-900 text-base text-center">
            Hali farzand qo‘shilmagan
          </Text>
          <Text className="text-xs text-slate-500 text-center mt-1 mb-4 leading-5">
            Farzandingiz uchun alohida hisob yarating va unga tizimdagi logoped/ustozni biriktiring.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setShowAddModal(true)}
            className="min-h-[48px] px-5 bg-sky-600 rounded-2xl flex-row items-center gap-2"
          >
            <Plus size={18} color="#ffffff" />
            <Text className="text-white font-black text-sm">Farzand qo‘shish</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const accuracy = calculateAccuracyPercent(normalizedProgress);
    const kpis = [
      {
        label: 'Yulduzlar',
        value: `${normalizedProgress.stars}`,
        color: '#d97706',
        icon: <Star size={14} color="#f59e0b" fill="#f59e0b" />,
      },
      {
        label: 'Aniqlik',
        value: `${accuracy}%`,
        color: '#0284c7',
        icon: <TrendingUp size={14} color="#0284c7" />,
      },
      {
        label: 'Mashqlar',
        value: `${normalizedProgress.totalExercisesDone}`,
        color: '#059669',
        icon: <CheckCircle2 size={14} color="#059669" />,
      },
      {
        label: 'Zanjir',
        value: `${normalizedProgress.streakDays} kun`,
        color: '#ea580c',
        icon: <Flame size={14} color="#f97316" fill="#f97316" />,
      },
    ];

    return (
      <View className="gap-3.5">
        {/* SECTION 1: OVERVIEW (Selected Child Status + Assigned Logoped + 4 KPI Cards) */}
        {section === 'overview' && (
          <>
            {/* Selected Child Presence Card */}
            <View className="bg-white rounded-3xl border border-amber-200/80 p-4 flex-row items-center gap-3">
              <View className="relative">
                <View className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 items-center justify-center">
                  <Text className="text-2xl">{selectedOverview.child.avatar || '🧒'}</Text>
                </View>
                <View
                  style={{
                    backgroundColor: selectedOverview.isOnline ? '#10b981' : '#94a3b8',
                  }}
                  className="w-3.5 h-3.5 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5"
                />
              </View>
              <View className="flex-1 min-w-0">
                <Text numberOfLines={1} className="font-black text-slate-900 text-base">
                  {selectedOverview.child.name}
                </Text>
                <View className="mt-1">
                  <StudentPresenceBadge
                    isOnline={selectedOverview.isOnline}
                    lastSeenAt={
                      selectedOverview.lastSeenAt ||
                      selectedOverview.activities?.[0]?.createdAt ||
                      selectedOverview.progressUpdatedAt
                    }
                  />
                </View>
              </View>
            </View>

            {/* Assigned Logoped Card */}
            <View className="bg-white rounded-3xl border border-amber-200/80 p-4 flex-row flex-wrap items-center justify-between gap-2.5">
              <View className="flex-row items-center gap-3 flex-1 min-w-[180px]">
                <View className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 items-center justify-center shrink-0">
                  <GraduationCap size={20} color="#059669" />
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-[11px] font-bold text-slate-500">
                    Biriktirilgan logoped
                  </Text>
                  <Text numberOfLines={1} className="font-black text-slate-900 text-sm mt-0.5">
                    {selectedOverview.teacher
                      ? selectedOverview.teacher.name
                      : 'Hali biriktirilmagan'}
                  </Text>
                  {selectedOverview.teacher?.organization && (
                    <Text numberOfLines={1} className="text-xs text-slate-500">
                      {selectedOverview.teacher.organization}
                    </Text>
                  )}
                </View>
              </View>
              {selectedOverview.teacher?.phone && (
                <View className="flex-row items-center gap-1 bg-amber-50 px-2.5 py-1.5 rounded-xl border border-amber-200/80 shrink-0">
                  <Phone size={12} color="#059669" />
                  <Text className="text-[11px] font-bold text-slate-700">
                    {selectedOverview.teacher.phone}
                  </Text>
                </View>
              )}
            </View>

            {/* KPI Grid */}
            <View className="flex-row flex-wrap -mx-1.5">
              {kpis.map((kpi) => (
                <View
                  key={kpi.label}
                  style={{ width: isTablet ? '25%' : '50%' }}
                  className="px-1.5 mb-2.5"
                >
                  <View className="bg-white rounded-2xl border border-amber-200/80 p-3.5">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-[11px] font-bold text-slate-500">
                        {kpi.label}
                      </Text>
                      {kpi.icon}
                    </View>
                    <Text
                      style={{ color: kpi.color, fontVariant: ['tabular-nums'] }}
                      className="font-black text-xl mt-1"
                    >
                      {kpi.value}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Quick Summary Hint */}
            <View className="bg-white rounded-2xl border border-amber-200/80 p-4 flex-row items-center justify-between gap-2">
              <View className="flex-1 min-w-0">
                <Text className="font-black text-slate-900 text-xs">
                  Vazifalar bajarilishi
                </Text>
                <Text className="text-[11px] text-slate-500 mt-0.5">
                  Jonli faollik va vazifalar «Jonli» tabida real vaqtda yangilanadi
                </Text>
              </View>
              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className="font-black text-base text-sky-600 shrink-0"
              >
                {selectedOverview.assignments.filter((a) => a.completed).length}/
                {selectedOverview.assignments.length}
              </Text>
            </View>
          </>
        )}

        {/* SECTION 2: LIVE ACTIVITY + HOMEWORK CHECKLIST */}
        {section === 'live' && (
          <>
            <StudentLiveActivityFeed
              activities={selectedOverview.activities}
              isOnline={selectedOverview.isOnline}
              studentName={selectedOverview.child.name}
            />

            <View className="bg-white rounded-3xl border border-amber-200/80 p-4">
              <View className="flex-row items-center justify-between mb-2.5">
                <Text className="font-black text-slate-900 text-sm">
                  Logoped vazifalari
                </Text>
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-xs font-bold text-sky-700"
                >
                  {selectedOverview.assignments.filter((a) => a.completed).length}/
                  {selectedOverview.assignments.length} bajarildi
                </Text>
              </View>

              {selectedOverview.assignments.length === 0 ? (
                <Text className="text-xs text-slate-500 font-semibold py-2">
                  Hozircha faol uyga vazifalar yo‘q.
                </Text>
              ) : (
                <View className="divide-y divide-slate-100">
                  {selectedOverview.assignments.map((asg) => (
                    <TouchableOpacity
                      key={asg.id}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: asg.completed }}
                      onPress={() => handleToggleAssignment(selectedOverview.child.id, asg.id)}
                      className="py-2.5 min-h-[48px] flex-row items-center gap-3"
                    >
                      {asg.completed ? (
                        <CheckCircle2 size={20} color="#059669" />
                      ) : (
                        <Circle size={20} color="#94a3b8" />
                      )}
                      <View className="flex-1 min-w-0">
                        <Text
                          numberOfLines={1}
                          className={`text-xs font-bold ${
                            asg.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {asg.title}
                        </Text>
                        <Text numberOfLines={1} className="text-[11px] text-slate-500">
                          {asg.targetSound ? `«${asg.targetSound}» · ` : ''}Muddat: {asg.dueDate}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </>
        )}

        {/* SECTION 3: ANALYTICS (6-Sound Mastery + Diagnostic + Badges) */}
        {section === 'analytics' && (
          <>
            <View className="bg-white rounded-3xl border border-amber-200/80 p-4">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="font-black text-slate-900 text-sm">
                  6 ta tovush rivojlanishi
                </Text>
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-xs font-bold text-amber-700"
                >
                  Aniqlik: {accuracy}%
                </Text>
              </View>
              <View className="flex-row flex-wrap -mx-1">
                {CORE_SOUNDS.map((sound) => {
                  const meta = SOUND_META[sound];
                  const stat = normalizedProgress.pronunciationProgress[sound];
                  const doneCount = stat?.completedLevels?.length || 0;
                  const pct = Math.max(
                    stat?.bestAccuracy || 0,
                    Math.round((doneCount / 8) * 100)
                  );
                  return (
                    <View
                      key={sound}
                      style={{ width: isTablet ? '16.66%' : isCompact ? '50%' : '33.33%' }}
                      className="px-1 mb-2"
                    >
                      <View className="bg-amber-50/50 border border-amber-200/70 rounded-2xl p-2.5 items-center">
                        <Text style={{ color: meta.color }} className="font-black text-sm">
                          {sound}
                        </Text>
                        <Text
                          style={{ fontVariant: ['tabular-nums'] }}
                          className="text-xs font-extrabold text-slate-900 mt-0.5"
                        >
                          {pct}%
                        </Text>
                        <Text
                          style={{ fontVariant: ['tabular-nums'] }}
                          className="text-[10px] text-slate-500"
                        >
                          {doneCount}/8 bosqich
                        </Text>
                        <View className="w-full h-1.5 bg-amber-100 rounded-full overflow-hidden mt-1.5">
                          <View
                            style={{ width: `${Math.max(pct, 4)}%`, backgroundColor: meta.color }}
                            className="h-full rounded-full"
                          />
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            <View className="bg-white rounded-3xl border border-amber-200/80 p-4">
              <Text className="font-black text-slate-900 text-sm mb-2">
                Diagnostika va yutuqlar
              </Text>
              <View className="flex-row gap-2">
                <View className="flex-1 bg-amber-50/70 border border-amber-200/70 rounded-2xl p-3">
                  <Text className="text-[11px] font-bold text-slate-500">Yulduzlar</Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-lg text-amber-700 mt-0.5"
                  >
                    {normalizedProgress.stars}
                  </Text>
                </View>
                <View className="flex-1 bg-sky-50/70 border border-sky-200/70 rounded-2xl p-3">
                  <Text className="text-[11px] font-bold text-slate-500">Mashqlar</Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-lg text-sky-700 mt-0.5"
                  >
                    {normalizedProgress.totalExercisesDone}
                  </Text>
                </View>
                <View className="flex-1 bg-emerald-50/70 border border-emerald-200/70 rounded-2xl p-3">
                  <Text className="text-[11px] font-bold text-slate-500">Nishon</Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-lg text-emerald-700 mt-0.5"
                  >
                    {normalizedProgress.unlockedBadges.length}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}

        {/* SECTION 4: VOICE HOMEWORK SUBMISSIONS */}
        {section === 'homework' && (
          <VoiceHomeworkScreen
            user={currentUser}
            studentId={selectedOverview.child.id}
            studentName={selectedOverview.child.name}
            assignments={selectedOverview.assignments}
            onAssignmentUpdated={() => loadData(true)}
          />
        )}
      </View>
    );
  };

  const sectionHeading =
    section === 'live'
      ? { title: 'Jonli kuzatuv', subtitle: 'Real vaqt faolligi va logoped vazifalari' }
      : section === 'homework'
        ? { title: 'Ovozli uyga vazifalar', subtitle: 'Ovoz yozib yuborish va ustoz baholari' }
        : section === 'analytics'
          ? { title: 'Tahlil va natijalar', subtitle: '6 ta tovush dinamikasi va yutuqlar' }
          : {
              title: `Farzandlarim (${children.length})`,
              subtitle: 'Biriktirilgan farzandlar va asosiy ko‘rsatkichlar',
            };

  return (
    <View style={{ backgroundColor: '#FFFDF7' }} className="flex-1">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingTop: 14,
          paddingBottom: 28,
          alignItems: 'center',
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: '100%', maxWidth: contentMaxWidth }}>
          {/* Section Header + Add Child Action */}
          <View className="flex-row flex-wrap items-center justify-between gap-2 mb-3">
            <View className="flex-1 min-w-[160px]">
              <Text className="font-black text-slate-900 text-base">
                {sectionHeading.title}
              </Text>
              <Text className="text-xs text-slate-500 font-semibold">
                {sectionHeading.subtitle}
              </Text>
            </View>

            {section === 'overview' && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Yangi farzand qo'shish"
                onPress={() => setShowAddModal(true)}
                className="min-h-[44px] px-3.5 bg-sky-600 rounded-xl flex-row items-center gap-1.5 active:bg-sky-700"
              >
                <Plus size={16} color="#ffffff" />
                <Text className="text-white font-extrabold text-xs">Farzand qo‘shish</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Responsive Layout: Tablet Split vs Phone Stacked */}
          {isTablet && children.length > 0 ? (
            <View className="flex-row gap-4 items-start">
              <View style={{ width: '32%' }}>
                {children.map((item) => renderChildSelectorItem(item, true))}
              </View>
              <View className="flex-1">{renderSelectedChildDetails()}</View>
            </View>
          ) : (
            <View>
              {children.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingBottom: 14 }}
                >
                  {children.map((item) => renderChildSelectorItem(item, false))}
                </ScrollView>
              )}
              {renderSelectedChildDetails()}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add Child Modal (with Admin-Created Teacher Selection) */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 bg-black/50 justify-end"
        >
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
            className="bg-white rounded-t-3xl px-5 pt-4 max-h-[88%]"
          >
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1">
                <Text className="font-black text-slate-900 text-lg">
                  Yangi farzand qo‘shish
                </Text>
                <Text className="text-xs text-slate-500 font-semibold">
                  Hisob yarating va unga logoped/ustozni tanlang
                </Text>
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Yopish"
                onPress={() => setShowAddModal(false)}
                className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
              >
                <X size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View className="mb-3">
                <Text className="text-xs font-bold text-slate-700 mb-1">Farzand ismi</Text>
                <TextInput
                  value={childName}
                  onChangeText={setChildName}
                  placeholder="Masalan: Jasur Karimov"
                  placeholderTextColor="#94a3b8"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
              </View>

              <View className="mb-3">
                <Text className="text-xs font-bold text-slate-700 mb-1">Sinf / yosh guruhi</Text>
                <TextInput
                  value={childGrade}
                  onChangeText={setChildGrade}
                  placeholder="1-sinf"
                  placeholderTextColor="#94a3b8"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
              </View>

              <View className="mb-3">
                <Text className="text-xs font-bold text-slate-700 mb-1">
                  Kirish emaili (O‘quvchi uchun)
                </Text>
                <TextInput
                  value={childEmail}
                  onChangeText={setChildEmail}
                  placeholder="jasur@notiqkids.uz"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
              </View>

              <View className="mb-4">
                <Text className="text-xs font-bold text-slate-700 mb-1">Parol</Text>
                <TextInput
                  value={childPassword}
                  onChangeText={setChildPassword}
                  placeholder="Kamida 6 ta belgi"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  autoCapitalize="none"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
              </View>

              {/* Teacher Picker */}
              <View className="mb-4">
                <Text className="text-xs font-bold text-slate-700 mb-1.5">
                  Logoped / Ustozni tanlang
                </Text>
                {teachers.length === 0 ? (
                  <Text className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3 font-semibold">
                    Hozircha tizimda faol logoped topilmadi. Keyinroq SuperAdmin orqali biriktirish mumkin.
                  </Text>
                ) : (
                  <View className="gap-2">
                    {teachers.map((t) => {
                      const active = selectedTeacherId === t.id;
                      return (
                        <TouchableOpacity
                          key={t.id}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: active }}
                          onPress={() => setSelectedTeacherId(t.id)}
                          className={`p-3 rounded-xl border min-h-[52px] flex-row items-center justify-between ${
                            active
                              ? 'bg-emerald-50 border-emerald-500'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <View className="flex-1 min-w-0 pr-2">
                            <Text className="font-bold text-slate-900 text-xs">
                              {t.name}
                            </Text>
                            <Text numberOfLines={1} className="text-[11px] text-slate-500">
                              {t.organization || t.email}
                              {t.phone ? ` · ${t.phone}` : ''}
                            </Text>
                          </View>
                          <View
                            className={`w-5 h-5 rounded-full border items-center justify-center ${
                              active ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active && <View className="w-2 h-2 rounded-full bg-white" />}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              {formError && (
                <Text className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 mb-3">
                  {formError}
                </Text>
              )}

              <TouchableOpacity
                accessibilityRole="button"
                disabled={submitting}
                onPress={handleCreateChild}
                className="min-h-[50px] bg-sky-600 rounded-2xl items-center justify-center mb-2"
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text className="text-white font-black text-sm">Farzandni saqlash</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};
