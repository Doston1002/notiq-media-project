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
  Link2,
  Power,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react-native';
import { AuthUser, TeacherStudentOverview, UserRole } from '../types';
import { mobileApi } from '../services/apiClient';
import { mobileRealtime } from '../services/realtimeClient';
import { useResponsive } from '../hooks/useResponsive';
import { StudentLiveActivityFeed } from '../components/StudentLiveActivityFeed';
import { DashboardSkeleton } from '../components/ShimmerSkeleton';
import {
  CountryPhoneInput,
  formatPhoneWithCountry,
  validateCountryPhone,
} from '../components/CountryPhoneInput';

interface SuperAdminScreenProps {
  currentUser: AuthUser;
  mode: 'users' | 'linking' | 'stats';
  onNotify?: (message: string) => void;
}

const ROLE_META: Record<UserRole, { label: string; color: string }> = {
  superadmin: { label: 'SuperAdmin', color: '#7c3aed' },
  teacher: { label: 'Logoped', color: '#059669' },
  parent: { label: 'Ota-ona', color: '#0284c7' },
  student: { label: 'O‘quvchi', color: '#d97706' },
};

export const SuperAdminScreen: React.FC<SuperAdminScreenProps> = ({
  currentUser,
  mode,
  onNotify,
}) => {
  const insets = useSafeAreaInsets();
  const { isTablet, horizontalPadding, contentMaxWidth } = useResponsive();

  const [users, setUsers] = useState<AuthUser[]>([]);
  const [studentOverviews, setStudentOverviews] = useState<TeacherStudentOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  // Linking state
  const [linkStudentId, setLinkStudentId] = useState('');
  const [linkTeacherId, setLinkTeacherId] = useState('');
  const [linkingBusy, setLinkingBusy] = useState(false);

  // Create User Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRole, setNewRole] = useState<UserRole>('teacher');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPhoneIso, setNewPhoneIso] = useState('UZ');
  const [newOrg, setNewOrg] = useState('');
  const [newTeacherId, setNewTeacherId] = useState('');
  const [newParentId, setNewParentId] = useState('');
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
      const [userList, overviews] = await Promise.all([
        mobileApi.listUsers(),
        mobileApi.getTeacherOverview(),
      ]);
      setUsers(userList);
      setStudentOverviews(overviews);
    } catch (err: any) {
      setError(err?.message || 'Admin ma’lumotlarini yuklab bo‘lmadi');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    return mobileRealtime.subscribe((evt) => {
      if (evt.type === 'connection:state' && evt.state === 'connected') {
        loadData(true);
        return;
      }
      if (evt.type === 'student:presence') {
        setStudentOverviews((prev) =>
          prev.map((item) =>
            item.student.id === evt.studentId ? { ...item, isOnline: evt.online } : item
          )
        );
      } else if (evt.type === 'student:activity') {
        setStudentOverviews((prev) =>
          prev.map((item) =>
            item.student.id === evt.studentId
              ? {
                  ...item,
                  isOnline: true,
                  activities: [
                    evt.activity,
                    ...item.activities.filter((a) => a.id !== evt.activity.id),
                  ].slice(0, 30),
                }
              : item
          )
        );
      }
    });
  }, [loadData]);

  const teachers = users.filter((u) => u.role === 'teacher' && u.status === 'active');
  const parents = users.filter((u) => u.role === 'parent' && u.status === 'active');
  const students = users.filter((u) => u.role === 'student');

  const handleToggleStatus = async (userId: string) => {
    try {
      const updated = await mobileApi.toggleUserStatus(userId);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      onNotify?.(`${updated.name}: ${updated.status === 'active' ? 'Faollashtirildi' : 'To‘xtatildi'}`);
    } catch (err: any) {
      onNotify?.(err?.message || 'Holatni o‘zgartirib bo‘lmadi');
    }
  };

  const handleDeleteUser = async (user: AuthUser) => {
    if (user.id === currentUser.id) return;
    try {
      await mobileApi.deleteUser(user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      onNotify?.(`${user.name} o‘chirildi`);
    } catch (err: any) {
      onNotify?.(err?.message || 'O‘chirib bo‘lmadi');
    }
  };

  const handleCreateUser = async () => {
    setFormError(null);
    if (newName.trim().length < 2) {
      setFormError('To‘liq ismni kiriting');
      return;
    }
    if (!newEmail.trim().includes('@')) {
      setFormError('To‘g‘ri email manzilini kiriting');
      return;
    }
    if (newPassword.length < 6) {
      setFormError('Parol kamida 6 ta belgi bo‘lsin');
      return;
    }

    const phoneErr = validateCountryPhone(newPhoneIso, newPhone, false);
    if (phoneErr) {
      setFormError(phoneErr);
      return;
    }

    setSubmitting(true);
    try {
      const formattedPhone = formatPhoneWithCountry(newPhoneIso, newPhone);
      const created = await mobileApi.createUser({
        name: newName.trim(),
        role: newRole,
        email: newEmail.trim().toLowerCase(),
        password: newPassword,
        phone: formattedPhone || undefined,
        organization: newOrg.trim() || undefined,
        assignedTeacherId: newRole === 'student' ? newTeacherId || undefined : undefined,
        linkedParentId: newRole === 'student' ? newParentId || undefined : undefined,
      });
      setUsers((prev) => [created, ...prev]);
      setShowCreateModal(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewPhone('');
      setNewOrg('');
      setNewTeacherId('');
      setNewParentId('');
      onNotify?.(`${created.name} (${ROLE_META[created.role].label}) yaratildi`);
      loadData(true);
    } catch (err: any) {
      setFormError(err?.message || 'Foydalanuvchi yaratishda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLinkStudentTeacher = async () => {
    if (!linkStudentId || !linkTeacherId) {
      onNotify?.('O‘quvchi va logopedni tanlang');
      return;
    }
    setLinkingBusy(true);
    try {
      await mobileApi.linkStudentToTeacher(linkStudentId, linkTeacherId);
      onNotify?.('O‘quvchi logopedga muvaffaqiyatli bog‘landi');
      await loadData(true);
    } catch (err: any) {
      onNotify?.(err?.message || 'Bog‘lashda xatolik yuz berdi');
    } finally {
      setLinkingBusy(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-slate-50">
        <DashboardSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-slate-50 items-center justify-center p-6">
        <Text className="font-black text-slate-900 text-base mb-1">Xatolik</Text>
        <Text className="text-xs text-slate-500 text-center mb-4">{error}</Text>
        <TouchableOpacity
          onPress={() => loadData()}
          className="min-h-[44px] px-5 bg-purple-600 rounded-xl flex-row items-center gap-2"
        >
          <RefreshCw size={15} color="#ffffff" />
          <Text className="text-white font-bold text-xs">Qayta urinish</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ===== MODE 3: PLATFORM STATS & LIVE FEED =====
  if (mode === 'stats') {
    const onlineStudentsCount = studentOverviews.filter((s) => s.isOnline).length;
    const allLiveActivities = studentOverviews
      .flatMap((s) => s.activities)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20);

    const kpis = [
      { label: 'Jami hisoblar', value: users.length, color: '#0f172a' },
      { label: 'Logopedlar', value: teachers.length, color: '#059669' },
      { label: 'Ota-onalar', value: parents.length, color: '#0284c7' },
      { label: 'O‘quvchilar', value: students.length, color: '#d97706' },
    ];

    return (
      <ScrollView
        className="flex-1 bg-slate-50"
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
          <Text className="font-black text-slate-900 text-base mb-3">
            Platforma ko‘rsatkichlari
          </Text>

          <View className="flex-row flex-wrap -mx-1.5 mb-3">
            {kpis.map((item) => (
              <View
                key={item.label}
                style={{ width: isTablet ? '25%' : '50%' }}
                className="px-1.5 mb-3"
              >
                <View className="bg-white rounded-2xl border border-slate-200 p-4">
                  <Text className="text-[11px] font-bold text-slate-500 uppercase">
                    {item.label}
                  </Text>
                  <Text
                    style={{ color: item.color, fontVariant: ['tabular-nums'] }}
                    className="font-black text-2xl mt-1"
                  >
                    {item.value}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <StudentLiveActivityFeed
            activities={allLiveActivities}
            isOnline={onlineStudentsCount > 0}
            studentName={`Hozir ${onlineStudentsCount} nafar o‘quvchi onlayn`}
            maxItems={15}
          />
        </View>
      </ScrollView>
    );
  }

  // ===== MODE 2: STUDENT <-> TEACHER LINKING =====
  if (mode === 'linking') {
    const teacherById = new Map(users.filter((u) => u.role === 'teacher').map((t) => [t.id, t]));

    return (
      <ScrollView
        className="flex-1 bg-slate-50"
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
          <Text className="font-black text-slate-900 text-base mb-1">
            O‘quvchini logopedga bog‘lash
          </Text>
          <Text className="text-xs text-slate-500 font-semibold mb-4">
            O‘quvchi va faol logopedni tanlab bog‘lang — real vaqt kuzatuvi darhol ishga tushadi.
          </Text>

          <View className={isTablet ? 'flex-row gap-4 items-start' : 'gap-4'}>
            {/* Picker Card */}
            <View
              className={`bg-white rounded-2xl border border-slate-200 p-4 ${
                isTablet ? 'flex-1' : 'w-full'
              }`}
            >
              <Text className="text-xs font-black text-slate-700 uppercase mb-2">
                1. O‘quvchini tanlang
              </Text>
              <View className="gap-2 mb-4">
                {students.length === 0 ? (
                  <Text className="text-xs text-slate-400">O‘quvchilar mavjud emas</Text>
                ) : (
                  students.map((st) => {
                    const active = linkStudentId === st.id;
                    const assigned = st.assignedTeacherId
                      ? teacherById.get(st.assignedTeacherId)?.name
                      : null;
                    return (
                      <TouchableOpacity
                        key={st.id}
                        onPress={() => setLinkStudentId(st.id)}
                        className={`p-3 rounded-xl border min-h-[48px] flex-row items-center justify-between ${
                          active
                            ? 'bg-amber-50 border-amber-500'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <View className="flex-1 min-w-0 pr-2">
                          <Text className="font-bold text-xs text-slate-900">{st.name}</Text>
                          <Text numberOfLines={1} className="text-[11px] text-slate-500">
                            {assigned ? `Logoped: ${assigned}` : 'Logoped biriktirilmagan'}
                          </Text>
                        </View>
                        {active && <Text className="text-xs font-black text-amber-700">✓</Text>}
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>

              <Text className="text-xs font-black text-slate-700 uppercase mb-2">
                2. Logopedni tanlang
              </Text>
              <View className="gap-2 mb-4">
                {teachers.length === 0 ? (
                  <Text className="text-xs text-slate-400">Faol logopedlar mavjud emas</Text>
                ) : (
                  teachers.map((t) => {
                    const active = linkTeacherId === t.id;
                    return (
                      <TouchableOpacity
                        key={t.id}
                        onPress={() => setLinkTeacherId(t.id)}
                        className={`p-3 rounded-xl border min-h-[48px] flex-row items-center justify-between ${
                          active
                            ? 'bg-emerald-50 border-emerald-500'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <View className="flex-1 min-w-0 pr-2">
                          <Text className="font-bold text-xs text-slate-900">{t.name}</Text>
                          <Text numberOfLines={1} className="text-[11px] text-slate-500">
                            {t.organization || t.email}
                          </Text>
                        </View>
                        {active && <Text className="text-xs font-black text-emerald-700">✓</Text>}
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>

              <TouchableOpacity
                disabled={linkingBusy || !linkStudentId || !linkTeacherId}
                onPress={handleLinkStudentTeacher}
                className={`min-h-[50px] rounded-2xl flex-row items-center justify-center gap-2 ${
                  linkStudentId && linkTeacherId ? 'bg-emerald-600' : 'bg-slate-200'
                }`}
              >
                {linkingBusy ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <>
                    <Link2
                      size={16}
                      color={linkStudentId && linkTeacherId ? '#ffffff' : '#94a3b8'}
                    />
                    <Text
                      className={`font-black text-sm ${
                        linkStudentId && linkTeacherId ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      Bog‘lashni tasdiqlash
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  }

  // ===== MODE 1: ACCOUNTS MANAGEMENT =====
  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q)
    );
  });

  return (
    <View className="flex-1 bg-slate-50">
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
          {/* Header + Create Button */}
          <View className="flex-row flex-wrap items-center justify-between gap-2 mb-3">
            <View className="flex-1 min-w-[170px]">
              <Text className="font-black text-slate-900 text-base">
                Foydalanuvchilar ({filteredUsers.length})
              </Text>
              <Text className="text-xs text-slate-500 font-semibold">
                Hisoblarni yaratish va boshqarish
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                setFormError(null);
                setShowCreateModal(true);
              }}
              className="min-h-[44px] px-3.5 bg-purple-600 rounded-xl flex-row items-center gap-1.5"
            >
              <UserPlus size={15} color="#ffffff" />
              <Text className="text-white font-extrabold text-xs">Yangi hisob</Text>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-3.5 min-h-[46px] mb-3">
            <Search size={16} color="#64748b" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Ism, email yoki telefon..."
              placeholderTextColor="#94a3b8"
              className="flex-1 ml-2.5 text-sm font-semibold text-slate-900"
            />
          </View>

          {/* Role Filter Strip */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6, paddingBottom: 12 }}
          >
            {(
              [
                { key: 'all', label: 'Barchasi' },
                { key: 'teacher', label: 'Logopedlar' },
                { key: 'parent', label: 'Ota-onalar' },
                { key: 'student', label: 'O‘quvchilar' },
                { key: 'superadmin', label: 'SuperAdmin' },
              ] as const
            ).map((f) => {
              const active = roleFilter === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  onPress={() => setRoleFilter(f.key)}
                  className={`min-h-[38px] px-3.5 rounded-xl border justify-center ${
                    active
                      ? 'bg-slate-900 border-slate-900'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-xs font-extrabold ${
                      active ? 'text-white' : 'text-slate-600'
                    }`}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Users Responsive Grid */}
          <View className="flex-row flex-wrap -mx-1.5">
            {filteredUsers.map((user) => {
              const meta = ROLE_META[user.role];
              const isSelf = user.id === currentUser.id;
              return (
                <View
                  key={user.id}
                  style={{ width: isTablet ? '50%' : '100%' }}
                  className="px-1.5 mb-2.5"
                >
                  <View className="bg-white rounded-2xl border border-slate-200 p-3.5 flex-row flex-wrap items-center justify-between gap-2">
                    <View className="flex-1 min-w-[170px]">
                      <View className="flex-row items-center gap-1.5">
                        <Text numberOfLines={1} className="font-black text-slate-900 text-sm">
                          {user.name}
                        </Text>
                        <Text
                          style={{ color: meta.color }}
                          className="text-[11px] font-extrabold shrink-0"
                        >
                          · {meta.label}
                        </Text>
                      </View>
                      <Text numberOfLines={1} className="text-xs text-slate-500 mt-0.5">
                        {user.email}
                        {user.phone ? ` · ${user.phone}` : ''}
                      </Text>
                      <Text
                        className={`text-[11px] font-bold mt-1 ${
                          user.status === 'active' ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {user.status === 'active' ? 'Faol' : 'To‘xtatilgan'}
                        {user.organization ? ` · ${user.organization}` : ''}
                      </Text>
                    </View>

                    {!isSelf && (
                      <View className="flex-row items-center gap-1.5 shrink-0">
                        <TouchableOpacity
                          accessibilityRole="button"
                          accessibilityLabel="Holatni o‘zgartirish"
                          onPress={() => handleToggleStatus(user.id)}
                          className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 items-center justify-center"
                        >
                          <Power
                            size={16}
                            color={user.status === 'active' ? '#059669' : '#94a3b8'}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          accessibilityRole="button"
                          accessibilityLabel="Hisobni o‘chirish"
                          onPress={() => handleDeleteUser(user)}
                          className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 items-center justify-center"
                        >
                          <Trash2 size={16} color="#e11d48" />
                        </TouchableOpacity>
                      </View>
                    )}

                    {isSelf && (
                      <View className="w-11 h-11 rounded-xl bg-purple-50 items-center justify-center">
                        <Shield size={16} color="#7c3aed" />
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Create User Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCreateModal(false)}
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
              <Text className="font-black text-slate-900 text-lg">Yangi hisob yaratish</Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
                className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
              >
                <X size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-slate-700 mb-1.5">Rol</Text>
              <View className="flex-row flex-wrap gap-2 mb-3.5">
                {(['teacher', 'parent', 'student', 'superadmin'] as const).map((r) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setNewRole(r)}
                    className={`min-h-[40px] px-3.5 rounded-xl border justify-center ${
                      newRole === r
                        ? 'bg-purple-600 border-purple-700'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <Text
                      className={`text-xs font-extrabold ${
                        newRole === r ? 'text-white' : 'text-slate-700'
                      }`}
                    >
                      {ROLE_META[r].label}
                    </Text>
                  </TouchableOpacity>
                ))}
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
                  placeholder="Email"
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
                <CountryPhoneInput
                  label="Telefon (ixtiyoriy)"
                  countryIso={newPhoneIso}
                  localDigits={newPhone}
                  onChangeCountry={setNewPhoneIso}
                  onChangeLocalDigits={setNewPhone}
                />
                <TextInput
                  value={newOrg}
                  onChangeText={setNewOrg}
                  placeholder={
                    newRole === 'student' ? 'Sinf (masalan: 2-sinf)' : 'Muassasa / markaz'
                  }
                  placeholderTextColor="#94a3b8"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 min-h-[48px] text-sm font-semibold text-slate-900"
                />
              </View>

              {newRole === 'student' && teachers.length > 0 && (
                <View className="mb-4">
                  <Text className="text-xs font-bold text-slate-700 mb-1.5">
                    Logoped biriktirish (ixtiyoriy)
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                    {teachers.map((t) => (
                      <TouchableOpacity
                        key={t.id}
                        onPress={() => setNewTeacherId(newTeacherId === t.id ? '' : t.id)}
                        className={`min-h-[40px] px-3 rounded-xl border justify-center ${
                          newTeacherId === t.id
                            ? 'bg-emerald-600 border-emerald-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            newTeacherId === t.id ? 'text-white' : 'text-slate-700'
                          }`}
                        >
                          {t.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {newRole === 'student' && parents.length > 0 && (
                <View className="mb-4">
                  <Text className="text-xs font-bold text-slate-700 mb-1.5">
                    Ota-onaga bog‘lash (ixtiyoriy)
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                    {parents.map((p) => (
                      <TouchableOpacity
                        key={p.id}
                        onPress={() => setNewParentId(newParentId === p.id ? '' : p.id)}
                        className={`min-h-[40px] px-3 rounded-xl border justify-center ${
                          newParentId === p.id
                            ? 'bg-sky-600 border-sky-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            newParentId === p.id ? 'text-white' : 'text-slate-700'
                          }`}
                        >
                          {p.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {formError && (
                <Text className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 mb-3">
                  {formError}
                </Text>
              )}

              <TouchableOpacity
                disabled={submitting}
                onPress={handleCreateUser}
                className="min-h-[50px] bg-purple-600 rounded-2xl items-center justify-center"
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text className="text-white font-black text-sm">Hisobni yaratish</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};
