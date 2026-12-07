import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Pencil,
  RefreshCw,
  ShieldAlert,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react-native';
import {
  AppLanguage,
  AuthUser,
  MyProfileResponse,
  ProfileRelatedPerson,
  UserRole,
} from '../types';
import { useMobileLang } from '../i18n';
import { mobileApi } from '../services/apiClient';

interface UserProfileModalProps {
  visible: boolean;
  user: AuthUser;
  onClose: () => void;
  onProfileUpdated: (updatedUser: AuthUser) => void;
  onAccountDeleted: () => void;
}

type ProfileTab = 'view' | 'edit' | 'delete';

const ROLE_AVATAR_CHOICES: Record<UserRole, string[]> = {
  student: ['👦', '👧', '🧒', '🦊', '🦁', '🐼', '🐰', '🚀'],
  parent: ['👨‍👩‍👧', '👩', '👨', '👩‍👧', '👨‍👦', '🏡', '🌟', '💛'],
  teacher: ['👩‍🏫', '👨‍🏫', '🧑‍⚕️', '👩‍⚕️', '🎓', '📚', '🗣️', '✨'],
  superadmin: ['👑', '🛡️', '🧭', '⚙️', '🧑‍💻', '🏛️', '⭐', '🔐'],
};

interface MobileProfileCopy {
  close: string;
  tabProfile: string;
  tabEdit: string;
  tabDelete: string;
  loading: string;
  retry: string;
  statusActive: string;
  statusInactive: string;
  accountInfoHeading: string;
  emailLabel: string;
  phoneLabel: string;
  notProvided: string;
  gradeLabel: string;
  orgLabel: string;
  joinedLabel: string;
  roleDetailsHeading: Record<UserRole, string>;
  starsLabel: string;
  streakLabel: string;
  todayGoalLabel: string;
  assignmentsLabel: string;
  assignedTeacherLabel: string;
  noAssignedTeacher: string;
  parentsLabel: string;
  noLinkedParents: string;
  childrenLabel: string;
  noLinkedChildren: string;
  studentsLabel: string;
  noAssignedStudents: string;
  totalUsersLabel: string;
  teachersLabel: string;
  adminsLabel: string;
  avatarLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  phonePlaceholder: string;
  gradePlaceholder: string;
  orgPlaceholder: string;
  readOnlyHint: string;
  passwordSectionTitle: string;
  currentPasswordLabel: string;
  newPasswordLabel: string;
  confirmPasswordLabel: string;
  passwordMismatchError: string;
  passwordMinError: string;
  currentPasswordRequired: string;
  saveChanges: string;
  saving: string;
  savedSuccess: string;
  savedWithPasswordSuccess: string;
  deleteWarningTitle: string;
  deleteWarningBody: string;
  deleteBlockedTitle: string;
  deletePasswordLabel: string;
  deletePasswordPlaceholder: string;
  deletePasswordRequired: string;
  deleteConfirmButton: string;
  deleting: string;
  cancel: string;
}

const MOBILE_PROFILE_COPY: Record<AppLanguage, MobileProfileCopy> = {
  uz: {
    close: 'Yopish',
    tabProfile: 'Profil',
    tabEdit: 'Tahrirlash',
    tabDelete: 'O‘chirish',
    loading: 'Profil ma’lumotlari yuklanmoqda...',
    retry: 'Qayta yuklash',
    statusActive: 'Faol',
    statusInactive: 'Nofaol',
    accountInfoHeading: 'Asosiy ma’lumotlar',
    emailLabel: 'Email',
    phoneLabel: 'Telefon',
    notProvided: 'Kiritilmagan',
    gradeLabel: 'Sinf',
    orgLabel: 'Muassasa / Maktab',
    joinedLabel: 'Ro‘yxatdan o‘tgan',
    roleDetailsHeading: {
      student: 'O‘quvchi ko‘rsatkichlari va biriktiruvlar',
      parent: 'Ota-ona kabineti ma’lumotlari',
      teacher: 'Logoped / O‘qituvchi faoliyati',
      superadmin: 'SuperAdmin tizim ko‘rsatkichlari',
    },
    starsLabel: 'Yulduzlar',
    streakLabel: 'Seriya',
    todayGoalLabel: 'Bugungi maqsad',
    assignmentsLabel: 'Vazifalar',
    assignedTeacherLabel: 'Biriktirilgan logoped / ustoz',
    noAssignedTeacher: 'Hozircha logoped biriktirilmagan',
    parentsLabel: 'Bog‘langan ota-onalar',
    noLinkedParents: 'Bog‘langan ota-onalar yo‘q',
    childrenLabel: 'Bog‘langan farzandlar',
    noLinkedChildren: 'Hozircha farzand qo‘shilmagan',
    studentsLabel: 'Biriktirilgan o‘quvchilar',
    noAssignedStudents: 'Hozircha o‘quvchilar biriktirilmagan',
    totalUsersLabel: 'Jami foydalanuvchi',
    teachersLabel: 'Logopedlar',
    adminsLabel: 'Faol adminlar',
    avatarLabel: 'Avatar tanlang',
    nameLabel: 'To‘liq ism',
    namePlaceholder: 'Ismingizni kiriting',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'Masalan: 2-sinf',
    orgPlaceholder: 'Maktab yoki markaz nomi',
    readOnlyHint: 'Email va rol xavfsizlik sababli o‘zgartirilmaydi',
    passwordSectionTitle: 'Parolni yangilash (ixtiyoriy)',
    currentPasswordLabel: 'Joriy parol',
    newPasswordLabel: 'Yangi parol',
    confirmPasswordLabel: 'Yangi parolni tasdiqlang',
    passwordMismatchError: 'Yangi parol va tasdiqlash paroli mos kelmadi',
    passwordMinError: 'Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak',
    currentPasswordRequired: 'Parolni yangilash uchun joriy parolni kiriting',
    saveChanges: 'O‘zgarishlarni saqlash',
    saving: 'Saqlanmoqda...',
    savedSuccess: 'Profil muvaffaqiyatli yangilandi.',
    savedWithPasswordSuccess: 'Profil va parol muvaffaqiyatli yangilandi.',
    deleteWarningTitle: 'Diqqat: Bu amalni orqaga qaytarib bo‘lmaydi',
    deleteWarningBody:
      'Hisobingiz o‘chirilganda profil ma’lumotlari va faol sessiyalar butunlay o‘chiriladi.',
    deleteBlockedTitle: 'O‘chirish bloklangan',
    deletePasswordLabel: 'Tasdiqlash uchun joriy parolingizni kiriting',
    deletePasswordPlaceholder: 'Joriy parol',
    deletePasswordRequired: 'Hisobni o‘chirish uchun parolni kiriting',
    deleteConfirmButton: 'Hisobni butunlay o‘chirish',
    deleting: 'O‘chirilmoqda...',
    cancel: 'Bekor qilish',
  },
  ru: {
    close: 'Закрыть',
    tabProfile: 'Профиль',
    tabEdit: 'Изменить',
    tabDelete: 'Удалить',
    loading: 'Загрузка профиля...',
    retry: 'Повторить',
    statusActive: 'Активен',
    statusInactive: 'Неактивен',
    accountInfoHeading: 'Основные данные',
    emailLabel: 'Email',
    phoneLabel: 'Телефон',
    notProvided: 'Не указан',
    gradeLabel: 'Класс',
    orgLabel: 'Учреждение / Школа',
    joinedLabel: 'Регистрация',
    roleDetailsHeading: {
      student: 'Показатели ученика и связи',
      parent: 'Данные кабинета родителя',
      teacher: 'Деятельность логопеда',
      superadmin: 'Сводка SuperAdmin',
    },
    starsLabel: 'Звёзды',
    streakLabel: 'Серия',
    todayGoalLabel: 'Цель сегодня',
    assignmentsLabel: 'Задания',
    assignedTeacherLabel: 'Назначенный логопед',
    noAssignedTeacher: 'Логопед не назначен',
    parentsLabel: 'Родители',
    noLinkedParents: 'Связанных родителей нет',
    childrenLabel: 'Связанные дети',
    noLinkedChildren: 'Дети не добавлены',
    studentsLabel: 'Ученики',
    noAssignedStudents: 'Ученики не закреплены',
    totalUsersLabel: 'Всего пользователей',
    teachersLabel: 'Логопеды',
    adminsLabel: 'Активные админы',
    avatarLabel: 'Выберите аватар',
    nameLabel: 'Полное имя',
    namePlaceholder: 'Введите имя',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'Например: 2-класс',
    orgPlaceholder: 'Название школы или центра',
    readOnlyHint: 'Email и роль защищены от изменения',
    passwordSectionTitle: 'Смена пароля (необязательно)',
    currentPasswordLabel: 'Текущий пароль',
    newPasswordLabel: 'Новый пароль',
    confirmPasswordLabel: 'Подтвердите пароль',
    passwordMismatchError: 'Пароли не совпадают',
    passwordMinError: 'Минимум 6 символов',
    currentPasswordRequired: 'Введите текущий пароль',
    saveChanges: 'Сохранить',
    saving: 'Сохранение...',
    savedSuccess: 'Профиль успешно обновлён.',
    savedWithPasswordSuccess: 'Профиль и пароль обновлены.',
    deleteWarningTitle: 'Внимание: действие необратимо',
    deleteWarningBody: 'Аккаунт, связанные данные и сессии будут удалены навсегда.',
    deleteBlockedTitle: 'Удаление заблокировано',
    deletePasswordLabel: 'Введите текущий пароль для подтверждения',
    deletePasswordPlaceholder: 'Текущий пароль',
    deletePasswordRequired: 'Введите пароль для подтверждения',
    deleteConfirmButton: 'Удалить аккаунт',
    deleting: 'Удаление...',
    cancel: 'Отмена',
  },
  en: {
    close: 'Close',
    tabProfile: 'Profile',
    tabEdit: 'Edit',
    tabDelete: 'Delete',
    loading: 'Loading profile...',
    retry: 'Retry',
    statusActive: 'Active',
    statusInactive: 'Inactive',
    accountInfoHeading: 'Account details',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    notProvided: 'Not provided',
    gradeLabel: 'Grade',
    orgLabel: 'Organization / School',
    joinedLabel: 'Joined',
    roleDetailsHeading: {
      student: 'Student metrics & links',
      parent: 'Parent overview',
      teacher: 'Therapist / Teacher overview',
      superadmin: 'SuperAdmin platform stats',
    },
    starsLabel: 'Stars',
    streakLabel: 'Streak',
    todayGoalLabel: 'Today goal',
    assignmentsLabel: 'Tasks',
    assignedTeacherLabel: 'Assigned therapist',
    noAssignedTeacher: 'No therapist assigned yet',
    parentsLabel: 'Linked parents',
    noLinkedParents: 'No linked parents',
    childrenLabel: 'Linked children',
    noLinkedChildren: 'No children added yet',
    studentsLabel: 'Assigned students',
    noAssignedStudents: 'No students assigned yet',
    totalUsersLabel: 'Total users',
    teachersLabel: 'Therapists',
    adminsLabel: 'Active admins',
    avatarLabel: 'Choose avatar',
    nameLabel: 'Full name',
    namePlaceholder: 'Enter full name',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'e.g. Grade 2',
    orgPlaceholder: 'School or clinic name',
    readOnlyHint: 'Email and role cannot be changed directly',
    passwordSectionTitle: 'Change password (optional)',
    currentPasswordLabel: 'Current password',
    newPasswordLabel: 'New password',
    confirmPasswordLabel: 'Confirm new password',
    passwordMismatchError: 'Passwords do not match',
    passwordMinError: 'Password must be at least 6 characters',
    currentPasswordRequired: 'Enter your current password first',
    saveChanges: 'Save changes',
    saving: 'Saving...',
    savedSuccess: 'Profile updated successfully.',
    savedWithPasswordSuccess: 'Profile and password updated.',
    deleteWarningTitle: 'Warning: This cannot be undone',
    deleteWarningBody: 'Deleting your account permanently removes your profile and active sessions.',
    deleteBlockedTitle: 'Deletion unavailable',
    deletePasswordLabel: 'Enter your current password to confirm',
    deletePasswordPlaceholder: 'Current password',
    deletePasswordRequired: 'Enter your password to confirm deletion',
    deleteConfirmButton: 'Delete account permanently',
    deleting: 'Deleting...',
    cancel: 'Cancel',
  },
  kaa: {
    close: 'Jabıw',
    tabProfile: 'Profil',
    tabEdit: 'Ózgertiw',
    tabDelete: 'Óshiriw',
    loading: 'Profil júklenbekte...',
    retry: 'Qayta júklew',
    statusActive: 'Belsendi',
    statusInactive: 'Belsendi emes',
    accountInfoHeading: 'Tiykarǵı maǵlıwmatlar',
    emailLabel: 'Email',
    phoneLabel: 'Telefon',
    notProvided: 'Kiritilmegen',
    gradeLabel: 'Sınıf',
    orgLabel: 'Mekeme / Mektep',
    joinedLabel: 'Dizimnen ótken',
    roleDetailsHeading: {
      student: 'Oqıwshı kórsetkishleri hám baylanıslar',
      parent: 'Ata-ana kabineti',
      teacher: 'Logoped / Muǵallim xızmeti',
      superadmin: 'SuperAdmin kórsetkishleri',
    },
    starsLabel: 'Juldızlar',
    streakLabel: 'Seriya',
    todayGoalLabel: 'Búgingi maqset',
    assignmentsLabel: 'Tapsırmalar',
    assignedTeacherLabel: 'Biriktirilgen logoped',
    noAssignedTeacher: 'Logoped biriktirilmegen',
    parentsLabel: 'Ata-analar',
    noLinkedParents: 'Baylanısqan ata-ana joq',
    childrenLabel: 'Perzentler',
    noLinkedChildren: 'Perzent qosılmaǵan',
    studentsLabel: 'Oqıwshılar',
    noAssignedStudents: 'Oqıwshı biriktirilmegen',
    totalUsersLabel: 'Jámi paydalanıwshı',
    teachersLabel: 'Logopedler',
    adminsLabel: 'Belsendi adminler',
    avatarLabel: 'Avatar tańlań',
    nameLabel: 'Tolıq atı-familiya',
    namePlaceholder: 'Atıńızdı kiritiń',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'Mısalı: 2-sınıf',
    orgPlaceholder: 'Mektep yamasa oray atı',
    readOnlyHint: 'Email hám rol ózgertilmeydi',
    passwordSectionTitle: 'Paroldı jańalaw (ıqtıyarlı)',
    currentPasswordLabel: 'Házirgi parol',
    newPasswordLabel: 'Jańa parol',
    confirmPasswordLabel: 'Jańa paroldı tastıyıqlań',
    passwordMismatchError: 'Parollar sáykes kelmedi',
    passwordMinError: 'Keminde 6 belgi kerek',
    currentPasswordRequired: 'Házirgi paroldı kiritiń',
    saveChanges: 'Saqlaw',
    saving: 'Saqlanbaqta...',
    savedSuccess: 'Profil tabıslı jańalandı.',
    savedWithPasswordSuccess: 'Profil hám parol jańalandı.',
    deleteWarningTitle: 'Dıqqat: Artqa qaytarıp bolmaydı',
    deleteWarningBody: 'Esabıńız hám belsendi sessiyalar pútkilley óshiriledi.',
    deleteBlockedTitle: 'Óshiriw bloklanǵan',
    deletePasswordLabel: 'Tastıyıqlaw ushın paroldı kiritiń',
    deletePasswordPlaceholder: 'Házirgi parol',
    deletePasswordRequired: 'Paroldı kiritiń',
    deleteConfirmButton: 'Esaptı óshiriw',
    deleting: 'Óshirilmekte...',
    cancel: 'Biykar etiw',
  },
};

const RelatedRow: React.FC<{ person: ProfileRelatedPerson }> = ({ person }) => (
  <View className="flex-row items-center justify-between py-2.5 border-b border-slate-100">
    <View className="flex-row items-center gap-2.5 flex-1 pr-2">
      <View className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 items-center justify-center">
        <Text className="text-sm">{person.avatar}</Text>
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="text-xs font-bold text-slate-900">
          {person.name}
        </Text>
        <Text numberOfLines={1} className="text-[11px] text-slate-500">
          {person.email}
          {person.phone ? ` · ${person.phone}` : ''}
        </Text>
      </View>
    </View>
    {person.organization ? (
      <Text numberOfLines={1} className="text-[11px] font-semibold text-slate-500 max-w-[96px]">
        {person.organization}
      </Text>
    ) : null}
  </View>
);

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  visible,
  user,
  onClose,
  onProfileUpdated,
  onAccountDeleted,
}) => {
  const { lang, dict } = useMobileLang();
  const copy = MOBILE_PROFILE_COPY[lang] || MOBILE_PROFILE_COPY.uz;

  const [activeTab, setActiveTab] = useState<ProfileTab>('view');
  const [profileData, setProfileData] = useState<MyProfileResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editName, setEditName] = useState(user.name);
  const [editAvatar, setEditAvatar] = useState(user.avatar);
  const [editPhone, setEditPhone] = useState(user.phone || '');
  const [editOrg, setEditOrg] = useState(user.organization || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);

  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const hydrateEdit = useCallback((u: AuthUser) => {
    setEditName(u.name || '');
    setEditAvatar(u.avatar || '👦');
    setEditPhone(u.phone || '');
    setEditOrg(u.organization || '');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setEditError(null);
    setEditSuccess(null);
  }, []);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await mobileApi.getMyProfile();
      setProfileData(res);
      hydrateEdit(res.user);
    } catch (err: any) {
      setLoadError(err?.message || 'Profil ma’lumotlarini yuklab bo‘lmadi');
    } finally {
      setLoading(false);
    }
  }, [hydrateEdit]);

  useEffect(() => {
    if (!visible) return;
    setActiveTab('view');
    setDeletePassword('');
    setDeleteError(null);
    hydrateEdit(user);
    void loadProfile();
  }, [visible, user, hydrateEdit, loadProfile]);

  const displayedUser = profileData?.user || user;
  const roleDetails = profileData?.roleDetails;
  const avatarChoices =
    ROLE_AVATAR_CHOICES[displayedUser.role] || ROLE_AVATAR_CHOICES.student;
  const isStudent = displayedUser.role === 'student';
  const canDelete = profileData ? profileData.canDeleteAccount : true;

  const handleSave = async () => {
    setEditError(null);
    setEditSuccess(null);

    if (newPassword.length > 0) {
      if (newPassword.length < 6) {
        setEditError(copy.passwordMinError);
        return;
      }
      if (newPassword !== confirmPassword) {
        setEditError(copy.passwordMismatchError);
        return;
      }
      if (!currentPassword) {
        setEditError(copy.currentPasswordRequired);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await mobileApi.updateMyProfile({
        name: editName.trim(),
        avatar: editAvatar,
        phone: editPhone.trim(),
        organization: editOrg.trim(),
        ...(newPassword.length > 0 ? { currentPassword, newPassword } : {}),
      });
      setProfileData(res);
      onProfileUpdated(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setEditSuccess(
        res.passwordUpdated ? copy.savedWithPasswordSuccess : copy.savedSuccess
      );
    } catch (err: any) {
      setEditError(err?.message || 'Saqlashda xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleteError(null);
    if (!canDelete) {
      setDeleteError(profileData?.deleteBlockedReason || copy.deleteBlockedTitle);
      return;
    }
    if (!deletePassword) {
      setDeleteError(copy.deletePasswordRequired);
      return;
    }

    setDeleting(true);
    try {
      await mobileApi.deleteMyAccount(deletePassword);
      onClose();
      onAccountDeleted();
    } catch (err: any) {
      setDeleteError(err?.message || 'Hisobni o‘chirishda xatolik yuz berdi');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (!saving && !deleting) onClose();
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-950/55 justify-end"
      >
        <Pressable
          className="flex-1"
          onPress={() => {
            if (!saving && !deleting) onClose();
          }}
        />
        <View className="bg-white rounded-t-3xl max-h-[88%] border-t border-slate-200 overflow-hidden">
          {/* Grab Handle */}
          <View className="items-center pt-2.5 pb-1">
            <View className="w-10 h-1.5 rounded-full bg-slate-200" />
          </View>

          {/* Header */}
          <View className="px-5 py-3 border-b border-slate-100 flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-3 flex-1">
              <View className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 items-center justify-center">
                <Text className="text-2xl">{displayedUser.avatar}</Text>
              </View>
              <View className="flex-1">
                <Text numberOfLines={1} className="text-base font-extrabold text-slate-900">
                  {displayedUser.name}
                </Text>
                <Text numberOfLines={1} className="text-xs font-semibold text-slate-500 mt-0.5">
                  {dict.roles[displayedUser.role]} ·{' '}
                  <Text
                    className={
                      displayedUser.status === 'active'
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }
                  >
                    {displayedUser.status === 'active'
                      ? copy.statusActive
                      : copy.statusInactive}
                  </Text>
                </Text>
              </View>
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={copy.close}
              disabled={saving || deleting}
              onPress={onClose}
              className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center"
            >
              <X size={18} color="#334155" />
            </TouchableOpacity>
          </View>

          {/* Segmented Tabs */}
          <View className="px-5 pt-3 pb-2">
            <View className="flex-row gap-1 p-1 bg-slate-100 rounded-xl">
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setActiveTab('view')}
                className={`flex-1 min-h-[40px] rounded-lg flex-row items-center justify-center gap-1.5 ${
                  activeTab === 'view' ? 'bg-white' : ''
                }`}
              >
                <UserIcon size={14} color={activeTab === 'view' ? '#0f172a' : '#64748b'} />
                <Text
                  numberOfLines={1}
                  className={`text-xs font-bold ${
                    activeTab === 'view' ? 'text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {copy.tabProfile}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setActiveTab('edit');
                  setEditError(null);
                  setEditSuccess(null);
                }}
                className={`flex-1 min-h-[40px] rounded-lg flex-row items-center justify-center gap-1.5 ${
                  activeTab === 'edit' ? 'bg-white' : ''
                }`}
              >
                <Pencil size={14} color={activeTab === 'edit' ? '#0f172a' : '#64748b'} />
                <Text
                  numberOfLines={1}
                  className={`text-xs font-bold ${
                    activeTab === 'edit' ? 'text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {copy.tabEdit}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => {
                  setActiveTab('delete');
                  setDeleteError(null);
                }}
                className={`flex-1 min-h-[40px] rounded-lg flex-row items-center justify-center gap-1.5 ${
                  activeTab === 'delete' ? 'bg-white' : ''
                }`}
              >
                <Trash2 size={14} color={activeTab === 'delete' ? '#be123c' : '#64748b'} />
                <Text
                  numberOfLines={1}
                  className={`text-xs font-bold ${
                    activeTab === 'delete' ? 'text-rose-700' : 'text-slate-600'
                  }`}
                >
                  {copy.tabDelete}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            className="px-5 py-3"
            contentContainerStyle={{ paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
          >
            {loading && !profileData ? (
              <View className="py-10 items-center justify-center gap-2">
                <ActivityIndicator color="#d97706" />
                <Text className="text-xs font-semibold text-slate-500">{copy.loading}</Text>
              </View>
            ) : null}

            {loadError && !profileData ? (
              <View className="p-4 rounded-2xl bg-rose-50 border border-rose-200 gap-3 mb-4">
                <View className="flex-row items-start gap-2">
                  <AlertTriangle size={16} color="#be123c" />
                  <Text className="flex-1 text-xs font-semibold text-rose-800">{loadError}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => void loadProfile()}
                  className="self-start flex-row items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-rose-200"
                >
                  <RefreshCw size={13} color="#be123c" />
                  <Text className="text-xs font-bold text-rose-800">{copy.retry}</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {/* VIEW TAB */}
            {activeTab === 'view' && (!loading || profileData) ? (
              <View className="gap-4">
                <View className="gap-2">
                  <Text className="text-xs font-bold text-slate-500">
                    {copy.accountInfoHeading}
                  </Text>
                  <View className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 gap-2.5">
                    <View>
                      <Text className="text-[11px] text-slate-500">{copy.emailLabel}</Text>
                      <Text className="text-xs font-bold text-slate-900 mt-0.5">
                        {displayedUser.email}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-[11px] text-slate-500">{copy.phoneLabel}</Text>
                      <Text
                        style={{ fontVariant: ['tabular-nums'] }}
                        className="text-xs font-bold text-slate-900 mt-0.5"
                      >
                        {displayedUser.phone || copy.notProvided}
                      </Text>
                    </View>
                    <View className="flex-row gap-4">
                      <View className="flex-1">
                        <Text className="text-[11px] text-slate-500">
                          {isStudent ? copy.gradeLabel : copy.orgLabel}
                        </Text>
                        <Text className="text-xs font-bold text-slate-900 mt-0.5">
                          {displayedUser.organization ||
                            (isStudent ? roleDetails?.student?.grade : '') ||
                            copy.notProvided}
                        </Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-[11px] text-slate-500">{copy.joinedLabel}</Text>
                        <Text
                          style={{ fontVariant: ['tabular-nums'] }}
                          className="text-xs font-bold text-slate-900 mt-0.5"
                        >
                          {displayedUser.createdAt || '—'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                {roleDetails ? (
                  <View className="gap-3">
                    <Text className="text-xs font-bold text-slate-500">
                      {copy.roleDetailsHeading[displayedUser.role]}
                    </Text>

                    {roleDetails.student ? (
                      <View className="gap-3">
                        <View className="flex-row flex-wrap gap-2">
                          <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                            <Text className="text-[11px] text-slate-500">{copy.starsLabel}</Text>
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="text-base font-black text-slate-900 mt-0.5"
                            >
                              {roleDetails.student.stars}
                            </Text>
                          </View>
                          <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                            <Text className="text-[11px] text-slate-500">{copy.streakLabel}</Text>
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="text-base font-black text-slate-900 mt-0.5"
                            >
                              {roleDetails.student.streakDays}
                            </Text>
                          </View>
                          <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                            <Text className="text-[11px] text-slate-500">
                              {copy.todayGoalLabel}
                            </Text>
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="text-base font-black text-slate-900 mt-0.5"
                            >
                              {roleDetails.student.todayExercisesDone}/
                              {roleDetails.student.dailyGoal}
                            </Text>
                          </View>
                          <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                            <Text className="text-[11px] text-slate-500">
                              {copy.assignmentsLabel}
                            </Text>
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="text-base font-black text-slate-900 mt-0.5"
                            >
                              {roleDetails.student.completedAssignmentsCount}/
                              {roleDetails.student.assignmentsCount}
                            </Text>
                          </View>
                        </View>

                        <View className="border-t border-slate-100 pt-2.5">
                          <Text className="text-[11px] font-bold text-slate-500 mb-1">
                            {copy.assignedTeacherLabel}
                          </Text>
                          {roleDetails.student.assignedTeacher ? (
                            <RelatedRow person={roleDetails.student.assignedTeacher} />
                          ) : (
                            <Text className="text-xs text-slate-500">
                              {copy.noAssignedTeacher}
                            </Text>
                          )}
                        </View>

                        <View className="border-t border-slate-100 pt-2.5">
                          <Text className="text-[11px] font-bold text-slate-500 mb-1">
                            {copy.parentsLabel} ({roleDetails.student.parents.length})
                          </Text>
                          {roleDetails.student.parents.length > 0 ? (
                            roleDetails.student.parents.map((p) => (
                              <RelatedRow key={p.id} person={p} />
                            ))
                          ) : (
                            <Text className="text-xs text-slate-500">{copy.noLinkedParents}</Text>
                          )}
                        </View>
                      </View>
                    ) : null}

                    {roleDetails.parent ? (
                      <View className="gap-3">
                        <View className="border-t border-slate-100 pt-2.5">
                          <Text className="text-[11px] font-bold text-slate-500 mb-1">
                            {copy.childrenLabel} ({roleDetails.parent.childrenCount})
                          </Text>
                          {roleDetails.parent.children.length > 0 ? (
                            roleDetails.parent.children.map((c) => (
                              <RelatedRow key={c.id} person={c} />
                            ))
                          ) : (
                            <Text className="text-xs text-slate-500">{copy.noLinkedChildren}</Text>
                          )}
                        </View>
                        <View className="border-t border-slate-100 pt-2.5">
                          <Text className="text-[11px] font-bold text-slate-500 mb-1">
                            {copy.assignedTeacherLabel}
                          </Text>
                          {roleDetails.parent.assignedTeacher ? (
                            <RelatedRow person={roleDetails.parent.assignedTeacher} />
                          ) : (
                            <Text className="text-xs text-slate-500">
                              {copy.noAssignedTeacher}
                            </Text>
                          )}
                        </View>
                      </View>
                    ) : null}

                    {roleDetails.teacher ? (
                      <View className="gap-3">
                        <View className="flex-row gap-2">
                          <View className="flex-1 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                            <Text className="text-[11px] text-slate-500">{copy.studentsLabel}</Text>
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="text-base font-black text-slate-900 mt-0.5"
                            >
                              {roleDetails.teacher.studentsCount}
                            </Text>
                          </View>
                          <View className="flex-1 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                            <Text className="text-[11px] text-slate-500">{copy.parentsLabel}</Text>
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className="text-base font-black text-slate-900 mt-0.5"
                            >
                              {roleDetails.teacher.parentsCount}
                            </Text>
                          </View>
                        </View>
                        <View className="border-t border-slate-100 pt-2.5">
                          <Text className="text-[11px] font-bold text-slate-500 mb-1">
                            {copy.studentsLabel} ({roleDetails.teacher.studentsCount})
                          </Text>
                          {roleDetails.teacher.students.length > 0 ? (
                            roleDetails.teacher.students.map((s) => (
                              <RelatedRow key={s.id} person={s} />
                            ))
                          ) : (
                            <Text className="text-xs text-slate-500">
                              {copy.noAssignedStudents}
                            </Text>
                          )}
                        </View>
                      </View>
                    ) : null}

                    {roleDetails.superadmin ? (
                      <View className="flex-row flex-wrap gap-2">
                        <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <Text className="text-[11px] text-slate-500">
                            {copy.totalUsersLabel}
                          </Text>
                          <Text
                            style={{ fontVariant: ['tabular-nums'] }}
                            className="text-base font-black text-slate-900 mt-0.5"
                          >
                            {roleDetails.superadmin.totalUsers}
                          </Text>
                        </View>
                        <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <Text className="text-[11px] text-slate-500">{copy.studentsLabel}</Text>
                          <Text
                            style={{ fontVariant: ['tabular-nums'] }}
                            className="text-base font-black text-slate-900 mt-0.5"
                          >
                            {roleDetails.superadmin.studentsCount}
                          </Text>
                        </View>
                        <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <Text className="text-[11px] text-slate-500">{copy.parentsLabel}</Text>
                          <Text
                            style={{ fontVariant: ['tabular-nums'] }}
                            className="text-base font-black text-slate-900 mt-0.5"
                          >
                            {roleDetails.superadmin.parentsCount}
                          </Text>
                        </View>
                        <View className="w-[48%] bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <Text className="text-[11px] text-slate-500">{copy.teachersLabel}</Text>
                          <Text
                            style={{ fontVariant: ['tabular-nums'] }}
                            className="text-base font-black text-slate-900 mt-0.5"
                          >
                            {roleDetails.superadmin.teachersCount}
                          </Text>
                        </View>
                        <View className="w-full bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <Text className="text-[11px] text-slate-500">{copy.adminsLabel}</Text>
                          <Text
                            style={{ fontVariant: ['tabular-nums'] }}
                            className="text-base font-black text-slate-900 mt-0.5"
                          >
                            {roleDetails.superadmin.activeSuperadminsCount}
                          </Text>
                        </View>
                      </View>
                    ) : null}
                  </View>
                ) : null}

                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => setActiveTab('edit')}
                  className="min-h-[46px] rounded-xl bg-slate-900 flex-row items-center justify-center gap-2 mt-1"
                >
                  <Pencil size={15} color="#ffffff" />
                  <Text className="text-xs font-extrabold text-white">{copy.tabEdit}</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {/* EDIT TAB */}
            {activeTab === 'edit' ? (
              <View className="gap-3.5">
                {editError ? (
                  <View className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex-row items-start gap-2">
                    <AlertTriangle size={16} color="#be123c" />
                    <Text className="flex-1 text-xs font-semibold text-rose-800">{editError}</Text>
                  </View>
                ) : null}

                {editSuccess ? (
                  <View className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex-row items-start gap-2">
                    <CheckCircle2 size={16} color="#047857" />
                    <Text className="flex-1 text-xs font-semibold text-emerald-800">
                      {editSuccess}
                    </Text>
                  </View>
                ) : null}

                <View>
                  <Text className="text-xs font-bold text-slate-600 mb-2">{copy.avatarLabel}</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {avatarChoices.map((emoji) => (
                      <TouchableOpacity
                        key={emoji}
                        accessibilityRole="button"
                        onPress={() => setEditAvatar(emoji)}
                        className={`w-11 h-11 rounded-xl items-center justify-center border ${
                          editAvatar === emoji
                            ? 'bg-amber-50 border-amber-500'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Text className="text-xl">{emoji}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View>
                  <Text className="text-xs font-bold text-slate-600 mb-1">{copy.nameLabel}</Text>
                  <TextInput
                    value={editName}
                    onChangeText={setEditName}
                    placeholder={copy.namePlaceholder}
                    placeholderTextColor="#94a3b8"
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </View>

                <View>
                  <Text className="text-xs font-bold text-slate-600 mb-1">{copy.phoneLabel}</Text>
                  <TextInput
                    value={editPhone}
                    onChangeText={setEditPhone}
                    keyboardType="phone-pad"
                    placeholder={copy.phonePlaceholder}
                    placeholderTextColor="#94a3b8"
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </View>

                <View>
                  <Text className="text-xs font-bold text-slate-600 mb-1">
                    {isStudent ? copy.gradeLabel : copy.orgLabel}
                  </Text>
                  <TextInput
                    value={editOrg}
                    onChangeText={setEditOrg}
                    placeholder={isStudent ? copy.gradePlaceholder : copy.orgPlaceholder}
                    placeholderTextColor="#94a3b8"
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </View>

                <View className="bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-200/70">
                  <Text className="text-[11px] font-semibold text-slate-700">
                    {copy.emailLabel}: {displayedUser.email}
                  </Text>
                  <Text className="text-[11px] text-slate-500 mt-0.5">{copy.readOnlyHint}</Text>
                </View>

                <View className="pt-2.5 border-t border-slate-200 gap-2.5">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-1.5">
                      <KeyRound size={15} color="#475569" />
                      <Text className="text-xs font-bold text-slate-800">
                        {copy.passwordSectionTitle}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setShowPasswords((v) => !v)}
                      className="p-1.5"
                    >
                      {showPasswords ? (
                        <EyeOff size={16} color="#475569" />
                      ) : (
                        <Eye size={16} color="#475569" />
                      )}
                    </TouchableOpacity>
                  </View>

                  <TextInput
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry={!showPasswords}
                    placeholder={copy.currentPasswordLabel}
                    placeholderTextColor="#94a3b8"
                    className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showPasswords}
                    placeholder={copy.newPasswordLabel}
                    placeholderTextColor="#94a3b8"
                    className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showPasswords}
                    placeholder={copy.confirmPasswordLabel}
                    placeholderTextColor="#94a3b8"
                    className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                  />
                </View>

                <View className="flex-row gap-2.5 pt-2">
                  <TouchableOpacity
                    accessibilityRole="button"
                    disabled={saving}
                    onPress={() => setActiveTab('view')}
                    className="flex-1 min-h-[46px] rounded-xl bg-slate-100 items-center justify-center"
                  >
                    <Text className="text-xs font-bold text-slate-700">{copy.cancel}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    disabled={saving}
                    onPress={() => void handleSave()}
                    className="flex-1 min-h-[46px] rounded-xl bg-amber-500 flex-row items-center justify-center gap-2"
                  >
                    {saving ? <ActivityIndicator size="small" color="#0f172a" /> : null}
                    <Text className="text-xs font-black text-slate-950">
                      {saving ? copy.saving : copy.saveChanges}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {/* DELETE TAB */}
            {activeTab === 'delete' ? (
              <View className="gap-4">
                <View className="p-4 rounded-2xl bg-rose-50 border border-rose-200 gap-1.5">
                  <View className="flex-row items-center gap-2">
                    <ShieldAlert size={18} color="#be123c" />
                    <Text className="text-xs font-extrabold text-rose-800 flex-1">
                      {canDelete ? copy.deleteWarningTitle : copy.deleteBlockedTitle}
                    </Text>
                  </View>
                  <Text className="text-xs text-rose-900 leading-5">
                    {canDelete
                      ? copy.deleteWarningBody
                      : profileData?.deleteBlockedReason || copy.deleteWarningBody}
                  </Text>
                </View>

                {deleteError ? (
                  <View className="p-3 rounded-xl bg-rose-100 border border-rose-300 flex-row items-start gap-2">
                    <AlertTriangle size={15} color="#9f1239" />
                    <Text className="flex-1 text-xs font-semibold text-rose-900">
                      {deleteError}
                    </Text>
                  </View>
                ) : null}

                {canDelete ? (
                  <View>
                    <Text className="text-xs font-bold text-slate-700 mb-1.5">
                      {copy.deletePasswordLabel}
                    </Text>
                    <View className="flex-row items-center border border-rose-300 rounded-xl bg-white px-3">
                      <TextInput
                        value={deletePassword}
                        onChangeText={setDeletePassword}
                        secureTextEntry={!showDeletePassword}
                        placeholder={copy.deletePasswordPlaceholder}
                        placeholderTextColor="#94a3b8"
                        className="flex-1 min-h-[44px] text-sm text-slate-900"
                      />
                      <TouchableOpacity
                        onPress={() => setShowDeletePassword((v) => !v)}
                        className="p-2"
                      >
                        {showDeletePassword ? (
                          <EyeOff size={16} color="#475569" />
                        ) : (
                          <Eye size={16} color="#475569" />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null}

                <View className="flex-row gap-2.5 pt-1">
                  <TouchableOpacity
                    accessibilityRole="button"
                    disabled={deleting}
                    onPress={() => setActiveTab('view')}
                    className="flex-1 min-h-[46px] rounded-xl bg-slate-100 items-center justify-center"
                  >
                    <Text className="text-xs font-bold text-slate-700">{copy.cancel}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    disabled={!canDelete || deleting}
                    onPress={() => void handleDelete()}
                    className={`flex-1 min-h-[46px] rounded-xl flex-row items-center justify-center gap-1.5 ${
                      canDelete ? 'bg-rose-600' : 'bg-rose-300'
                    }`}
                  >
                    {deleting ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Trash2 size={15} color="#ffffff" />
                    )}
                    <Text className="text-xs font-black text-white">
                      {deleting ? copy.deleting : copy.deleteConfirmButton}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
