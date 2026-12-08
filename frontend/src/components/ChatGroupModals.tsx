/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  Check,
  Copy,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ChatGroupCandidate,
  ChatGroupSummary,
  GroupAudienceType,
  GroupAvatarColor,
  GroupGradeLevel,
  UserRole,
} from '../types';
import {
  addGroupMembersApi,
  createChatGroupApi,
  deleteChatGroupApi,
  fetchGroupCandidatesApi,
  joinChatGroupByCodeApi,
  leaveChatGroupApi,
  regenerateGroupInviteCodeApi,
  removeGroupMemberApi,
  updateChatGroupApi,
} from '../services/authApi';
import { AppLanguage } from '../i18n';
import { GroupAvatar, GroupAvatarPicker, resolveAutoGroupColor } from './GroupAvatar';

export const GROUP_AVATAR_OPTIONS = [
  '👥',
  '🌟',
  '🗣️',
  '🎯',
  '🌈',
  '📚',
  '🦁',
  '🦉',
  '👨‍👩‍👧',
  '💬',
  '🚀',
  '🎨',
];

export const GROUP_GRADE_OPTIONS: GroupGradeLevel[] = [
  'preschool',
  '1-sinf',
  '2-sinf',
  '3-sinf',
  '4-sinf',
  'mixed',
];

const GROUP_GRADE_LABELS: Record<AppLanguage, Record<GroupGradeLevel, string>> = {
  uz: {
    preschool: 'Maktabgacha',
    '1-sinf': '1-sinf',
    '2-sinf': '2-sinf',
    '3-sinf': '3-sinf',
    '4-sinf': '4-sinf',
    mixed: 'Aralash sinf',
  },
  ru: {
    preschool: 'Дошкольники',
    '1-sinf': '1 класс',
    '2-sinf': '2 класс',
    '3-sinf': '3 класс',
    '4-sinf': '4 класс',
    mixed: 'Смешанный',
  },
  en: {
    preschool: 'Preschool',
    '1-sinf': 'Grade 1',
    '2-sinf': 'Grade 2',
    '3-sinf': 'Grade 3',
    '4-sinf': 'Grade 4',
    mixed: 'Mixed grades',
  },
  kaa: {
    preschool: 'Мектепке шекемги',
    '1-sinf': '1-класс',
    '2-sinf': '2-класс',
    '3-sinf': '3-класс',
    '4-sinf': '4-класс',
    mixed: 'Аралас класс',
  },
};

export function getGroupGradeLabel(
  grade: GroupGradeLevel | undefined,
  lang: AppLanguage
): string {
  const safeGrade: GroupGradeLevel =
    grade && GROUP_GRADE_OPTIONS.includes(grade) ? grade : 'mixed';
  return GROUP_GRADE_LABELS[lang][safeGrade];
}

export const GROUP_UI_COPY: Record<
  AppLanguage,
  {
    createTitle: string;
    createSubtitle: string;
    groupNameLabel: string;
    groupNamePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    avatarLabel: string;
    audienceLabel: string;
    audienceStudents: string;
    audienceParents: string;
    audienceMixed: string;
    audienceStudentsDesc: string;
    audienceParentsDesc: string;
    audienceMixedDesc: string;
    announcementModeTitle: string;
    announcementModeDesc: string;
    initialMembersLabel: string;
    searchMembersPlaceholder: string;
    noCandidatesHint: string;
    createSubmit: string;
    cancel: string;
    joinTitle: string;
    joinSubtitle: string;
    inviteCodeLabel: string;
    inviteCodePlaceholder: string;
    joinSubmit: string;
    alreadyMemberNotice: string;
    manageTitle: string;
    settingsTab: string;
    membersTab: string;
    saveChanges: string;
    savedFeedback: string;
    inviteSectionTitle: string;
    copyCode: string;
    copyLink: string;
    copied: string;
    regenerateCode: string;
    regenerateHint: string;
    addMemberBtn: string;
    addSelectedBtn: string;
    noMoreCandidates: string;
    removeMember: string;
    leaveGroupBtn: string;
    leaveConfirmTitle: string;
    confirmYes: string;
    deleteGroupBtn: string;
    deleteConfirmTitle: string;
    roleAdmin: string;
    roleCreator: string;
    roleTeacher: string;
    roleParent: string;
    roleStudent: string;
    online: string;
    offline: string;
    membersCountLabel: string;
    linkedChildPrefix: string;
    creatorCannotLeave: string;
    gradeLabel: string;
    archiveGroupTitle: string;
    archiveGroupDesc: string;
    archivedGroupDesc: string;
    archiveBtn: string;
    restoreBtn: string;
    archivedStatusLabel: string;
  }
> = {
  uz: {
    createTitle: 'Yangi guruh ochish',
    createSubtitle: 'Bolalar, ota-onalar yoki aralash muloqot guruhini sozlang',
    groupNameLabel: 'Guruh nomi',
    groupNamePlaceholder: 'Masalan: R tovushi mashqlari',
    descriptionLabel: 'Guruh tavsifi',
    descriptionPlaceholder: 'Guruh maqsadi yoki dars jadvali haqida qisqacha...',
    avatarLabel: 'Guruh belgisi',
    audienceLabel: 'Guruh tarkibi',
    audienceStudents: 'Bolalar',
    audienceParents: 'Ota-onalar',
    audienceMixed: 'Aralash',
    audienceStudentsDesc: 'Faqat o‘quvchilar va logoped qatnashadi',
    audienceParentsDesc: 'Faqat ota-onalar va logoped qatnashadi',
    audienceMixedDesc: 'O‘quvchilar, ota-onalar va logoped birga',
    announcementModeTitle: 'Faqat e’lon rejimi',
    announcementModeDesc: 'Yoqilsa, guruhga faqat admin (logoped) xabar yoza oladi',
    initialMembersLabel: 'A’zolarni qo‘shish (ixtiyoriy)',
    searchMembersPlaceholder: 'Ism bo‘yicha qidirish...',
    noCandidatesHint: 'Mos foydalanuvchilar topilmadi. Guruh ochilgach taklif kodi ulashingiz mumkin.',
    createSubmit: 'Guruhni yaratish',
    cancel: 'Bekor qilish',
    joinTitle: 'Taklif kodi bilan qo‘shilish',
    joinSubtitle: 'Logoped yuborgan guruh kodini yoki taklif havolasini kiriting',
    inviteCodeLabel: 'Taklif kodi',
    inviteCodePlaceholder: 'Masalan: A7K9P2QX',
    joinSubmit: 'Guruhga qo‘shilish',
    alreadyMemberNotice: 'Siz allaqachon ushbu guruh a’zosisiz.',
    manageTitle: 'Guruh boshqaruvi',
    settingsTab: 'Sozlamalar',
    membersTab: 'A’zolar',
    saveChanges: 'O‘zgarishlarni saqlash',
    savedFeedback: 'Saqlandi',
    inviteSectionTitle: 'Taklif kodi va havola',
    copyCode: 'Kodni nusxalash',
    copyLink: 'Havolani nusxalash',
    copied: 'Nusxalandi',
    regenerateCode: 'Kodni yangilash',
    regenerateHint: 'Yangi kod yaratilsa, eski taklif kodi darhol bekor bo‘ladi.',
    addMemberBtn: 'A’zo qo‘shish',
    addSelectedBtn: 'Tanlanganlarni qo‘shish',
    noMoreCandidates: 'Qo‘shish uchun boshqa mos foydalanuvchi qolmadi.',
    removeMember: 'Chiqarish',
    leaveGroupBtn: 'Guruhdan chiqish',
    leaveConfirmTitle: 'Haqiqatan ham guruhdan chiqmoqchimisiz?',
    confirmYes: 'Ha, tasdiqlayman',
    deleteGroupBtn: 'Guruhni o‘chirish',
    deleteConfirmTitle: 'Guruh va barcha xabarlar butunlay o‘chiriladi. Davom etasizmi?',
    roleAdmin: 'Admin',
    roleCreator: 'Yaratuvchi',
    roleTeacher: 'Logoped',
    roleParent: 'Ota-ona',
    roleStudent: 'O‘quvchi',
    online: 'Onlayn',
    offline: 'Oflayn',
    membersCountLabel: 'a’zo',
    linkedChildPrefix: 'Farzand',
    creatorCannotLeave: 'Guruh yaratuvchisi guruhdan chiqa olmaydi.',
    gradeLabel: 'Sinf darajasi',
    archiveGroupTitle: 'Guruh holati',
    archiveGroupDesc: 'Arxivlangan guruh faol ro‘yxatdan yashiriladi va yozishmalar saqlanib qoladi.',
    archivedGroupDesc: 'Bu guruh hozir arxivda (faqat o‘qish). Istalgan vaqtda faol holatga qaytarishingiz mumkin.',
    archiveBtn: 'Guruhni arxivlash',
    restoreBtn: 'Arxivdan qaytarish',
    archivedStatusLabel: 'Arxivlangan',
  },
  ru: {
    createTitle: 'Создать группу',
    createSubtitle: 'Настройте группу для детей, родителей или смешанного общения',
    groupNameLabel: 'Название группы',
    groupNamePlaceholder: 'Например: Группа звука Р',
    descriptionLabel: 'Описание группы',
    descriptionPlaceholder: 'Кратко о целях группы или расписании...',
    avatarLabel: 'Значок группы',
    audienceLabel: 'Состав группы',
    audienceStudents: 'Дети',
    audienceParents: 'Родители',
    audienceMixed: 'Смешанная',
    audienceStudentsDesc: 'Только ученики и логопед',
    audienceParentsDesc: 'Только родители и логопед',
    audienceMixedDesc: 'Ученики, родители и логопед вместе',
    announcementModeTitle: 'Режим объявлений',
    announcementModeDesc: 'Если включено, писать в группу может только администратор',
    initialMembersLabel: 'Добавить участников (необязательно)',
    searchMembersPlaceholder: 'Поиск по имени...',
    noCandidatesHint: 'Подходящих пользователей нет. Вы сможете пригласить их по коду.',
    createSubmit: 'Создать группу',
    cancel: 'Отмена',
    joinTitle: 'Присоединиться по коду',
    joinSubtitle: 'Введите код приглашения или ссылку от логопеда',
    inviteCodeLabel: 'Код приглашения',
    inviteCodePlaceholder: 'Например: A7K9P2QX',
    joinSubmit: 'Войти в группу',
    alreadyMemberNotice: 'Вы уже состоите в этой группе.',
    manageTitle: 'Управление группой',
    settingsTab: 'Настройки',
    membersTab: 'Участники',
    saveChanges: 'Сохранить',
    savedFeedback: 'Сохранено',
    inviteSectionTitle: 'Код и ссылка приглашения',
    copyCode: 'Скопировать код',
    copyLink: 'Скопировать ссылку',
    copied: 'Скопировано',
    regenerateCode: 'Обновить код',
    regenerateHint: 'При обновлении старый код перестанет действовать.',
    addMemberBtn: 'Добавить',
    addSelectedBtn: 'Добавить выбранных',
    noMoreCandidates: 'Все подходящие пользователи уже в группе.',
    removeMember: 'Исключить',
    leaveGroupBtn: 'Покинуть группу',
    leaveConfirmTitle: 'Вы действительно хотите выйти из группы?',
    confirmYes: 'Да, подтвердить',
    deleteGroupBtn: 'Удалить группу',
    deleteConfirmTitle: 'Группа и все сообщения будут удалены безвозвратно. Продолжить?',
    roleAdmin: 'Админ',
    roleCreator: 'Создатель',
    roleTeacher: 'Логопед',
    roleParent: 'Родитель',
    roleStudent: 'Ученик',
    online: 'В сети',
    offline: 'Не в сети',
    membersCountLabel: 'участников',
    linkedChildPrefix: 'Ребёнок',
    creatorCannotLeave: 'Создатель группы не может её покинуть.',
    gradeLabel: 'Класс / уровень',
    archiveGroupTitle: 'Статус группы',
    archiveGroupDesc: 'Архивная группа скрывается из активного списка, а история сообщений сохраняется.',
    archivedGroupDesc: 'Эта группа сейчас в архиве (только чтение). Её можно вернуть в активные в любой момент.',
    archiveBtn: 'В архив',
    restoreBtn: 'Восстановить',
    archivedStatusLabel: 'В архиве',
  },
  en: {
    createTitle: 'Create New Group',
    createSubtitle: 'Set up a group for students, parents, or mixed collaboration',
    groupNameLabel: 'Group name',
    groupNamePlaceholder: 'e.g. R-Sound Practice Group',
    descriptionLabel: 'Description',
    descriptionPlaceholder: 'Short note about group goals or schedule...',
    avatarLabel: 'Group icon',
    audienceLabel: 'Group audience',
    audienceStudents: 'Students',
    audienceParents: 'Parents',
    audienceMixed: 'Mixed',
    audienceStudentsDesc: 'Only students and speech therapist',
    audienceParentsDesc: 'Only parents and speech therapist',
    audienceMixedDesc: 'Students, parents, and therapist together',
    announcementModeTitle: 'Announcement-only mode',
    announcementModeDesc: 'When enabled, only group admins can post messages',
    initialMembersLabel: 'Add initial members (optional)',
    searchMembersPlaceholder: 'Search by name...',
    noCandidatesHint: 'No matching contacts yet. You can share the invite code anytime.',
    createSubmit: 'Create Group',
    cancel: 'Cancel',
    joinTitle: 'Join with Invite Code',
    joinSubtitle: 'Enter the group code or invite link shared by your therapist',
    inviteCodeLabel: 'Invite code',
    inviteCodePlaceholder: 'e.g. A7K9P2QX',
    joinSubmit: 'Join Group',
    alreadyMemberNotice: 'You are already a member of this group.',
    manageTitle: 'Group Management',
    settingsTab: 'Settings',
    membersTab: 'Members',
    saveChanges: 'Save Changes',
    savedFeedback: 'Saved',
    inviteSectionTitle: 'Invite Code & Link',
    copyCode: 'Copy code',
    copyLink: 'Copy link',
    copied: 'Copied',
    regenerateCode: 'Regenerate',
    regenerateHint: 'Regenerating immediately invalidates the previous invite code.',
    addMemberBtn: 'Add members',
    addSelectedBtn: 'Add selected',
    noMoreCandidates: 'No additional eligible contacts available.',
    removeMember: 'Remove',
    leaveGroupBtn: 'Leave group',
    leaveConfirmTitle: 'Are you sure you want to leave this group?',
    confirmYes: 'Confirm',
    deleteGroupBtn: 'Delete group',
    deleteConfirmTitle: 'This permanently deletes the group and all messages. Continue?',
    roleAdmin: 'Admin',
    roleCreator: 'Creator',
    roleTeacher: 'Therapist',
    roleParent: 'Parent',
    roleStudent: 'Student',
    online: 'Online',
    offline: 'Offline',
    membersCountLabel: 'members',
    linkedChildPrefix: 'Child',
    creatorCannotLeave: 'The group creator cannot leave the group.',
    gradeLabel: 'Grade level',
    archiveGroupTitle: 'Group status',
    archiveGroupDesc: 'Archived groups move out of the active list while keeping full message history.',
    archivedGroupDesc: 'This group is archived (read-only). You can restore it to active status anytime.',
    archiveBtn: 'Archive group',
    restoreBtn: 'Restore group',
    archivedStatusLabel: 'Archived',
  },
  kaa: {
    createTitle: 'Жаңа топар ашыў',
    createSubtitle: 'Балалар, ата-аналар ямаса аралас сөйлесиў топарын сазлаң',
    groupNameLabel: 'Топар аты',
    groupNamePlaceholder: 'Мысалы: Р сеси шынығыўлары',
    descriptionLabel: 'Топар сыпатламасы',
    descriptionPlaceholder: 'Топар мақсети ямаса сабақ кестеси ҳаққында қысқаша...',
    avatarLabel: 'Топар белгиси',
    audienceLabel: 'Топар қурамы',
    audienceStudents: 'Балалар',
    audienceParents: 'Ата-аналар',
    audienceMixed: 'Аралас',
    audienceStudentsDesc: 'Тек оқыўшылар ҳәм логопед қатнасады',
    audienceParentsDesc: 'Тек ата-аналар ҳәм логопед қатнасады',
    audienceMixedDesc: 'Оқыўшылар, ата-аналар ҳәм логопед бирге',
    announcementModeTitle: 'Тек жәриялаў режими',
    announcementModeDesc: 'Қосылса, топарға тек админ (логопед) хабар жаза алады',
    initialMembersLabel: 'Ағзаларды қосыў (ықтыярлы)',
    searchMembersPlaceholder: 'Аты бойынша излеў...',
    noCandidatesHint: 'Сәйкес пайдаланыўшылар табылмады. Кейин усыныс коды арқалы шақырыўыңыз мүмкин.',
    createSubmit: 'Топар жаратыў',
    cancel: 'Бийкар етиў',
    joinTitle: 'Усыныс коды менен қосылыў',
    joinSubtitle: 'Логопед жиберген топар кодын ямаса силтемесин киргизиң',
    inviteCodeLabel: 'Усыныс коды',
    inviteCodePlaceholder: 'Мысалы: A7K9P2QX',
    joinSubmit: 'Топарға қосылыў',
    alreadyMemberNotice: 'Сиз әллеқашан усы топар ағзасысыз.',
    manageTitle: 'Топар басқарыўы',
    settingsTab: 'Сазламалар',
    membersTab: 'Ағзалар',
    saveChanges: 'Өзгерислерди сақлаў',
    savedFeedback: 'Сақланды',
    inviteSectionTitle: 'Усыныс коды ҳәм силтеме',
    copyCode: 'Кодты көшириў',
    copyLink: 'Силтемени көшириў',
    copied: 'Көширилди',
    regenerateCode: 'Кодты жаңалаў',
    regenerateHint: 'Жаңа код жаратылса, ески код дәрҳал бийкар болады.',
    addMemberBtn: 'Ағза қосыў',
    addSelectedBtn: 'Таңланғанларды қосыў',
    noMoreCandidates: 'Қосыў ушын басқа сәйкес пайдаланыўшы қалмады.',
    removeMember: 'Шығарыў',
    leaveGroupBtn: 'Топардан шығыў',
    leaveConfirmTitle: 'Шынымен де топардан шықпақшысыз ба?',
    confirmYes: 'Аўа, тастыйықлайман',
    deleteGroupBtn: 'Топарды өшириў',
    deleteConfirmTitle: 'Топар ҳәм барлық хабарлар пүткиллей өшириледи. Даўам етесиз бе?',
    roleAdmin: 'Админ',
    roleCreator: 'Жаратыўшы',
    roleTeacher: 'Логопед',
    roleParent: 'Ата-ана',
    roleStudent: 'Оқыўшы',
    online: 'Онлайн',
    offline: 'Офлайн',
    membersCountLabel: 'ағза',
    linkedChildPrefix: 'Перзент',
    creatorCannotLeave: 'Топар жаратыўшысы топардан шыға алмайды.',
    gradeLabel: 'Класс дәрежеси',
    archiveGroupTitle: 'Топар жағдайы',
    archiveGroupDesc: 'Архивленген топар белсенди дизимнен жасырылады, бирақ хабарлар тарийхы сақланады.',
    archivedGroupDesc: 'Бул топар ҳәзир архивте (тек оқыў). Қәлеген ўақытта белсенди жағдайға қайтарыўыңыз мүмкин.',
    archiveBtn: 'Топарды архивлеў',
    restoreBtn: 'Архивтен қайтарыў',
    archivedStatusLabel: 'Архивленген',
  },
};

function getRoleText(role: UserRole, c: (typeof GROUP_UI_COPY)['uz']): string {
  if (role === 'teacher') return c.roleTeacher;
  if (role === 'parent') return c.roleParent;
  if (role === 'superadmin') return c.roleAdmin;
  return c.roleStudent;
}

export function extractInviteCode(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('joinGroup=')) {
      const url = new URL(trimmed.startsWith('http') ? trimmed : `https://example.com/?${trimmed}`);
      const fromParam = url.searchParams.get('joinGroup');
      if (fromParam) return fromParam.trim().toUpperCase();
    }
  } catch {
    // fallback to regex
  }
  const match = trimmed.match(/joinGroup=([A-Za-z0-9]+)/i);
  if (match && match[1]) return match[1].toUpperCase();
  return trimmed.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

/* ==================== 1. CREATE GROUP MODAL ==================== */

interface CreateGroupModalProps {
  isOpen: boolean;
  lang: AppLanguage;
  onClose: () => void;
  onCreated: (group: ChatGroupSummary) => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  lang,
  onClose,
  onCreated,
}) => {
  const c = GROUP_UI_COPY[lang];
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [avatarEmoji, setAvatarEmoji] = useState('initials');
  const [avatarColor, setAvatarColor] = useState<GroupAvatarColor>('emerald');
  const [audienceType, setAudienceType] = useState<GroupAudienceType>('students');
  const [grade, setGrade] = useState<GroupGradeLevel>('1-sinf');
  const [onlyAdminsCanPost, setOnlyAdminsCanPost] = useState(false);
  const [candidates, setCandidates] = useState<ChatGroupCandidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoadingCandidates(true);
    setErrorMsg(null);
    fetchGroupCandidatesApi(audienceType)
      .then((list) => {
        if (cancelled) return;
        setCandidates(list);
        const validSet = new Set(list.map((u) => u.id));
        setSelectedIds((prev) => prev.filter((id) => validSet.has(id)));
      })
      .catch(() => {
        if (!cancelled) setCandidates([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCandidates(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, audienceType]);

  const filteredCandidates = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (cand) =>
        cand.name.toLowerCase().includes(q) ||
        (cand.linkedStudentName || '').toLowerCase().includes(q)
    );
  }, [candidates, memberSearch]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const created = await createChatGroupApi({
        name: cleanName,
        description: description.trim(),
        avatarEmoji,
        avatarColor,
        audienceType,
        grade,
        onlyAdminsCanPost,
        memberIds: selectedIds,
      });
      setName('');
      setDescription('');
      setGrade('1-sinf');
      setSelectedIds([]);
      setOnlyAdminsCanPost(false);
      onCreated(created);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-group-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="create-group-title"
              className="font-display font-extrabold text-base sm:text-lg text-slate-900 truncate"
            >
              {c.createTitle}
            </h2>
            <p className="text-xs text-slate-500 truncate">{c.createSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer shrink-0"
            aria-label={c.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Audience Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">{c.audienceLabel}</label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(['students', 'parents', 'mixed'] as GroupAudienceType[]).map((aud) => {
                const active = audienceType === aud;
                const label =
                  aud === 'students'
                    ? c.audienceStudents
                    : aud === 'parents'
                      ? c.audienceParents
                      : c.audienceMixed;
                return (
                  <button
                    key={aud}
                    type="button"
                    onClick={() => {
                      setAudienceType(aud);
                      setAvatarColor(
                        aud === 'students' ? 'emerald' : aud === 'parents' ? 'indigo' : 'amber'
                      );
                    }}
                    className={`min-h-[40px] px-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? aud === 'students'
                          ? 'bg-white text-emerald-700 shadow-2xs'
                          : aud === 'parents'
                            ? 'bg-white text-indigo-700 shadow-2xs'
                            : 'bg-white text-amber-800 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500">
              {audienceType === 'students'
                ? c.audienceStudentsDesc
                : audienceType === 'parents'
                  ? c.audienceParentsDesc
                  : c.audienceMixedDesc}
            </p>
          </div>

          {/* Grade Level Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">{c.gradeLabel}</label>
            <div className="grid grid-cols-3 gap-1.5">
              {GROUP_GRADE_OPTIONS.map((gOpt) => {
                const active = grade === gOpt;
                return (
                  <button
                    key={gOpt}
                    type="button"
                    onClick={() => setGrade(gOpt)}
                    className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-bold whitespace-nowrap truncate transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {getGroupGradeLabel(gOpt, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Description */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="grp-name-input" className="text-xs font-bold text-slate-700 block">
                {c.groupNameLabel}
              </label>
              <input
                id="grp-name-input"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={c.groupNamePlaceholder}
                className="w-full h-11 px-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="grp-desc-input" className="text-xs font-bold text-slate-700 block">
                {c.descriptionLabel}
              </label>
              <textarea
                id="grp-desc-input"
                rows={2}
                maxLength={300}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={c.descriptionPlaceholder}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              />
            </div>
          </div>

          {/* Colorful Avatar & Icon Picker */}
          <GroupAvatarPicker
            name={name}
            avatarEmoji={avatarEmoji}
            avatarColor={avatarColor}
            audienceType={audienceType}
            lang={lang}
            onChange={({ avatarEmoji: nextEmoji, avatarColor: nextColor }) => {
              setAvatarEmoji(nextEmoji);
              setAvatarColor(nextColor);
            }}
          />

          {/* Announcement-only toggle */}
          <label className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div className="flex items-start gap-2.5 min-w-0">
              <Megaphone className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-900 block">
                  {c.announcementModeTitle}
                </span>
                <span className="text-[11px] text-slate-500 block leading-relaxed">
                  {c.announcementModeDesc}
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={onlyAdminsCanPost}
              onChange={(e) => setOnlyAdminsCanPost(e.target.checked)}
              className="w-4 h-4 mt-1 accent-indigo-600 shrink-0 cursor-pointer"
            />
          </label>

          {/* Initial Members Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">{c.initialMembersLabel}</span>
              <span className="text-[11px] font-bold text-indigo-700 tabular-nums">
                {selectedIds.length} / {candidates.length}
              </span>
            </div>

            {candidates.length > 0 && (
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder={c.searchMembersPlaceholder}
                  className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            )}

            <div className="max-h-44 overflow-y-auto rounded-2xl border border-slate-200 divide-y divide-slate-100 bg-white">
              {loadingCandidates ? (
                <div className="p-5 flex justify-center text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              ) : filteredCandidates.length === 0 ? (
                <p className="p-4 text-[11px] text-slate-500 text-center leading-relaxed">
                  {c.noCandidatesHint}
                </p>
              ) : (
                filteredCandidates.map((cand) => {
                  const checked = selectedIds.includes(cand.id);
                  return (
                    <label
                      key={cand.id}
                      className={`px-3 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition-colors ${
                        checked ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm shrink-0">
                          {cand.avatar}
                        </span>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-900 truncate block">
                            {cand.name}
                          </span>
                          <span className="text-[11px] text-slate-500 truncate block">
                            {getRoleText(cand.role, c)}
                            {cand.linkedStudentName
                              ? ` · ${c.linkedChildPrefix}: ${cand.linkedStudentName}`
                              : ''}
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(cand.id)}
                        className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
                      />
                    </label>
                  );
                })
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {c.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || name.trim().length < 2}
              className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{c.createSubmit}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== 2. JOIN GROUP BY CODE MODAL ==================== */

interface JoinGroupModalProps {
  isOpen: boolean;
  lang: AppLanguage;
  initialCode?: string;
  onClose: () => void;
  onJoined: (group: ChatGroupSummary) => void;
}

export const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  isOpen,
  lang,
  initialCode = '',
  onClose,
  onJoined,
}) => {
  const c = GROUP_UI_COPY[lang];
  const [codeInput, setCodeInput] = useState(initialCode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && initialCode) {
      setCodeInput(initialCode);
    }
  }, [isOpen, initialCode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = extractInviteCode(codeInput);
    if (cleanCode.length < 4) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await joinChatGroupByCodeApi(cleanCode);
      setCodeInput('');
      onJoined(res.group);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Kod noto‘g‘ri');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-group-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="join-group-title"
                className="font-display font-extrabold text-base text-slate-900 truncate"
              >
                {c.joinTitle}
              </h2>
              <p className="text-xs text-slate-500 truncate">{c.joinSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer shrink-0"
            aria-label={c.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="join-code-input" className="text-xs font-bold text-slate-700 block">
              {c.inviteCodeLabel}
            </label>
            <input
              id="join-code-input"
              type="text"
              required
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder={c.inviteCodePlaceholder}
              className="w-full h-11 px-3.5 text-sm font-mono tracking-wider uppercase bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {c.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || extractInviteCode(codeInput).length < 4}
              className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>{c.joinSubmit}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== 3. GROUP MANAGEMENT SIDE PANEL / DRAWER ==================== */

interface GroupManagementDrawerProps {
  group: ChatGroupSummary | null;
  currentUserId: string;
  lang: AppLanguage;
  variant?: 'drawer' | 'docked';
  onClose: () => void;
  onGroupUpdated: (updated: ChatGroupSummary) => void;
  onGroupRemovedOrLeft: (groupId: string) => void;
}

export const GroupManagementDrawer: React.FC<GroupManagementDrawerProps> = ({
  group,
  currentUserId,
  lang,
  variant = 'drawer',
  onClose,
  onGroupUpdated,
  onGroupRemovedOrLeft,
}) => {
  const c = GROUP_UI_COPY[lang];
  const [activeTab, setActiveTab] = useState<'members' | 'settings'>('members');
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editEmoji, setEditEmoji] = useState('initials');
  const [editColor, setEditColor] = useState<GroupAvatarColor>('indigo');
  const [editGrade, setEditGrade] = useState<GroupGradeLevel>('mixed');
  const [editOnlyAdmins, setEditOnlyAdmins] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isTogglingAnnouncement, setIsTogglingAnnouncement] = useState(false);
  const [isTogglingArchive, setIsTogglingArchive] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedState, setCopiedState] = useState<'code' | 'link' | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Add members state
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [candidates, setCandidates] = useState<ChatGroupCandidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);
  const [candidateSearch, setCandidateSearch] = useState('');
  const [isAddingMembers, setIsAddingMembers] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Inline confirm states
  const [confirmAction, setConfirmAction] = useState<'leave' | 'delete' | null>(null);
  const [isExecutingDanger, setIsExecutingDanger] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!group) return;
    setEditName(group.name);
    setEditDesc(group.description || '');
    setEditEmoji(group.avatarEmoji || 'initials');
    setEditColor(group.avatarColor || resolveAutoGroupColor(group.name, group.audienceType));
    setEditGrade(group.grade || 'mixed');
    setEditOnlyAdmins(group.onlyAdminsCanPost);
    setErrorMsg(null);
    setConfirmAction(null);
    setShowAddPicker(false);
    setSelectedToAdd([]);
    setActiveTab('members');
  }, [group?.id]);

  useEffect(() => {
    if (!group) return;
    setEditName(group.name);
    setEditDesc(group.description || '');
    setEditEmoji(group.avatarEmoji || 'initials');
    setEditColor(group.avatarColor || resolveAutoGroupColor(group.name, group.audienceType));
    setEditGrade(group.grade || 'mixed');
    setEditOnlyAdmins(group.onlyAdminsCanPost);
  }, [
    group?.name,
    group?.description,
    group?.avatarEmoji,
    group?.avatarColor,
    group?.grade,
    group?.onlyAdminsCanPost,
  ]);

  useEffect(() => {
    if (!group || !group.isAdmin || !showAddPicker) return;
    let cancelled = false;
    setLoadingCandidates(true);
    fetchGroupCandidatesApi(group.audienceType)
      .then((list) => {
        if (!cancelled) setCandidates(list);
      })
      .catch(() => {
        if (!cancelled) setCandidates([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCandidates(false);
      });
    return () => {
      cancelled = true;
    };
  }, [group?.id, group?.audienceType, group?.isAdmin, showAddPicker]);

  const addableCandidates = useMemo(() => {
    if (!group) return [];
    const existingSet = new Set(group.memberIds);
    const q = candidateSearch.trim().toLowerCase();
    return candidates.filter((cand) => {
      if (existingSet.has(cand.id)) return false;
      if (!q) return true;
      return (
        cand.name.toLowerCase().includes(q) ||
        (cand.linkedStudentName || '').toLowerCase().includes(q)
      );
    });
  }, [candidates, group, candidateSearch]);

  if (!group) return null;

  const audienceLabel =
    group.audienceType === 'students'
      ? c.audienceStudents
      : group.audienceType === 'parents'
        ? c.audienceParents
        : c.audienceMixed;

  const audienceAccentText =
    group.audienceType === 'students'
      ? 'text-emerald-700'
      : group.audienceType === 'parents'
        ? 'text-indigo-700'
        : 'text-amber-800';

  const handleQuickToggleAnnouncement = async () => {
    if (!group.isAdmin || isTogglingAnnouncement) return;
    const nextValue = !group.onlyAdminsCanPost;
    setIsTogglingAnnouncement(true);
    setErrorMsg(null);
    try {
      const updated = await updateChatGroupApi(group.id, {
        onlyAdminsCanPost: nextValue,
      });
      setEditOnlyAdmins(updated.onlyAdminsCanPost);
      onGroupUpdated(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘zgartirib bo‘lmadi');
    } finally {
      setIsTogglingAnnouncement(false);
    }
  };

  const handleToggleArchive = async () => {
    if (!group.isAdmin || isTogglingArchive) return;
    setIsTogglingArchive(true);
    setErrorMsg(null);
    try {
      const updated = await updateChatGroupApi(group.id, {
        isArchived: !group.isArchived,
      });
      onGroupUpdated(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'O‘zgartirib bo‘lmadi');
    } finally {
      setIsTogglingArchive(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!group.isAdmin || editName.trim().length < 2) return;
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const updated = await updateChatGroupApi(group.id, {
        name: editName.trim(),
        description: editDesc.trim(),
        avatarEmoji: editEmoji,
        avatarColor: editColor,
        grade: editGrade,
        onlyAdminsCanPost: editOnlyAdmins,
      });
      onGroupUpdated(updated);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Saqlab bo‘lmadi');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = async (mode: 'code' | 'link') => {
    if (!group.inviteCode) return;
    const text =
      mode === 'code'
        ? group.inviteCode
        : `${window.location.origin}${window.location.pathname}?joinGroup=${encodeURIComponent(
            group.inviteCode
          )}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(mode);
      window.setTimeout(() => setCopiedState(null), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleRegenerateCode = async () => {
    if (!group.isAdmin) return;
    setIsRegenerating(true);
    setErrorMsg(null);
    try {
      const res = await regenerateGroupInviteCodeApi(group.id);
      onGroupUpdated({ ...group, inviteCode: res.inviteCode });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Kodni yangilab bo‘lmadi');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleAddSelectedMembers = async () => {
    if (!group.isAdmin || selectedToAdd.length === 0) return;
    setIsAddingMembers(true);
    setErrorMsg(null);
    try {
      const updated = await addGroupMembersApi(group.id, selectedToAdd);
      onGroupUpdated(updated);
      setSelectedToAdd([]);
      setShowAddPicker(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'A’zo qo‘shib bo‘lmadi');
    } finally {
      setIsAddingMembers(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!group.isAdmin) return;
    setRemovingId(memberId);
    setErrorMsg(null);
    try {
      const updated = await removeGroupMemberApi(group.id, memberId);
      onGroupUpdated(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'A’zoni chiqarib bo‘lmadi');
    } finally {
      setRemovingId(null);
    }
  };

  const handleExecuteDanger = async () => {
    if (!confirmAction) return;
    setIsExecutingDanger(true);
    setErrorMsg(null);
    try {
      if (confirmAction === 'leave') {
        await leaveChatGroupApi(group.id);
      } else {
        await deleteChatGroupApi(group.id);
      }
      onGroupRemovedOrLeft(group.id);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Amalni bajarib bo‘lmadi');
      setConfirmAction(null);
    } finally {
      setIsExecutingDanger(false);
    }
  };

  const panelContent = (
    <div
      className={
        variant === 'docked'
          ? 'bg-slate-50/70 h-full min-h-0 border-l border-slate-200 flex flex-col'
          : 'bg-white w-full max-w-md h-full border-l border-slate-200 shadow-2xl flex flex-col'
      }
    >
      {/* Side Panel Header */}
      <div className="px-4 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <GroupAvatar
            name={group.name}
            avatarEmoji={group.avatarEmoji}
            avatarColor={group.avatarColor}
            audienceType={group.audienceType}
            size="md"
          />
          <div className="min-w-0">
            <h2
              id="group-manage-title"
              className="font-display font-extrabold text-sm text-slate-900 truncate"
            >
              {c.manageTitle}
            </h2>
            <p className="text-[11px] text-slate-500 truncate tabular-nums">
              <span className={`font-bold ${audienceAccentText}`}>{audienceLabel}</span>
              <span> · </span>
              <span>{getGroupGradeLabel(group.grade, lang)}</span>
              <span> · </span>
              <span>
                {group.memberCount} {c.membersCountLabel}
              </span>
              {group.isArchived ? (
                <>
                  <span> · </span>
                  <span className="text-slate-700 font-semibold">{c.archivedStatusLabel}</span>
                </>
              ) : (
                group.onlineCount > 0 && (
                  <>
                    <span> · </span>
                    <span className="text-emerald-600 font-semibold">
                      {group.onlineCount} {c.online.toLowerCase()}
                    </span>
                  </>
                )
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer shrink-0"
          aria-label={c.cancel}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Visual Admin Strip: Instant Announcement Toggle + Invite Code */}
      {group.isAdmin && (
        <div className="px-4 py-3 bg-white border-b border-slate-200/80 space-y-2.5">
          {/* Quick Announcement Switch */}
          <button
            type="button"
            onClick={handleQuickToggleAnnouncement}
            disabled={isTogglingAnnouncement}
            className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer disabled:opacity-60 ${
              group.onlyAdminsCanPost
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Megaphone
                className={`w-4 h-4 shrink-0 ${
                  group.onlyAdminsCanPost ? 'text-amber-700' : 'text-slate-500'
                }`}
              />
              <span className="text-xs font-bold truncate">{c.announcementModeTitle}</span>
            </div>
            <span
              className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                group.onlyAdminsCanPost ? 'bg-amber-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-2xs block" />
            </span>
          </button>

          {/* Compact Invite Code Strip */}
          {group.inviteCode && (
            <div className="flex items-center gap-1.5">
              <div className="flex-1 min-w-0 h-9 px-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <KeyRound className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="font-mono text-xs font-extrabold tracking-widest text-slate-900 select-all truncate tabular-nums">
                  {group.inviteCode}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('code')}
                title={c.copyCode}
                className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                {copiedState === 'code' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleCopy('link')}
                title={c.copyLink}
                className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                {copiedState === 'link' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Admin Tabs (Members vs Settings) */}
      {group.isAdmin && (
        <div className="px-4 pt-3 pb-2 bg-white border-b border-slate-200/70">
          <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className={`h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap tabular-nums cursor-pointer transition-colors ${
                activeTab === 'members'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>
                {c.membersTab} ({group.memberCount})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'settings'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{c.settingsTab}</span>
            </button>
          </div>
        </div>
      )}

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* SETTINGS TAB (Admin only) */}
        {group.isAdmin && activeTab === 'settings' && (
          <>
            <form onSubmit={handleSaveSettings} className="space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="edit-grp-name" className="text-xs font-bold text-slate-700 block">
                  {c.groupNameLabel}
                </label>
                <input
                  id="edit-grp-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 px-3 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-grp-desc" className="text-xs font-bold text-slate-700 block">
                  {c.descriptionLabel}
                </label>
                <textarea
                  id="edit-grp-desc"
                  rows={3}
                  maxLength={300}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder={c.descriptionPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{c.gradeLabel}</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {GROUP_GRADE_OPTIONS.map((gOpt) => {
                    const active = editGrade === gOpt;
                    return (
                      <button
                        key={gOpt}
                        type="button"
                        onClick={() => setEditGrade(gOpt)}
                        className={`min-h-[36px] px-2 rounded-xl border text-[11px] font-bold whitespace-nowrap truncate transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {getGroupGradeLabel(gOpt, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <GroupAvatarPicker
                name={editName || group.name}
                avatarEmoji={editEmoji}
                avatarColor={editColor}
                audienceType={group.audienceType}
                lang={lang}
                onChange={({ avatarEmoji: nextEmoji, avatarColor: nextColor }) => {
                  setEditEmoji(nextEmoji);
                  setEditColor(nextColor);
                }}
              />

              <button
                type="submit"
                disabled={isSaving || editName.trim().length < 2}
                className="w-full h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : savedNotice ? (
                  <Check className="w-4 h-4" />
                ) : null}
                <span>{savedNotice ? c.savedFeedback : c.saveChanges}</span>
              </button>
            </form>

            {/* Archive / Restore Group Control */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
                  {group.isArchived ? (
                    <ArchiveRestore className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Archive className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  {c.archiveGroupTitle}
                </span>
                {group.isArchived && (
                  <span className="text-[11px] font-bold text-slate-600">
                    {c.archivedStatusLabel}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {group.isArchived ? c.archivedGroupDesc : c.archiveGroupDesc}
              </p>
              <button
                type="button"
                onClick={handleToggleArchive}
                disabled={isTogglingArchive}
                className={`w-full h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50 ${
                  group.isArchived
                    ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                {isTogglingArchive ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : group.isArchived ? (
                  <ArchiveRestore className="w-3.5 h-3.5" />
                ) : (
                  <Archive className="w-3.5 h-3.5" />
                )}
                <span>{group.isArchived ? c.restoreBtn : c.archiveBtn}</span>
              </button>
            </div>

            {/* Regenerate Invite Code Box */}
            {group.inviteCode && (
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                    {c.inviteSectionTitle}
                  </span>
                  <button
                    type="button"
                    onClick={handleRegenerateCode}
                    disabled={isRegenerating}
                    className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${isRegenerating ? 'animate-spin' : ''}`} />
                    <span>{c.regenerateCode}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">{c.regenerateHint}</p>
              </div>
            )}
          </>
        )}

        {/* MEMBERS TAB (or default view for non-admins) */}
        {(!group.isAdmin || activeTab === 'members') && (
          <div className="space-y-3.5">
            {group.description && (
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
                {group.description}
              </div>
            )}

            {/* Add Members CTA for Admin */}
            {group.isAdmin && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowAddPicker((prev) => !prev)}
                  className="w-full h-10 px-3.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{c.addMemberBtn}</span>
                </button>

                {showAddPicker && (
                  <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={candidateSearch}
                        onChange={(e) => setCandidateSearch(e.target.value)}
                        placeholder={c.searchMembersPlaceholder}
                        className="w-full h-9 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                      />
                    </div>

                    <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
                      {loadingCandidates ? (
                        <div className="p-4 flex justify-center text-slate-400">
                          <Loader2 className="w-4 h-4 animate-spin" />
                        </div>
                      ) : addableCandidates.length === 0 ? (
                        <p className="p-3 text-[11px] text-slate-500 text-center">
                          {c.noMoreCandidates}
                        </p>
                      ) : (
                        addableCandidates.map((cand) => {
                          const checked = selectedToAdd.includes(cand.id);
                          return (
                            <label
                              key={cand.id}
                              className="px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-base shrink-0">{cand.avatar}</span>
                                <div className="min-w-0">
                                  <span className="text-xs font-bold text-slate-900 truncate block">
                                    {cand.name}
                                  </span>
                                  <span className="text-[11px] text-slate-500 truncate block">
                                    {getRoleText(cand.role, c)}
                                    {cand.linkedStudentName ? ` · ${cand.linkedStudentName}` : ''}
                                  </span>
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setSelectedToAdd((prev) =>
                                    prev.includes(cand.id)
                                      ? prev.filter((x) => x !== cand.id)
                                      : [...prev, cand.id]
                                  )
                                }
                                className="w-4 h-4 accent-indigo-600 cursor-pointer shrink-0"
                              />
                            </label>
                          );
                        })
                      )}
                    </div>

                    {selectedToAdd.length > 0 && (
                      <button
                        type="button"
                        onClick={handleAddSelectedMembers}
                        disabled={isAddingMembers}
                        className="w-full h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 tabular-nums"
                      >
                        {isAddingMembers && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>
                          {c.addSelectedBtn} ({selectedToAdd.length})
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Current Members List */}
            <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 bg-white overflow-hidden">
              {group.members.map((member) => {
                const isSelf = member.userId === currentUserId;
                const canRemove = group.isAdmin && !member.isCreator && !isSelf;

                return (
                  <div
                    key={member.userId}
                    className="px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm shrink-0">
                        {member.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {member.name}
                          </span>
                          {member.isAdmin && (
                            <Shield className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">
                          {member.isCreator
                            ? `${getRoleText(member.role, c)} · ${c.roleAdmin}`
                            : getRoleText(member.role, c)}
                          {' · '}
                          <span
                            className={
                              member.online ? 'text-emerald-600 font-semibold' : 'text-slate-400'
                            }
                          >
                            {member.online ? c.online : c.offline}
                          </span>
                        </p>
                      </div>
                    </div>

                    {canRemove && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.userId)}
                        disabled={removingId === member.userId}
                        title={c.removeMember}
                        className="h-8 px-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0 disabled:opacity-50"
                      >
                        {removingId === member.userId ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <UserMinus className="w-3 h-3" />
                        )}
                        <span className="hidden sm:inline">{c.removeMember}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer Danger Zone */}
      <div className="p-3.5 border-t border-slate-200 bg-white space-y-2">
        {confirmAction ? (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
            <p className="text-xs font-bold text-rose-900 leading-relaxed">
              {confirmAction === 'delete' ? c.deleteConfirmTitle : c.leaveConfirmTitle}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={isExecutingDanger}
                className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                {c.cancel}
              </button>
              <button
                type="button"
                onClick={handleExecuteDanger}
                disabled={isExecutingDanger}
                className="h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isExecutingDanger && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{c.confirmYes}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {!group.isCreator && (
              <button
                type="button"
                onClick={() => setConfirmAction('leave')}
                className="flex-1 h-9 px-3 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{c.leaveGroupBtn}</span>
              </button>
            )}
            {group.isAdmin && (
              <button
                type="button"
                onClick={() => setConfirmAction('delete')}
                className="flex-1 h-9 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{c.deleteGroupBtn}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (variant === 'docked') {
    return (
      <aside className="min-h-0 h-full overflow-hidden" aria-label={c.manageTitle}>
        {panelContent}
      </aside>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-manage-title"
    >
      {panelContent}
    </div>
  );
};
