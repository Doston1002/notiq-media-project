'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Pencil,
  RefreshCw,
  ShieldAlert,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { User, UserRole } from '../types';
import { AppLanguage, getLanguageOption, useAppLanguage } from '../i18n';
import {
  MyProfileResponse,
  ProfileRelatedPerson,
  deleteMyAccountApi,
  fetchMyProfileApi,
  updateMyProfileApi,
} from '../services/authApi';

interface UserProfileModalProps {
  isOpen: boolean;
  currentUser: User;
  onClose: () => void;
  onProfileUpdated: (updatedUser: User) => void;
  onAccountDeleted: () => void;
}

type ProfileTab = 'view' | 'edit' | 'delete';

const ROLE_AVATAR_CHOICES: Record<UserRole, string[]> = {
  student: ['👦', '👧', '🧒', '🦊', '🦁', '🐼', '🐰', '🚀'],
  parent: ['👨‍👩‍👧', '👩', '👨', '👩‍👧', '👨‍👦', '🏡', '🌟', '💛'],
  teacher: ['👩‍🏫', '👨‍🏫', '🧑‍⚕️', '👩‍⚕️', '🎓', '📚', '🗣️', '✨'],
  superadmin: ['👑', '🛡️', '🧭', '⚙️', '🧑‍💻', '🏛️', '⭐', '🔐'],
};

interface ProfileModalCopy {
  title: string;
  close: string;
  tabProfile: string;
  tabEdit: string;
  tabDelete: string;
  loading: string;
  retry: string;
  statusActive: string;
  statusInactive: string;
  joinedLabel: string;
  emailLabel: string;
  phoneLabel: string;
  notProvided: string;
  gradeLabel: string;
  orgLabel: string;
  roleLabel: string;
  accountInfoHeading: string;
  roleDetailsHeading: Record<UserRole, string>;
  starsLabel: string;
  streakLabel: string;
  todayGoalLabel: string;
  totalExercisesLabel: string;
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
  editHeading: string;
  avatarLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  phonePlaceholder: string;
  gradePlaceholder: string;
  orgPlaceholder: string;
  readOnlyHint: string;
  passwordSectionTitle: string;
  passwordSectionHint: string;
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
  deleteHeading: string;
  deleteWarningTitle: string;
  deleteWarningBody: string;
  deleteBlockedTitle: string;
  deletePasswordLabel: string;
  deletePasswordPlaceholder: string;
  deletePasswordRequired: string;
  deleteConfirmButton: string;
  deleting: string;
  cancel: string;
  roles: Record<UserRole, string>;
}

const PROFILE_COPY: Record<AppLanguage, ProfileModalCopy> = {
  uz: {
    title: 'Mening profilim',
    close: 'Yopish',
    tabProfile: 'Profil',
    tabEdit: 'Tahrirlash',
    tabDelete: 'Hisobni o‘chirish',
    loading: 'Profil ma’lumotlari yuklanmoqda...',
    retry: 'Qayta yuklash',
    statusActive: 'Faol',
    statusInactive: 'Nofaol',
    joinedLabel: 'Ro‘yxatdan o‘tgan',
    emailLabel: 'Email manzil',
    phoneLabel: 'Telefon raqami',
    notProvided: 'Kiritilmagan',
    gradeLabel: 'Sinf',
    orgLabel: 'Muassasa / Maktab',
    roleLabel: 'Rol',
    accountInfoHeading: 'Asosiy ma’lumotlar',
    roleDetailsHeading: {
      student: 'O‘quvchi ko‘rsatkichlari va biriktiruvlar',
      parent: 'Ota-ona kabineti ma’lumotlari',
      teacher: 'Logoped / O‘qituvchi faoliyati',
      superadmin: 'SuperAdmin tizim ko‘rsatkichlari',
    },
    starsLabel: 'Yulduzlar',
    streakLabel: 'Kunlik seriya',
    todayGoalLabel: 'Bugungi maqsad',
    totalExercisesLabel: 'Jami mashqlar',
    assignmentsLabel: 'Vazifalar',
    assignedTeacherLabel: 'Biriktirilgan logoped / ustoz',
    noAssignedTeacher: 'Hozircha logoped biriktirilmagan',
    parentsLabel: 'Bog‘langan ota-onalar',
    noLinkedParents: 'Bog‘langan ota-onalar yo‘q',
    childrenLabel: 'Bog‘langan farzandlar',
    noLinkedChildren: 'Hozircha farzand qo‘shilmagan',
    studentsLabel: 'Biriktirilgan o‘quvchilar',
    noAssignedStudents: 'Hozircha o‘quvchilar biriktirilmagan',
    totalUsersLabel: 'Jami foydalanuvchilar',
    teachersLabel: 'Logopedlar',
    adminsLabel: 'Faol adminlar',
    editHeading: 'Profil ma’lumotlarini yangilash',
    avatarLabel: 'Avatar tanlang',
    nameLabel: 'To‘liq ism',
    namePlaceholder: 'Ismingizni kiriting',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'Masalan: 2-sinf',
    orgPlaceholder: 'Maktab yoki markaz nomi',
    readOnlyHint: 'Email va rol xavfsizlik sababli o‘zgartirilmaydi',
    passwordSectionTitle: 'Parolni yangilash (ixtiyoriy)',
    passwordSectionHint: 'Parolni o‘zgartirishni istasangiz, quyidagi maydonlarni to‘ldiring.',
    currentPasswordLabel: 'Joriy parol',
    newPasswordLabel: 'Yangi parol',
    confirmPasswordLabel: 'Yangi parolni tasdiqlang',
    passwordMismatchError: 'Yangi parol va tasdiqlash paroli mos kelmadi',
    passwordMinError: 'Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak',
    currentPasswordRequired: 'Parolni yangilash uchun joriy parolni kiriting',
    saveChanges: 'O‘zgarishlarni saqlash',
    saving: 'Saqlanmoqda...',
    savedSuccess: 'Profil ma’lumotlari muvaffaqiyatli yangilandi.',
    savedWithPasswordSuccess: 'Profil va parol muvaffaqiyatli yangilandi.',
    deleteHeading: 'Hisobni butunlay o‘chirish',
    deleteWarningTitle: 'Diqqat: Bu amalni orqaga qaytarib bo‘lmaydi',
    deleteWarningBody:
      'Hisobingiz o‘chirilganda profil ma’lumotlari, bog‘langan yozuvlar va faol sessiyalar butunlay o‘chiriladi hamda tizimdan chiqasiz.',
    deleteBlockedTitle: 'O‘chirish bloklangan',
    deletePasswordLabel: 'Tasdiqlash uchun joriy parolingizni kiriting',
    deletePasswordPlaceholder: 'Joriy parol',
    deletePasswordRequired: 'Hisobni o‘chirish uchun parolni kiriting',
    deleteConfirmButton: 'Hisobni butunlay o‘chirish',
    deleting: 'O‘chirilmoqda...',
    cancel: 'Bekor qilish',
    roles: {
      student: 'O‘quvchi',
      parent: 'Ota-ona',
      teacher: 'Logoped / O‘qituvchi',
      superadmin: 'SuperAdmin',
    },
  },
  ru: {
    title: 'Мой профиль',
    close: 'Закрыть',
    tabProfile: 'Профиль',
    tabEdit: 'Редактировать',
    tabDelete: 'Удалить аккаунт',
    loading: 'Загрузка данных профиля...',
    retry: 'Повторить',
    statusActive: 'Активен',
    statusInactive: 'Неактивен',
    joinedLabel: 'Регистрация',
    emailLabel: 'Email',
    phoneLabel: 'Телефон',
    notProvided: 'Не указан',
    gradeLabel: 'Класс',
    orgLabel: 'Учреждение / Школа',
    roleLabel: 'Роль',
    accountInfoHeading: 'Основные данные',
    roleDetailsHeading: {
      student: 'Показатели ученика и связи',
      parent: 'Данные кабинета родителя',
      teacher: 'Деятельность логопеда / педагога',
      superadmin: 'Сводка системы SuperAdmin',
    },
    starsLabel: 'Звёзды',
    streakLabel: 'Серия дней',
    todayGoalLabel: 'Цель сегодня',
    totalExercisesLabel: 'Всего упр.',
    assignmentsLabel: 'Задания',
    assignedTeacherLabel: 'Назначенный логопед / педагог',
    noAssignedTeacher: 'Логопед пока не назначен',
    parentsLabel: 'Связанные родители',
    noLinkedParents: 'Связанных родителей нет',
    childrenLabel: 'Связанные дети',
    noLinkedChildren: 'Дети пока не добавлены',
    studentsLabel: 'Закреплённые ученики',
    noAssignedStudents: 'Ученики пока не закреплены',
    totalUsersLabel: 'Всего пользователей',
    teachersLabel: 'Логопеды',
    adminsLabel: 'Активные админы',
    editHeading: 'Обновление профиля',
    avatarLabel: 'Выберите аватар',
    nameLabel: 'Полное имя',
    namePlaceholder: 'Введите ваше имя',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'Например: 2-класс',
    orgPlaceholder: 'Название школы или центра',
    readOnlyHint: 'Email и роль защищены от самостоятельного изменения',
    passwordSectionTitle: 'Смена пароля (необязательно)',
    passwordSectionHint: 'Заполните поля ниже, только если хотите изменить пароль.',
    currentPasswordLabel: 'Текущий пароль',
    newPasswordLabel: 'Новый пароль',
    confirmPasswordLabel: 'Подтвердите новый пароль',
    passwordMismatchError: 'Новый пароль и подтверждение не совпадают',
    passwordMinError: 'Новый пароль должен содержать минимум 6 символов',
    currentPasswordRequired: 'Введите текущий пароль для смены пароля',
    saveChanges: 'Сохранить изменения',
    saving: 'Сохранение...',
    savedSuccess: 'Данные профиля успешно обновлены.',
    savedWithPasswordSuccess: 'Профиль и пароль успешно обновлены.',
    deleteHeading: 'Удаление аккаунта навсегда',
    deleteWarningTitle: 'Внимание: это действие необратимо',
    deleteWarningBody:
      'При удалении аккаунта ваш профиль, связанные данные и активные сессии будут удалены без возможности восстановления.',
    deleteBlockedTitle: 'Удаление заблокировано',
    deletePasswordLabel: 'Введите текущий пароль для подтверждения',
    deletePasswordPlaceholder: 'Текущий пароль',
    deletePasswordRequired: 'Введите пароль для подтверждения удаления',
    deleteConfirmButton: 'Удалить аккаунт навсегда',
    deleting: 'Удаление...',
    cancel: 'Отмена',
    roles: {
      student: 'Ученик',
      parent: 'Родитель',
      teacher: 'Логопед / Педагог',
      superadmin: 'SuperAdmin',
    },
  },
  en: {
    title: 'My Profile',
    close: 'Close',
    tabProfile: 'Profile',
    tabEdit: 'Edit',
    tabDelete: 'Delete Account',
    loading: 'Loading profile details...',
    retry: 'Retry',
    statusActive: 'Active',
    statusInactive: 'Inactive',
    joinedLabel: 'Joined',
    emailLabel: 'Email address',
    phoneLabel: 'Phone number',
    notProvided: 'Not provided',
    gradeLabel: 'Grade',
    orgLabel: 'Organization / School',
    roleLabel: 'Role',
    accountInfoHeading: 'Account details',
    roleDetailsHeading: {
      student: 'Student metrics and connections',
      parent: 'Parent account overview',
      teacher: 'Speech therapist / Teacher overview',
      superadmin: 'SuperAdmin platform summary',
    },
    starsLabel: 'Stars',
    streakLabel: 'Day streak',
    todayGoalLabel: 'Today goal',
    totalExercisesLabel: 'Exercises',
    assignmentsLabel: 'Assignments',
    assignedTeacherLabel: 'Assigned therapist / teacher',
    noAssignedTeacher: 'No teacher assigned yet',
    parentsLabel: 'Linked parents',
    noLinkedParents: 'No linked parents',
    childrenLabel: 'Linked children',
    noLinkedChildren: 'No children linked yet',
    studentsLabel: 'Assigned students',
    noAssignedStudents: 'No students assigned yet',
    totalUsersLabel: 'Total users',
    teachersLabel: 'Therapists',
    adminsLabel: 'Active admins',
    editHeading: 'Update profile details',
    avatarLabel: 'Choose avatar',
    nameLabel: 'Full name',
    namePlaceholder: 'Enter full name',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'e.g. Grade 2',
    orgPlaceholder: 'School or clinic name',
    readOnlyHint: 'Email and role are locked for account security',
    passwordSectionTitle: 'Change password (optional)',
    passwordSectionHint: 'Fill these fields only if you want to set a new password.',
    currentPasswordLabel: 'Current password',
    newPasswordLabel: 'New password',
    confirmPasswordLabel: 'Confirm new password',
    passwordMismatchError: 'New password and confirmation do not match',
    passwordMinError: 'New password must be at least 6 characters',
    currentPasswordRequired: 'Enter your current password to change it',
    saveChanges: 'Save changes',
    saving: 'Saving...',
    savedSuccess: 'Profile details updated successfully.',
    savedWithPasswordSuccess: 'Profile and password updated successfully.',
    deleteHeading: 'Permanently delete account',
    deleteWarningTitle: 'Warning: This action cannot be undone',
    deleteWarningBody:
      'Deleting your account permanently removes your profile, linked records, and ends all active sessions immediately.',
    deleteBlockedTitle: 'Deletion unavailable',
    deletePasswordLabel: 'Enter your current password to confirm',
    deletePasswordPlaceholder: 'Current password',
    deletePasswordRequired: 'Please enter your password to confirm deletion',
    deleteConfirmButton: 'Delete account permanently',
    deleting: 'Deleting...',
    cancel: 'Cancel',
    roles: {
      student: 'Student',
      parent: 'Parent',
      teacher: 'Therapist / Teacher',
      superadmin: 'SuperAdmin',
    },
  },
  kaa: {
    title: 'Meniń profilim',
    close: 'Jabıw',
    tabProfile: 'Profil',
    tabEdit: 'Ózgertiw',
    tabDelete: 'Esaptı óshiriw',
    loading: 'Profil maǵlıwmatları júklenbekte...',
    retry: 'Qayta júklew',
    statusActive: 'Belsendi',
    statusInactive: 'Belsendi emes',
    joinedLabel: 'Dizimnen ótken',
    emailLabel: 'Email mánzili',
    phoneLabel: 'Telefon nomeri',
    notProvided: 'Kiritilmegen',
    gradeLabel: 'Sınıf',
    orgLabel: 'Mekeme / Mektep',
    roleLabel: 'Rol',
    accountInfoHeading: 'Tiykarǵı maǵlıwmatlar',
    roleDetailsHeading: {
      student: 'Oqıwshı kórsetkishleri hám baylanıslar',
      parent: 'Ata-ana kabineti maǵlıwmatları',
      teacher: 'Logoped / Muǵallim xızmeti',
      superadmin: 'SuperAdmin sistema kórsetkishleri',
    },
    starsLabel: 'Juldızlar',
    streakLabel: 'Kúnlik seriya',
    todayGoalLabel: 'Búgingi maqset',
    totalExercisesLabel: 'Jámi shınıǵıw',
    assignmentsLabel: 'Tapsırmalar',
    assignedTeacherLabel: 'Biriktirilgen logoped / ustaz',
    noAssignedTeacher: 'Házirshe logoped biriktirilmegen',
    parentsLabel: 'Baylanısqan ata-analar',
    noLinkedParents: 'Baylanısqan ata-analar joq',
    childrenLabel: 'Baylanısqan perzentler',
    noLinkedChildren: 'Házirshe perzent qosılmaǵan',
    studentsLabel: 'Biriktirilgen oqıwshılar',
    noAssignedStudents: 'Házirshe oqıwshılar biriktirilmegen',
    totalUsersLabel: 'Jámi paydalanıwshılar',
    teachersLabel: 'Logopedler',
    adminsLabel: 'Belsendi adminler',
    editHeading: 'Profil maǵlıwmatların jańalaw',
    avatarLabel: 'Avatar tańlań',
    nameLabel: 'Tolıq atı-familiya',
    namePlaceholder: 'Atıńızdı kiritiń',
    phonePlaceholder: '+998 90 123 45 67',
    gradePlaceholder: 'Mısalı: 2-sınıf',
    orgPlaceholder: 'Mektep yamasa oray atı',
    readOnlyHint: 'Email hám rol qáwipsizlik ushın ózgertilmeydi',
    passwordSectionTitle: 'Paroldı jańalaw (ıqtıyarlı)',
    passwordSectionHint: 'Paroldı ózgertpekshi bolsańız, tómendegi maydanlardı toltırıń.',
    currentPasswordLabel: 'Házirgi parol',
    newPasswordLabel: 'Jańa parol',
    confirmPasswordLabel: 'Jańa paroldı tastıyıqlań',
    passwordMismatchError: 'Jańa parol hám tastıyıqlaw paroli sáykes kelmedi',
    passwordMinError: 'Jańa parol keminde 6 belgiden ibarat bolıwı kerek',
    currentPasswordRequired: 'Paroldı ózgertiw ushın házirgi paroldı kiritiń',
    saveChanges: 'Ózgerislerdi saqlaw',
    saving: 'Saqlanbaqta...',
    savedSuccess: 'Profil maǵlıwmatları tabıslı jańalandı.',
    savedWithPasswordSuccess: 'Profil hám parol tabıslı jańalandı.',
    deleteHeading: 'Esaptı pútkilley óshiriw',
    deleteWarningTitle: 'Dıqqat: Bul háreketti artqa qaytarıp bolmaydı',
    deleteWarningBody:
      'Esabıńız óshirilgende profil maǵlıwmatları, baylanıslı jazıwlar hám belsendi sessiyalar pútkilley óshiriledi.',
    deleteBlockedTitle: 'Óshiriw bloklanǵan',
    deletePasswordLabel: 'Tastıyıqlaw ushın házirgi parolıńızdı kiritiń',
    deletePasswordPlaceholder: 'Házirgi parol',
    deletePasswordRequired: 'Esaptı óshiriw ushın paroldı kiritiń',
    deleteConfirmButton: 'Esaptı pútkilley óshiriw',
    deleting: 'Óshirilmekte...',
    cancel: 'Biykar etiw',
    roles: {
      student: 'Oqıwshı',
      parent: 'Ata-ana',
      teacher: 'Logoped / Muǵallim',
      superadmin: 'SuperAdmin',
    },
  },
};

function RelatedPersonRow({ person }: { person: ProfileRelatedPerson }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100 last:border-b-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm shrink-0">
          {person.avatar}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900 truncate">{person.name}</div>
          <div className="text-xs text-slate-500 truncate">
            {person.email}
            {person.phone ? ` · ${person.phone}` : ''}
          </div>
        </div>
      </div>
      {person.organization && (
        <span className="text-xs text-slate-500 shrink-0 max-w-[120px] truncate">
          {person.organization}
        </span>
      )}
    </div>
  );
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  currentUser,
  onClose,
  onProfileUpdated,
  onAccountDeleted,
}) => {
  const { lang } = useAppLanguage();
  const copy = PROFILE_COPY[lang] || PROFILE_COPY.uz;

  const [activeTab, setActiveTab] = useState<ProfileTab>('view');
  const [profileData, setProfileData] = useState<MyProfileResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Edit form state
  const [editName, setEditName] = useState(currentUser.name);
  const [editAvatar, setEditAvatar] = useState(currentUser.avatar);
  const [editPhone, setEditPhone] = useState(currentUser.phone || '');
  const [editOrganization, setEditOrganization] = useState(currentUser.organization || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);

  // Delete form state
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const hydrateEditForm = useCallback((u: User) => {
    setEditName(u.name || '');
    setEditAvatar(u.avatar || '👦');
    setEditPhone(u.phone || '');
    setEditOrganization(u.organization || '');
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
      const res = await fetchMyProfileApi();
      setProfileData(res);
      hydrateEditForm(res.user);
    } catch (err: any) {
      setLoadError(err?.message || 'Profil ma’lumotlarini yuklab bo‘lmadi');
    } finally {
      setLoading(false);
    }
  }, [hydrateEditForm]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('view');
    setDeletePassword('');
    setDeleteError(null);
    setEditError(null);
    setEditSuccess(null);
    hydrateEditForm(currentUser);
    void loadProfile();
  }, [isOpen, currentUser, hydrateEditForm, loadProfile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !deleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, saving, deleting, onClose]);

  if (!isOpen) return null;

  const displayedUser = profileData?.user || currentUser;
  const roleDetails = profileData?.roleDetails;
  const avatarChoices =
    ROLE_AVATAR_CHOICES[displayedUser.role] || ROLE_AVATAR_CHOICES.student;
  const isStudent = displayedUser.role === 'student';
  const canDelete = profileData ? profileData.canDeleteAccount : true;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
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
      const updated = await updateMyProfileApi({
        name: editName.trim(),
        avatar: editAvatar,
        phone: editPhone.trim(),
        organization: editOrganization.trim(),
        ...(newPassword.length > 0
          ? { currentPassword, newPassword }
          : {}),
      });
      setProfileData(updated);
      onProfileUpdated(updated.user);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setEditSuccess(
        updated.passwordUpdated
          ? copy.savedWithPasswordSuccess
          : copy.savedSuccess
      );
    } catch (err: any) {
      setEditError(err?.message || 'Profilni saqlashda xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);

    if (!canDelete) {
      setDeleteError(
        profileData?.deleteBlockedReason || copy.deleteBlockedTitle
      );
      return;
    }

    if (!deletePassword) {
      setDeleteError(copy.deletePasswordRequired);
      return;
    }

    setDeleting(true);
    try {
      await deleteMyAccountApi(deletePassword);
      onClose();
      onAccountDeleted();
    } catch (err: any) {
      setDeleteError(err?.message || 'Hisobni o‘chirishda xatolik yuz berdi');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-modal-title"
      onClick={() => {
        if (!saving && !deleting) onClose();
      }}
    >
      <div
        className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl shrink-0">
              {displayedUser.avatar}
            </div>
            <div className="min-w-0">
              <h2
                id="user-profile-modal-title"
                className="text-lg font-bold text-slate-900 truncate"
              >
                {displayedUser.name}
              </h2>
              <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="font-semibold text-slate-700">
                  {copy.roles[displayedUser.role]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[220px]">{displayedUser.email}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    displayedUser.status === 'active'
                      ? 'text-emerald-700 font-medium'
                      : 'text-rose-700 font-medium'
                  }
                >
                  {displayedUser.status === 'active'
                    ? copy.statusActive
                    : copy.statusInactive}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            id="user-profile-modal-close"
            onClick={onClose}
            disabled={saving || deleting}
            aria-label={copy.close}
            className="min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Navigation Tabs */}
        <div className="px-5 sm:px-6 pt-3.5 pb-2">
          <div
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl"
            role="tablist"
            aria-label={copy.title}
          >
            <button
              type="button"
              role="tab"
              id="profile-tab-view"
              aria-selected={activeTab === 'view'}
              onClick={() => setActiveTab('view')}
              className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'view'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">{copy.tabProfile}</span>
            </button>

            <button
              type="button"
              role="tab"
              id="profile-tab-edit"
              aria-selected={activeTab === 'edit'}
              onClick={() => {
                setActiveTab('edit');
                setEditError(null);
                setEditSuccess(null);
              }}
              className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'edit'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Pencil className="w-4 h-4 shrink-0" />
              <span className="truncate">{copy.tabEdit}</span>
            </button>

            <button
              type="button"
              role="tab"
              id="profile-tab-delete"
              aria-selected={activeTab === 'delete'}
              onClick={() => {
                setActiveTab('delete');
                setDeleteError(null);
              }}
              className={`min-h-[40px] px-2.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'delete'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-rose-700'
              }`}
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span className="truncate">{copy.tabDelete}</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-5">
          {loading && !profileData && (
            <div className="py-12 flex flex-col items-center justify-center gap-2.5 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
              <p className="text-sm font-medium">{copy.loading}</p>
            </div>
          )}

          {loadError && !profileData && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 space-y-3">
              <div className="flex items-start gap-2.5 text-sm font-medium">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadProfile()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-xs font-semibold text-rose-800 hover:bg-rose-100 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{copy.retry}</span>
              </button>
            </div>
          )}

          {/* TAB 1: VIEW ROLE-AWARE PROFILE */}
          {activeTab === 'view' && (!loading || profileData) && (
            <div className="space-y-5">
              {/* General Info */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-500">
                  {copy.accountInfoHeading}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
                  <div>
                    <div className="text-xs text-slate-500">{copy.emailLabel}</div>
                    <div className="text-sm font-semibold text-slate-900 break-all mt-0.5">
                      {displayedUser.email}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">{copy.phoneLabel}</div>
                    <div className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                      {displayedUser.phone || copy.notProvided}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">
                      {isStudent ? copy.gradeLabel : copy.orgLabel}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5">
                      {displayedUser.organization ||
                        (isStudent ? roleDetails?.student?.grade : '') ||
                        copy.notProvided}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">{copy.joinedLabel}</div>
                    <div className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                      {displayedUser.createdAt || '—'}
                    </div>
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-slate-200/70">
                    <div className="text-xs text-slate-500">
                      {lang === 'ru'
                        ? 'Язык речи и занятий'
                        : lang === 'en'
                          ? 'Bound speech therapy language'
                          : lang === 'kaa'
                            ? 'Бириктирилген сөйлеў тили'
                            : 'Biriktirilgan nutq tili'}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-0.5">
                      <div className="text-sm font-semibold text-slate-900">
                        {displayedUser.role === 'superadmin'
                          ? lang === 'ru'
                            ? 'Все 4 языка (O‘Z · РУ · EN · ҚҚ)'
                            : lang === 'en'
                              ? 'All 4 languages (O‘Z · РУ · EN · ҚҚ)'
                              : lang === 'kaa'
                                ? 'Барлық 4 тил (O‘Z · РУ · EN · ҚҚ)'
                                : 'Barcha 4 til (O‘Z · РУ · EN · ҚҚ)'
                          : `${getLanguageOption(displayedUser.preferredLang || lang).nativeName} · ${getLanguageOption(displayedUser.preferredLang || lang).shortCode}`}
                      </div>
                      {displayedUser.role !== 'superadmin' && (
                        <span className="text-[11px] text-slate-500">
                          {lang === 'ru'
                            ? 'Для смены языка выйдите из системы'
                            : lang === 'en'
                              ? 'Sign out to switch languages'
                              : lang === 'kaa'
                                ? 'Тилди өзгертиў ушын шығың'
                                : 'Tilni o‘zgartirish uchun tizimdan chiqing'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Role-Specific Section */}
              {roleDetails && (
                <section className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-500">
                    {copy.roleDetailsHeading[displayedUser.role]}
                  </h3>

                  {/* STUDENT */}
                  {roleDetails.student && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <div className="text-xs text-slate-500">{copy.starsLabel}</div>
                          <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                            {roleDetails.student.stars}
                          </div>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <div className="text-xs text-slate-500">{copy.streakLabel}</div>
                          <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                            {roleDetails.student.streakDays}
                          </div>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <div className="text-xs text-slate-500">{copy.todayGoalLabel}</div>
                          <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                            {roleDetails.student.todayExercisesDone}/{roleDetails.student.dailyGoal}
                          </div>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <div className="text-xs text-slate-500">{copy.assignmentsLabel}</div>
                          <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                            {roleDetails.student.completedAssignmentsCount}/
                            {roleDetails.student.assignmentsCount}
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-3 space-y-2">
                        <div className="text-xs font-semibold text-slate-500">
                          {copy.assignedTeacherLabel}
                        </div>
                        {roleDetails.student.assignedTeacher ? (
                          <RelatedPersonRow person={roleDetails.student.assignedTeacher} />
                        ) : (
                          <p className="text-sm text-slate-500">{copy.noAssignedTeacher}</p>
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-3 space-y-1">
                        <div className="text-xs font-semibold text-slate-500">
                          {copy.parentsLabel} ({roleDetails.student.parents.length})
                        </div>
                        {roleDetails.student.parents.length > 0 ? (
                          roleDetails.student.parents.map((p) => (
                            <RelatedPersonRow key={p.id} person={p} />
                          ))
                        ) : (
                          <p className="text-sm text-slate-500 py-1">{copy.noLinkedParents}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* PARENT */}
                  {roleDetails.parent && (
                    <div className="space-y-4">
                      <div className="border-t border-slate-100 pt-3 space-y-1">
                        <div className="text-xs font-semibold text-slate-500">
                          {copy.childrenLabel} ({roleDetails.parent.childrenCount})
                        </div>
                        {roleDetails.parent.children.length > 0 ? (
                          roleDetails.parent.children.map((child) => (
                            <RelatedPersonRow key={child.id} person={child} />
                          ))
                        ) : (
                          <p className="text-sm text-slate-500 py-1">{copy.noLinkedChildren}</p>
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-3 space-y-1">
                        <div className="text-xs font-semibold text-slate-500">
                          {copy.assignedTeacherLabel}
                        </div>
                        {roleDetails.parent.assignedTeacher ? (
                          <RelatedPersonRow person={roleDetails.parent.assignedTeacher} />
                        ) : (
                          <p className="text-sm text-slate-500 py-1">{copy.noAssignedTeacher}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TEACHER / LOGOPED */}
                  {roleDetails.teacher && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <div className="text-xs text-slate-500">{copy.studentsLabel}</div>
                          <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                            {roleDetails.teacher.studentsCount}
                          </div>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                          <div className="text-xs text-slate-500">{copy.parentsLabel}</div>
                          <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                            {roleDetails.teacher.parentsCount}
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-3 space-y-1">
                        <div className="text-xs font-semibold text-slate-500">
                          {copy.studentsLabel} ({roleDetails.teacher.studentsCount})
                        </div>
                        {roleDetails.teacher.students.length > 0 ? (
                          roleDetails.teacher.students.map((s) => (
                            <RelatedPersonRow key={s.id} person={s} />
                          ))
                        ) : (
                          <p className="text-sm text-slate-500 py-1">{copy.noAssignedStudents}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* SUPERADMIN */}
                  {roleDetails.superadmin && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                        <div className="text-xs text-slate-500">{copy.totalUsersLabel}</div>
                        <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                          {roleDetails.superadmin.totalUsers}
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                        <div className="text-xs text-slate-500">{copy.studentsLabel}</div>
                        <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                          {roleDetails.superadmin.studentsCount}
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                        <div className="text-xs text-slate-500">{copy.parentsLabel}</div>
                        <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                          {roleDetails.superadmin.parentsCount}
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                        <div className="text-xs text-slate-500">{copy.teachersLabel}</div>
                        <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                          {roleDetails.superadmin.teachersCount}
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                        <div className="text-xs text-slate-500">{copy.adminsLabel}</div>
                        <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                          {roleDetails.superadmin.activeSuperadminsCount}
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Quick action footer inside view tab */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>{copy.tabEdit}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: EDIT PROFILE */}
          {activeTab === 'edit' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {editError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}
              {editSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{editSuccess}</span>
                </div>
              )}

              {/* Avatar Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">
                  {copy.avatarLabel}
                </label>
                <div className="grid grid-cols-8 gap-1.5">
                  {avatarChoices.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setEditAvatar(emoji)}
                      aria-pressed={editAvatar === emoji}
                      className={`min-h-[44px] rounded-xl text-xl flex items-center justify-center border transition-all cursor-pointer ${
                        editAvatar === emoji
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="profile-edit-name"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    {copy.nameLabel}
                  </label>
                  <input
                    id="profile-edit-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder={copy.namePlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-edit-phone"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    {copy.phoneLabel}
                  </label>
                  <input
                    id="profile-edit-phone"
                    type="tel"
                    maxLength={40}
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder={copy.phonePlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-edit-org"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  {isStudent ? copy.gradeLabel : copy.orgLabel}
                </label>
                <input
                  id="profile-edit-org"
                  type="text"
                  maxLength={120}
                  value={editOrganization}
                  onChange={(e) => setEditOrganization(e.target.value)}
                  placeholder={isStudent ? copy.gradePlaceholder : copy.orgPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-500"
                />
              </div>

              {/* Read-only Email & Role reminder */}
              <div className="bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200/70 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-slate-800">{copy.emailLabel}:</strong>{' '}
                  {displayedUser.email}
                </span>
                <span className="text-slate-500">{copy.readOnlyHint}</span>
              </div>

              {/* Optional Password Change */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <KeyRound className="w-4 h-4 text-slate-500" />
                    <span>{copy.passwordSectionTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {showPasswords ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-500">{copy.passwordSectionHint}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    id="profile-current-password"
                    type={showPasswords ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder={copy.currentPasswordLabel}
                    autoComplete="current-password"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <input
                    id="profile-new-password"
                    type={showPasswords ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={copy.newPasswordLabel}
                    autoComplete="new-password"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <input
                    id="profile-confirm-password"
                    type={showPasswords ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={copy.confirmPasswordLabel}
                    autoComplete="new-password"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('view')}
                  disabled={saving}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  id="profile-save-btn"
                  disabled={saving}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{saving ? copy.saving : copy.saveChanges}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: DELETE ACCOUNT */}
          {activeTab === 'delete' && (
            <form onSubmit={handleDeleteAccount} className="space-y-4">
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  <span>
                    {canDelete ? copy.deleteWarningTitle : copy.deleteBlockedTitle}
                  </span>
                </div>
                <p className="text-sm text-rose-900/90 leading-relaxed">
                  {canDelete
                    ? copy.deleteWarningBody
                    : profileData?.deleteBlockedReason || copy.deleteWarningBody}
                </p>
              </div>

              {deleteError && (
                <div className="p-3.5 rounded-xl bg-rose-100/80 border border-rose-300 text-rose-900 text-sm font-medium flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{deleteError}</span>
                </div>
              )}

              {canDelete && (
                <div>
                  <label
                    htmlFor="profile-delete-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {copy.deletePasswordLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="profile-delete-password"
                      type={showDeletePassword ? 'text' : 'password'}
                      required
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder={copy.deletePasswordPlaceholder}
                      autoComplete="current-password"
                      className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-xl border border-rose-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-rose-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowDeletePassword((v) => !v)}
                      aria-label="Parolni ko‘rsatish"
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showDeletePassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('view')}
                  disabled={deleting}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  id="profile-delete-confirm-btn"
                  disabled={!canDelete || deleting}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  <span>{deleting ? copy.deleting : copy.deleteConfirmButton}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
