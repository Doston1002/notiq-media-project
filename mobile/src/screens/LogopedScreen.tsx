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
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  Star,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react-native';
import {
  AuthUser,
  StudentAssignment,
  TeacherStudentOverview,
} from '../types';
import { mobileApi } from '../services/apiClient';
import { mobileRealtime } from '../services/realtimeClient';
import {
  CORE_SOUNDS,
  SOUND_META,
  calculateAccuracyPercent,
  loadCachedTeacherOverview,
  normalizeStudentProgress,
  saveCachedTeacherOverview,
} from '../services/storageService';
import { useResponsive } from '../hooks/useResponsive';
import { StudentLiveActivityFeed } from '../components/StudentLiveActivityFeed';
import { DashboardSkeleton } from '../components/ShimmerSkeleton';
import {
  CountryPhoneInput,
  formatPhoneWithCountry,
  validateCountryPhone,
} from '../components/CountryPhoneInput';
import { VoiceHomeworkScreen } from './VoiceHomeworkScreen';
import { StudentPresenceBadge } from '../components/StudentPresenceBadge';

export type LogopedScreenSection = 'students' | 'analytics' | 'tasks' | 'parents';

interface LogopedScreenProps {
  currentUser: AuthUser;
  section: LogopedScreenSection;
  selectedStudentId?: string | null;
  onSelectStudentId?: (studentId: string) => void;
  onNotify?: (message: string) => void;
}

export const LogopedScreen: React.FC<LogopedScreenProps> = ({
  currentUser,
  section,
  selectedStudentId: controlledStudentId,
  onSelectStudentId,
  onNotify,
}) => {
  const insets = useSafeAreaInsets();
  const { isCompact, isTablet, horizontalPadding, contentMaxWidth } = useResponsive();

  const [students, setStudents] = useState<TeacherStudentOverview[]>([]);
  const [visibleUsers, setVisibleUsers] = useState<AuthUser[]>([]);
  const [internalStudentId, setInternalStudentId] = useState<string | null>(null);
  const selectedStudentId = controlledStudentId ?? internalStudentId;
  const setSelectedStudentId = useCallback(
    (updater: string | null | ((prev: string | null) => string | null)) => {
      if (typeof updater === 'function') {
        setInternalStudentId((prev) => {
          const next = updater(controlledStudentId ?? prev);
          if (next) onSelectStudentId?.(next);
          return next;
        });
      } else {
        setInternalStudentId(updater);
        if (updater) onSelectStudentId?.(updater);
      }
    },
    [controlledStudentId, onSelectStudentId]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Assignment Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgType, setAsgType] = useState<StudentAssignment['type']>('pronunciation');
  const [asgSound, setAsgSound] = useState('R');
  const [asgDue, setAsgDue] = useState('Ertaga, 18:00');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Create Parent / Child Modal
  const [showUserModal, setShowUserModal] = useState<'parent' | 'child' | null>(null);
  const [targetParentId, setTargetParentId] = useState<string>('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPhoneOrGrade, setNewPhoneOrGrade] = useState('');
  const [parentPhoneIso, setParentPhoneIso] = useState('UZ');

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const [overview, users] = await Promise.all([
        mobileApi.getTeacherOverview(),
        mobileApi.listUsers(),
      ]);
      setStudents(overview);
      setVisibleUsers(users);
      saveCachedTeacherOverview(currentUser.id, overview).catch(() => {});
      setSelectedStudentId((prev) => {
        if (prev && overview.some((s) => s.student.id === prev)) return prev;
        return overview[0]?.student.id || null;
      });
    } catch (err: any) {
      const cached = await loadCachedTeacherOverview(currentUser.id);
      if (cached.length > 0) {
        setStudents(cached);
        setSelectedStudentId((prev) => prev || cached[0]?.student.id || null);
      } else {
        setError(err?.message || 'O‘quvchilar ma’lumotini yuklab bo‘lmadi');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser.id, setSelectedStudentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-time WebSocket updates
  useEffect(() => {
    return mobileRealtime.subscribe((evt) => {
      if (evt.type === 'connection:state' && evt.state === 'connected') {
        loadData(true);
        return;
      }

      if (evt.type === 'student:presence') {
        const effectiveTs = evt.lastSeenAt || evt.timestamp;
        setStudents((prev) =>
          prev.map((item) =>
            item.student.id === evt.studentId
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
        setStudents((prev) =>
          prev.map((item) =>
            item.student.id === evt.studentId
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
        setStudents((prev) =>
          prev.map((item) => {
            if (item.student.id !== evt.studentId) return item;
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
        setStudents((prev) =>
          prev.map((item) => {
            if (item.student.id !== evt.studentId) return item;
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

  const filteredStudents = students.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.student.name.toLowerCase().includes(q) ||
      item.student.email.toLowerCase().includes(q) ||
      (item.student.organization || '').toLowerCase().includes(q)
    );
  });

  const selectedOverview =
    filteredStudents.find((s) => s.student.id === selectedStudentId) ||
    filteredStudents[0] ||
    null;

  const parentsList = visibleUsers.filter((u) => u.role === 'parent');

  const handleCreateAssignment = async () => {
    if (!selectedOverview) return;
    setModalError(null);
    if (asgTitle.trim().length < 2) {
      setModalError('Topshiriq sarlavhasini kiriting');
      return;
    }

    setSubmitting(true);
    try {
      const created = await mobileApi.createAssignment(selectedOverview.student.id, {
        title: asgTitle.trim(),
        description: asgDesc.trim() || undefined,
        type: asgType,
        targetSound: asgType === 'pronunciation' ? asgSound : undefined,
        dueDate: asgDue.trim() || 'Ertaga, 18:00',
      });
      setStudents((prev) =>
        prev.map((item) =>
          item.student.id === selectedOverview.student.id
            ? {
                ...item,
                assignments: [
                  created,
                  ...item.assignments.filter((a) => a.id !== created.id),
                ],
              }
            : item
        )
      );
      setShowAssignModal(false);
      setAsgTitle('');
      setAsgDesc('');
      onNotify?.(`${selectedOverview.student.name} uchun vazifa biriktirildi`);
    } catch (err: any) {
      setModalError(err?.message || 'Vazifa yaratib bo‘lmadi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAssignment = async (studentId: string, assignmentId: string) => {
    try {
      const updated = await mobileApi.toggleAssignment(studentId, assignmentId);
      setStudents((prev) =>
        prev.map((item) =>
          item.student.id === studentId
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
      onNotify?.(err?.message || 'Holatni yangilab bo‘lmadi');
    }
  };

  const handleCreateParentOrChild = async () => {
    if (!showUserModal) return;
    setModalError(null);
    if (newName.trim().length < 2) {
      setModalError('To‘liq ismni kiriting');
      return;
    }
    if (!newEmail.trim().includes('@')) {
      setModalError('To‘g‘ri email kiriting');
      return;
    }
    if (newPassword.length < 6) {
      setModalError('Parol kamida 6 ta belgi bo‘lsin');
      return;
    }

    if (showUserModal === 'parent') {
      const phoneErr = validateCountryPhone(parentPhoneIso, newPhoneOrGrade, false);
      if (phoneErr) {
        setModalError(phoneErr);
        return;
      }
    }

    setSubmitting(true);
    try {
      const formattedPhone =
        showUserModal === 'parent'
          ? formatPhoneWithCountry(parentPhoneIso, newPhoneOrGrade)
          : '';
      await mobileApi.createUser({
        name: newName.trim(),
        role: showUserModal === 'parent' ? 'parent' : 'student',
        email: newEmail.trim().toLowerCase(),
        password: newPassword,
        phone: showUserModal === 'parent' ? formattedPhone || undefined : undefined,
        organization:
          showUserModal === 'child' ? newPhoneOrGrade.trim() || '1-sinf' : undefined,
        linkedParentId: showUserModal === 'child' ? targetParentId || undefined : undefined,
        assignedTeacherId: showUserModal === 'child' ? currentUser.id : undefined,
      });
      onNotify?.(
        showUserModal === 'parent'
          ? 'Yangi ota-ona yaratildi'
          : 'Yangi o‘quvchi qo‘shildi'
      );
      setShowUserModal(null);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewPhoneOrGrade('');
      await loadData(true);
    } catch (err: any) {
      setModalError(err?.message || 'Hisob yaratishda xatolik');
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
        <Text className="font-black text-slate-900 text-base mb-1">Xatolik yuz berdi</Text>
        <Text className="text-xs text-slate-500 text-center mb-4">{error}</Text>
        <TouchableOpacity
          onPress={() => loadData()}
          className="min-h-[44px] px-5 bg-emerald-600 rounded-xl flex-row items-center gap-2"
        >
          <RefreshCw size={15} color="#ffffff" />
          <Text className="text-white font-bold text-xs">Qayta urinish</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ===== SECTION 4: PARENTS & CHILDREN MANAGEMENT =====
  if (section === 'parents') {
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
            <View className="flex-row flex-wrap items-center justify-between gap-2 mb-3.5">
              <View className="flex-1 min-w-[170px]">
                <Text className="font-black text-slate-900 text-base">
                  Ota-onalar ({parentsList.length})
                </Text>
                <Text className="text-xs text-slate-500 font-semibold">
                  Ota-ona va unga biriktirilgan farzand hisoblarini boshqarish
                </Text>
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setModalError(null);
                  setShowUserModal('parent');
                }}
                className="min-h-[44px] px-3.5 bg-emerald-600 rounded-xl flex-row items-center gap-1.5"
              >
                <UserPlus size={15} color="#ffffff" />
                <Text className="text-white font-extrabold text-xs">Ota-ona</Text>
              </TouchableOpacity>
            </View>

            {parentsList.length === 0 ? (
              <View className="bg-white rounded-2xl border border-slate-200 p-6 items-center">
                <Users size={26} color="#94a3b8" />
                <Text className="font-black text-slate-800 text-sm mt-2">
                  Hozircha ota-onalar yo‘q
                </Text>
                <Text className="text-xs text-slate-500 text-center mt-1">
                  Yangi ota-ona qo‘shing va uning farzandini guruhingizga biriktiring.
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap -mx-1.5">
                {parentsList.map((parent) => {
                  const linkedChildren = students.filter((s) =>
                    s.parents.some((p) => p.id === parent.id)
                  );
                  return (
                    <View
                      key={parent.id}
                      style={{ width: isTablet ? '50%' : '100%' }}
                      className="px-1.5 mb-3"
                    >
                      <View className="bg-white rounded-2xl border border-slate-200 p-4">
                        <View className="flex-row items-center justify-between gap-2">
                          <View className="flex-1 min-w-0">
                            <Text numberOfLines={1} className="font-black text-slate-900 text-sm">
                              {parent.name}
                            </Text>
                            <Text numberOfLines={1} className="text-xs text-slate-500 mt-0.5">
                              {parent.email}
                              {parent.phone ? ` · ${parent.phone}` : ''}
                            </Text>
                          </View>
                          <TouchableOpacity
                            accessibilityRole="button"
                            onPress={() => {
                              setModalError(null);
                              setTargetParentId(parent.id);
                              setNewPhoneOrGrade('1-sinf');
                              setShowUserModal('child');
                            }}
                            className="min-h-[40px] px-3 bg-sky-50 border border-sky-200 rounded-xl flex-row items-center gap-1"
                          >
                            <Plus size={14} color="#0284c7" />
                            <Text className="text-sky-700 font-extrabold text-xs">Farzand</Text>
                          </TouchableOpacity>
                        </View>

                        <View className="mt-3 pt-2.5 border-t border-slate-100">
                          <Text className="text-[11px] font-bold text-slate-400 uppercase mb-1">
                            Farzandlari ({linkedChildren.length})
                          </Text>
                          {linkedChildren.length === 0 ? (
                            <Text className="text-xs text-slate-400">
                              Hali farzand biriktirilmagan
                            </Text>
                          ) : (
                            linkedChildren.map((c) => (
                              <View
                                key={c.student.id}
                                className="flex-row items-center justify-between gap-2 mt-1"
                              >
                                <Text
                                  numberOfLines={1}
                                  className="text-xs font-semibold text-slate-700 flex-1"
                                >
                                  • {c.student.name} ({c.student.organization || '1-sinf'})
                                </Text>
                                <StudentPresenceBadge
                                  isOnline={c.isOnline}
                                  lastSeenAt={
                                    c.lastSeenAt ||
                                    c.activities?.[0]?.createdAt ||
                                    c.progressUpdatedAt
                                  }
                                  showLastSeen={false}
                                />
                              </View>
                            ))
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>

        {/* Create Parent / Child Modal */}
        <Modal
          visible={showUserModal !== null}
          animationType="slide"
          transparent
          onRequestClose={() => setShowUserModal(null)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-black/50 justify-end"
          >
            <View
              style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
              className="bg-white rounded-t-3xl px-5 pt-4"
            >
              <View className="flex-row items-center justify-between mb-4">
                <Text className="font-black text-slate-900 text-lg">
                  {showUserModal === 'parent' ? 'Yangi ota-ona qo‘shish' : 'Farzand qo‘shish'}
                </Text>
                <TouchableOpacity
                  onPress={() => setShowUserModal(null)}
                  className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
                >
                  <X size={20} color="#475569" />
                </TouchableOpacity>
              </View>

              <View className="gap-3 mb-4">
                <TextInput
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="To‘liq ism"
                  placeholderTextColor="#94a3b8"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
                <TextInput
                  value={newEmail}
                  onChangeText={setNewEmail}
                  placeholder="Email manzili"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Parol (kamida 6 ta belgi)"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  autoCapitalize="none"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
                {showUserModal === 'parent' ? (
                  <CountryPhoneInput
                    label="Telefon raqami (ixtiyoriy)"
                    countryIso={parentPhoneIso}
                    localDigits={newPhoneOrGrade}
                    onChangeCountry={setParentPhoneIso}
                    onChangeLocalDigits={setNewPhoneOrGrade}
                  />
                ) : (
                  <TextInput
                    value={newPhoneOrGrade}
                    onChangeText={setNewPhoneOrGrade}
                    placeholder="Sinf (masalan: 1-sinf)"
                    placeholderTextColor="#94a3b8"
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                  />
                )}
              </View>

              {modalError && (
                <Text className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 mb-3">
                  {modalError}
                </Text>
              )}

              <TouchableOpacity
                disabled={submitting}
                onPress={handleCreateParentOrChild}
                className="min-h-[50px] bg-emerald-600 rounded-2xl items-center justify-center"
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text className="text-white font-black text-sm">Saqlash</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    );
  }

  // ===== MODE 1: LIVE STUDENT MONITORING =====
  const renderStudentRosterCard = (item: TeacherStudentOverview, fullWidth = false) => {
    const isSelected = selectedOverview?.student.id === item.student.id;
    const prog = normalizeStudentProgress(item.progress, item.student.name);
    const acc = calculateAccuracyPercent(prog);
    const lastSeenAt =
      item.lastSeenAt || item.activities?.[0]?.createdAt || item.progressUpdatedAt;
    return (
      <TouchableOpacity
        key={item.student.id}
        accessibilityRole="button"
        onPress={() => setSelectedStudentId(item.student.id)}
        className={`p-3 rounded-2xl border min-h-[68px] flex-row items-center gap-2.5 ${
          fullWidth ? 'w-full mb-2' : 'min-w-[205px]'
        } ${
          isSelected
            ? 'bg-emerald-600 border-emerald-700'
            : 'bg-white border-slate-200'
        }`}
      >
        <View className="relative">
          <View
            className={`w-10 h-10 rounded-xl items-center justify-center ${
              isSelected ? 'bg-white/20' : 'bg-emerald-50'
            }`}
          >
            <Text className="text-xl">{item.student.avatar || '🧒'}</Text>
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
            {item.student.name}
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
              isSelected ? 'text-emerald-100' : 'text-slate-500'
            }`}
          >
            {acc}% aniqlik · {prog.stars} ⭐
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderStudentDetail = () => {
    if (!selectedOverview) {
      return (
        <View className="bg-white rounded-2xl border border-slate-200 p-6 items-center">
          <Text className="font-black text-slate-900 text-sm">
            Biriktirilgan o‘quvchilar topilmadi
          </Text>
          <Text className="text-xs text-slate-500 text-center mt-1">
            «Ota-onalar» bo‘limidan yangi o‘quvchi qo‘shing yoki SuperAdmin orqali bog‘lang.
          </Text>
        </View>
      );
    }

    const prog = normalizeStudentProgress(
      selectedOverview.progress,
      selectedOverview.student.name,
      selectedOverview.student.organization || '1-sinf'
    );
    const acc = calculateAccuracyPercent(prog);
    const selectedLastSeenAt =
      selectedOverview.lastSeenAt ||
      selectedOverview.activities?.[0]?.createdAt ||
      selectedOverview.progressUpdatedAt;

    return (
      <View className="gap-3.5">
        {/* Selected Student Header + Assign Homework */}
        <View className="bg-white rounded-3xl border border-amber-200/80 p-4 flex-row flex-wrap items-center justify-between gap-2.5">
          <View className="flex-1 min-w-[170px]">
            <Text numberOfLines={1} className="font-black text-slate-900 text-base">
              {selectedOverview.student.name}
            </Text>
            <View className="mt-1">
              <StudentPresenceBadge
                isOnline={selectedOverview.isOnline}
                lastSeenAt={selectedLastSeenAt}
              />
            </View>
            <Text numberOfLines={1} className="text-xs text-slate-500 font-semibold mt-1">
              {prog.grade}
              {selectedOverview.parents[0]
                ? ` · Ota-ona: ${selectedOverview.parents[0].name}`
                : ''}
            </Text>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              setModalError(null);
              setShowAssignModal(true);
            }}
            className="min-h-[44px] px-3.5 bg-emerald-600 rounded-xl flex-row items-center gap-1.5 shrink-0"
          >
            <ClipboardList size={15} color="#ffffff" />
            <Text className="text-white font-extrabold text-xs">Yangi vazifa</Text>
          </TouchableOpacity>
        </View>

        {/* SECTION 1: STUDENTS (3 KPI Cards + Live Real-Time Activity Feed) */}
        {section === 'students' && (
          <>
            <View className="flex-row flex-wrap -mx-1">
              <View style={{ width: isCompact ? '50%' : '33.33%' }} className="px-1 mb-2">
                <View className="bg-white rounded-2xl border border-amber-200/80 p-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-[11px] font-bold text-slate-500">Aniqlik</Text>
                    <TrendingUp size={13} color="#059669" />
                  </View>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-xl text-emerald-600 mt-1"
                  >
                    {acc}%
                  </Text>
                </View>
              </View>

              <View style={{ width: isCompact ? '50%' : '33.33%' }} className="px-1 mb-2">
                <View className="bg-white rounded-2xl border border-amber-200/80 p-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-[11px] font-bold text-slate-500">Yulduzlar</Text>
                    <Star size={13} color="#f59e0b" fill="#f59e0b" />
                  </View>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-xl text-amber-600 mt-1"
                  >
                    {prog.stars}
                  </Text>
                </View>
              </View>

              <View style={{ width: isCompact ? '100%' : '33.33%' }} className="px-1 mb-2">
                <View className="bg-white rounded-2xl border border-amber-200/80 p-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-[11px] font-bold text-slate-500">Mashq</Text>
                    <CheckCircle2 size={13} color="#0284c7" />
                  </View>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-xl text-sky-600 mt-1"
                  >
                    {prog.totalExercisesDone}
                  </Text>
                </View>
              </View>
            </View>

            <StudentLiveActivityFeed
              activities={selectedOverview.activities}
              isOnline={selectedOverview.isOnline}
              studentName={selectedOverview.student.name}
            />
          </>
        )}

        {/* SECTION 2: ANALYTICS (6 Sounds Breakdown + Progress Bars) */}
        {section === 'analytics' && (
          <View className="bg-white rounded-3xl border border-amber-200/80 p-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-black text-slate-900 text-sm">
                6 tovush bo‘yicha dinamika
              </Text>
              <Text
                style={{ fontVariant: ['tabular-nums'] }}
                className="text-xs font-bold text-emerald-700"
              >
                Umumiy: {acc}%
              </Text>
            </View>
            <View className="flex-row flex-wrap -mx-1">
              {CORE_SOUNDS.map((sound) => {
                const meta = SOUND_META[sound];
                const stat = prog.pronunciationProgress[sound];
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
        )}

        {/* SECTION 3: TASKS (Assigned Homework List + Voice Homework Review) */}
        {section === 'tasks' && (
          <View className="gap-3.5">
            <View className="bg-white rounded-3xl border border-amber-200/80 p-4">
              <View className="flex-row items-center justify-between mb-2.5">
                <Text className="font-black text-slate-900 text-sm">
                  Biriktirilgan vazifalar ({selectedOverview.assignments.length})
                </Text>
                <Text
                  style={{ fontVariant: ['tabular-nums'] }}
                  className="text-xs font-bold text-emerald-700"
                >
                  {selectedOverview.assignments.filter((a) => a.completed).length} bajarildi
                </Text>
              </View>
              {selectedOverview.assignments.length === 0 ? (
                <Text className="text-xs text-slate-500 py-2">
                  Hali uyga vazifa berilmagan. Yuqoridagi «Yangi vazifa» tugmasidan yarating.
                </Text>
              ) : (
                <View className="divide-y divide-slate-100">
                  {selectedOverview.assignments.map((asg) => (
                    <TouchableOpacity
                      key={asg.id}
                      onPress={() => handleToggleAssignment(selectedOverview.student.id, asg.id)}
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

            <VoiceHomeworkScreen
              user={currentUser}
              studentId={selectedOverview.student.id}
              studentName={selectedOverview.student.name}
              assignments={selectedOverview.assignments}
              onAssignmentUpdated={() => loadData(true)}
            />
          </View>
        )}
      </View>
    );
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
          {/* Search Input */}
          <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-3.5 min-h-[46px] mb-3.5">
            <Search size={16} color="#64748b" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="O‘quvchini qidirish..."
              placeholderTextColor="#94a3b8"
              className="flex-1 ml-2.5 text-sm font-semibold text-slate-900"
            />
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-xs font-bold text-emerald-700"
            >
              {students.filter((s) => s.isOnline).length}/{students.length} onlayn
            </Text>
          </View>

          {isTablet && filteredStudents.length > 0 ? (
            <View className="flex-row gap-4 items-start">
              <View style={{ width: '32%' }}>
                {filteredStudents.map((s) => renderStudentRosterCard(s, true))}
              </View>
              <View className="flex-1">{renderStudentDetail()}</View>
            </View>
          ) : (
            <View>
              {filteredStudents.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingBottom: 14 }}
                >
                  {filteredStudents.map((s) => renderStudentRosterCard(s, false))}
                </ScrollView>
              )}
              {renderStudentDetail()}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Assign Homework Modal */}
      <Modal
        visible={showAssignModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAssignModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 bg-black/50 justify-end"
        >
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
            className="bg-white rounded-t-3xl px-5 pt-4 max-h-[85%]"
          >
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1">
                <Text className="font-black text-slate-900 text-lg">
                  Uyga vazifa biriktirish
                </Text>
                <Text className="text-xs text-slate-500 font-semibold">
                  {selectedOverview?.student.name}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowAssignModal(false)}
                className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
              >
                <X size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-slate-700 mb-1">Vazifa nomi</Text>
              <TextInput
                value={asgTitle}
                onChangeText={setAsgTitle}
                placeholder="Masalan: R tovushi 3-bosqich mashqi"
                placeholderTextColor="#94a3b8"
                className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900 mb-3"
              />

              <Text className="text-xs font-bold text-slate-700 mb-1.5">Vazifa turi</Text>
              <View className="flex-row flex-wrap gap-2 mb-3">
                {(
                  [
                    { key: 'pronunciation', label: 'Talaffuz' },
                    { key: 'story', label: 'Hikoya' },
                    { key: 'diagnostic', label: 'Diagnostika' },
                    { key: 'exercise', label: 'Mashq' },
                  ] as const
                ).map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    onPress={() => setAsgType(item.key)}
                    className={`min-h-[40px] px-3.5 rounded-xl border justify-center ${
                      asgType === item.key
                        ? 'bg-emerald-600 border-emerald-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text
                      className={`text-xs font-extrabold ${
                        asgType === item.key ? 'text-white' : 'text-slate-700'
                      }`}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {asgType === 'pronunciation' && (
                <View className="mb-3">
                  <Text className="text-xs font-bold text-slate-700 mb-1.5">
                    Maqsadli tovush
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {CORE_SOUNDS.map((s) => (
                      <TouchableOpacity
                        key={s}
                        onPress={() => setAsgSound(s)}
                        className={`w-11 h-11 rounded-xl border items-center justify-center ${
                          asgSound === s
                            ? 'bg-rose-500 border-rose-600'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text
                          className={`font-black text-xs ${
                            asgSound === s ? 'text-white' : 'text-slate-700'
                          }`}
                        >
                          {s}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              <Text className="text-xs font-bold text-slate-700 mb-1">Izoh (ixtiyoriy)</Text>
              <TextInput
                value={asgDesc}
                onChangeText={setAsgDesc}
                placeholder="Kuniga 3 marta sekin takrorlang"
                placeholderTextColor="#94a3b8"
                multiline
                className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 min-h-[72px] text-sm font-semibold text-slate-900 mb-3"
              />

              <Text className="text-xs font-bold text-slate-700 mb-1">Muddat</Text>
              <TextInput
                value={asgDue}
                onChangeText={setAsgDue}
                placeholder="Ertaga, 18:00"
                placeholderTextColor="#94a3b8"
                className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900 mb-4"
              />

              {modalError && (
                <Text className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 mb-3">
                  {modalError}
                </Text>
              )}

              <TouchableOpacity
                disabled={submitting}
                onPress={handleCreateAssignment}
                className="min-h-[50px] bg-emerald-600 rounded-2xl items-center justify-center"
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text className="text-white font-black text-sm">Vazifani yuborish</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};
