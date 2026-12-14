'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  Eye,
  KeyRound,
  Loader2,
  Megaphone,
  MessageSquare,
  Mic,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Square,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  ChatAttachmentRecord,
  ChatChannel,
  ChatGroupSummary,
  ChatMessageRecord,
  ChatRoomSummary,
  GroupAudienceType,
  GroupChatMessageRecord,
  GroupGradeLevel,
  User,
  UserRole,
} from '../types';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import {
  fetchChatGroupsApi,
  fetchChatRoomsApi,
  fetchGroupMessagesApi,
  fetchStudentChatApi,
  getInMemoryAccessToken,
  markChatRoomReadApi,
  markGroupReadApi,
  sendGroupMessageApi,
  sendStudentChatMessageApi,
  updateChatGroupApi,
  uploadChatAttachmentApi,
} from '../services/authApi';
import { realtimeClient } from '../services/realtimeClient';
import {
  CreateGroupModal,
  extractInviteCode,
  getGroupGradeLabel,
  GROUP_GRADE_OPTIONS,
  GroupManagementDrawer,
  JoinGroupModal,
} from './ChatGroupModals';
import {
  GROUP_AVATAR_PALETTE,
  GroupAvatar,
  resolveAutoGroupColor,
} from './GroupAvatar';
import {
  computeGroupFilterCounts,
  filterTeacherGroups,
  getGroupEntryLifecycleState,
  GroupActivityFilter,
} from '../utils/groupFilters';
import {
  ChatAttachmentPicker,
  ChatImageLightbox,
  ChatMessageAttachments,
  PendingAttachmentBar,
  type PendingChatAttachment,
} from './ChatAttachmentPrimitives';
import {
  formatAttachmentsPreview,
  getAttachmentUiCopy,
  MAX_CHAT_ATTACHMENTS_PER_MESSAGE,
  validateClientAttachmentFile,
} from '../utils/chatAttachments';

interface ChatWorkspaceViewProps {
  currentUser: User;
  onUnreadChange: (totalUnread: number) => void;
  onBack: () => void;
  isMobile?: boolean;
  initialGroupId?: string | null;
  onInitialGroupHandled?: () => void;
}

const MAX_RECORD_SECONDS = 45;

interface StickerOption {
  id: string;
  emoji: string;
  labels: Record<AppLanguage, string>;
  audience: 'student' | 'teacher' | 'both';
}

const CHAT_STICKERS: StickerOption[] = [
  {
    id: 'hello',
    emoji: '👋',
    labels: {
      uz: 'Salom!',
      ru: 'Привет!',
      en: 'Hello!',
      kaa: 'Сәлем!',
    },
    audience: 'both',
  },
  {
    id: 'done',
    emoji: '⭐',
    labels: {
      uz: 'Mashqni bajardim!',
      ru: 'Задание готово!',
      en: 'Exercise done!',
      kaa: 'Шынығыўды орынладым!',
    },
    audience: 'student',
  },
  {
    id: 'help',
    emoji: '🙋',
    labels: {
      uz: 'Yordam kerak',
      ru: 'Нужна помощь',
      en: 'I need help',
      kaa: 'Жәрдем керек',
    },
    audience: 'student',
  },
  {
    id: 'happy',
    emoji: '😄',
    labels: {
      uz: 'Zo‘r chiqdi!',
      ru: 'Получилось!',
      en: 'It worked great!',
      kaa: 'Ажайып шықты!',
    },
    audience: 'student',
  },
  {
    id: 'love_practice',
    emoji: '🎯',
    labels: {
      uz: 'Yana mashq qilaman',
      ru: 'Потренируюсь ещё',
      en: 'Practicing more!',
      kaa: 'Және шынығаман',
    },
    audience: 'student',
  },
  {
    id: 'thanks',
    emoji: '🙏',
    labels: {
      uz: 'Rahmat!',
      ru: 'Спасибо!',
      en: 'Thank you!',
      kaa: 'Рахмет!',
    },
    audience: 'both',
  },
  {
    id: 'bravo',
    emoji: '🏆',
    labels: {
      uz: 'Barakalla!',
      ru: 'Молодец!',
      en: 'Well done!',
      kaa: 'Бәрекелла!',
    },
    audience: 'teacher',
  },
  {
    id: 'great_voice',
    emoji: '👏',
    labels: {
      uz: 'Ajoyib talaffuz!',
      ru: 'Отличное произношение!',
      en: 'Great pronunciation!',
      kaa: 'Ажайып айтылыў!',
    },
    audience: 'teacher',
  },
  {
    id: 'keep_going',
    emoji: '💪',
    labels: {
      uz: 'Yana urinib ko‘r!',
      ru: 'Попробуй ещё раз!',
      en: 'Keep going!',
      kaa: 'Және урынып көр!',
    },
    audience: 'teacher',
  },
  {
    id: 'star_gift',
    emoji: '🌟',
    labels: {
      uz: 'Yulduzcha senga!',
      ru: 'Звёздочка тебе!',
      en: 'A star for you!',
      kaa: 'Жулдызша саған!',
    },
    audience: 'teacher',
  },
];

const STICKER_BY_ID = new Map(CHAT_STICKERS.map((s) => [s.id, s]));

interface ChatCopy {
  pageTitle: string;
  pageSubtitleStudent: string;
  pageSubtitleParent: string;
  pageSubtitleTeacher: string;
  backBtn: string;
  refreshBtn: string;
  searchPlaceholder: string;
  searchGroupPlaceholder: string;
  filterAll: string;
  filterUnread: string;
  tabDirect: string;
  tabGroups: string;
  newGroupBtn: string;
  joinByCodeBtn: string;
  manageGroupBtn: string;
  hidePanelBtn: string;
  groupInfoBtn: string;
  groupChatLabel: string;
  audienceStudents: string;
  audienceParents: string;
  audienceMixed: string;
  membersShort: string;
  announcementBadge: string;
  announcementBannerAdmin: string;
  announcementBannerMember: string;
  announcementFooterLocked: string;
  noGroupsTitle: string;
  noGroupsBodyTeacher: string;
  noGroupsBodyMember: string;
  selectGroupPrompt: string;
  noGroupMessagesHint: string;
  groupInputPlaceholder: string;
  removedNotice: string;
  channelTeacherParent: string;
  channelTeacherStudent: string;
  channelTeacherParentShort: string;
  channelTeacherStudentShort: string;
  onlineLabel: string;
  offlineLabel: string;
  oversightBadge: string;
  oversightBannerTitle: string;
  oversightBannerBody: string;
  switchToPrivateBtn: string;
  noRoomsTitle: string;
  noRoomsBodyStudent: string;
  noRoomsBodyParent: string;
  noRoomsBodyTeacher: string;
  guestNotice: string;
  selectRoomPrompt: string;
  noMessagesYet: string;
  noMessagesHintStudent: string;
  noMessagesHintParent: string;
  noMessagesHintTeacher: string;
  inputPlaceholder: string;
  inputPlaceholderStudent: string;
  recordingLabel: string;
  voiceReadyLabel: string;
  recordVoiceTitle: string;
  stopRecordingTitle: string;
  sendBtn: string;
  stickersToggle: string;
  quickButtonsLabel: string;
  micDenied: string;
  loadError: string;
  sendError: string;
  roleTeacher: string;
  roleParent: string;
  roleStudent: string;
  roleAdmin: string;
  childLabel: string;
  allRoomsBack: string;
  voiceNoteTag: string;
  filtersBtn: string;
  resetFiltersBtn: string;
  filterStatusLabel: string;
  statusActive: string;
  statusArchived: string;
  statusArchivedFull: string;
  filterGradeLabel: string;
  allGradesLabel: string;
  filterAudienceLabel: string;
  noFilteredGroupsTitle: string;
  noFilteredGroupsBody: string;
  archivedBannerAdmin: string;
  archivedBannerMember: string;
  archivedFooterLocked: string;
  restoreGroupBtn: string;
  activeStateLabel: string;
  quickMarkRead: string;
  quickArchive: string;
  quickRestore: string;
}

const COPY: Record<AppLanguage, ChatCopy> = {
  uz: {
    pageTitle: 'Jonli muloqot',
    pageSubtitleStudent: 'Logoped ustozingiz va guruhdoshlaringiz bilan ovozli hamda matnli muloqot',
    pageSubtitleParent: 'Shaxsiy logoped chati, farzand nazorati va ota-onalar guruhlari',
    pageSubtitleTeacher: 'Shaxsiy kanallar hamda bolalar va ota-onalar guruhlari boshqaruvi',
    backBtn: 'Orqaga',
    refreshBtn: 'Yangilash',
    searchPlaceholder: 'Ism bo‘yicha qidirish...',
    searchGroupPlaceholder: 'Guruh nomi bo‘yicha qidirish...',
    filterAll: 'Barchasi',
    filterUnread: 'O‘qilmagan',
    tabDirect: 'Shaxsiy',
    tabGroups: 'Guruhlar',
    newGroupBtn: 'Yangi guruh',
    joinByCodeBtn: 'Kod bilan qo‘shilish',
    manageGroupBtn: 'Guruh boshqaruvi',
    hidePanelBtn: 'Panelni yopish',
    groupInfoBtn: 'Guruh ma’lumoti',
    groupChatLabel: 'Guruh chati',
    audienceStudents: 'Bolalar',
    audienceParents: 'Ota-onalar',
    audienceMixed: 'Aralash',
    membersShort: 'a’zo',
    announcementBadge: 'Faqat e’lonlar',
    announcementBannerAdmin:
      'Faqat e’lon rejimi yoqilgan: hozir guruhga faqat admin (siz) xabar yubora olasiz.',
    announcementBannerMember:
      'Bu guruhda faqat e’lon rejimi faol — yangi xabarlarni faqat logoped admin yuboradi.',
    announcementFooterLocked: 'Faqat guruh admini xabar yuborishi mumkin',
    noGroupsTitle: 'Hozircha guruhlar yo‘q',
    noGroupsBodyTeacher:
      'O‘quvchilar, ota-onalar yoki aralash guruh yarating va a’zolarni ro‘yxatdan yoki taklif kodi orqali qo‘shing.',
    noGroupsBodyMember:
      'Logoped sizni guruhga qo‘shgach yoki taklif kodini kiritganingizda guruhlar shu yerda ko‘rinadi.',
    selectGroupPrompt: 'Suhbatni boshlash uchun chap tomondan guruhni tanlang.',
    noGroupMessagesHint: 'Guruhga birinchi salom, e’lon yoki ovozli xabarni yuboring!',
    groupInputPlaceholder: 'Guruhga xabar yozing...',
    removedNotice: 'Siz ushbu guruhdan chiqarildingiz yoki guruh o‘chirildi.',
    channelTeacherParent: 'Ustoz ↔ Ota-ona',
    channelTeacherStudent: 'Ustoz ↔ Farzand',
    channelTeacherParentShort: 'Ota-ona chati',
    channelTeacherStudentShort: 'Farzand chati',
    onlineLabel: 'Onlayn',
    offlineLabel: 'Oflayn',
    oversightBadge: 'Faqat o‘qish',
    oversightBannerTitle: 'Ota-ona nazorati rejimi (faqat o‘qish)',
    oversightBannerBody:
      'Bolalar xavfsizligi uchun siz farzandingiz va logoped o‘rtasidagi suhbatni jonli ko‘rishingiz mumkin. Logopedga yozish uchun shaxsiy chatga o‘ting.',
    switchToPrivateBtn: 'Ustozga shaxsiy xabar yozish',
    noRoomsTitle: 'Hozircha chat suhbatlari yo‘q',
    noRoomsBodyStudent:
      'Sizga logoped biriktirilgach, ustozingiz bilan to‘g‘ridan-to‘g‘ri ovozli va matnli muloqot shu yerda ochiladi.',
    noRoomsBodyParent:
      'Farzandingiz hisobi yaratilib, logopedga biriktirilgach, ikki alohida chat kanali shu yerda paydo bo‘ladi.',
    noRoomsBodyTeacher:
      'Sizga o‘quvchilar biriktirilgach, har bir bola uchun Ota-ona va Farzand chat kanallari shu yerda ko‘rinadi.',
    guestNotice: 'Jonli chat faqat tizimga kirgan foydalanuvchilar uchun ishlaydi.',
    selectRoomPrompt: 'Suhbatni boshlash uchun chap tomondan chat kanalini tanlang.',
    noMessagesYet: 'Hali xabarlar yo‘q',
    noMessagesHintStudent: 'Pastdagi katta tugmalar yoki mikrofon orqali ustozga salom yo‘llang!',
    noMessagesHintParent: 'Logopedga birinchi xabar yoki ovozli eslatmani yuboring.',
    noMessagesHintTeacher: 'Birinchi xabar, ovozli tavsiya yoki rag‘bat stikerini yuboring.',
    inputPlaceholder: 'Xabar yozing...',
    inputPlaceholderStudent: 'Ustozga xabar yozing...',
    recordingLabel: 'Ovoz yozilmoqda',
    voiceReadyLabel: 'Ovozli xabar tayyor',
    recordVoiceTitle: 'Ovozli xabar yozish',
    stopRecordingTitle: 'Yozishni to‘xtatish',
    sendBtn: 'Yuborish',
    stickersToggle: 'Tezkor tugmalar',
    quickButtonsLabel: 'Bir bosishda yuborish:',
    micDenied: 'Mikrofonga ruxsat berilmadi yoki brauzer ovoz yozishni qo‘llab-quvvatlamaydi.',
    loadError: 'Suhbatlarni yuklashda xatolik yuz berdi.',
    sendError: 'Xabarni yuborishda xatolik yuz berdi.',
    roleTeacher: 'Logoped',
    roleParent: 'Ota-ona',
    roleStudent: 'O‘quvchi',
    roleAdmin: 'Admin',
    childLabel: 'O‘quvchi',
    allRoomsBack: 'Suhbatlar',
    voiceNoteTag: 'Ovozli xabar',
    filtersBtn: 'Filtrlar',
    resetFiltersBtn: 'Tozalash',
    filterStatusLabel: 'Faollik holati',
    statusActive: 'Faol',
    statusArchived: 'Arxiv',
    statusArchivedFull: 'Arxivlangan',
    filterGradeLabel: 'Sinf darajasi',
    allGradesLabel: 'Barcha sinflar',
    filterAudienceLabel: 'Guruh tarkibi',
    noFilteredGroupsTitle: 'Mos guruhlar topilmadi',
    noFilteredGroupsBody: 'Qidiruv matni yoki tanlangan filtrlarni o‘zgartirib ko‘ring.',
    archivedBannerAdmin:
      'Bu guruh arxivlangan (faqat o‘qish). Yozishmalarni davom ettirish uchun uni faollashtiring.',
    archivedBannerMember:
      'Bu guruh logoped tomonidan arxivlangan — barcha oldingi xabarlarni o‘qishingiz mumkin.',
    archivedFooterLocked: 'Arxivlangan guruhga yangi xabar yuborib bo‘lmaydi',
    restoreGroupBtn: 'Faollashtirish',
    activeStateLabel: 'Faol',
    quickMarkRead: 'O‘qildi deb belgilash',
    quickArchive: 'Arxivlash',
    quickRestore: 'Faollashtirish',
  },
  ru: {
    pageTitle: 'Живой чат',
    pageSubtitleStudent: 'Голосовые сообщения, стикеры и групповые чаты с логопедом',
    pageSubtitleParent: 'Личная переписка с логопедом, контроль и родительские группы',
    pageSubtitleTeacher: 'Личные каналы и управление группами учеников и родителей',
    backBtn: 'Назад',
    refreshBtn: 'Обновить',
    searchPlaceholder: 'Поиск по имени...',
    searchGroupPlaceholder: 'Поиск по названию группы...',
    filterAll: 'Все',
    filterUnread: 'Непрочитанные',
    tabDirect: 'Личные',
    tabGroups: 'Группы',
    newGroupBtn: 'Новая группа',
    joinByCodeBtn: 'Войти по коду',
    manageGroupBtn: 'Управление группой',
    hidePanelBtn: 'Скрыть панель',
    groupInfoBtn: 'О группе',
    groupChatLabel: 'Групповой чат',
    audienceStudents: 'Дети',
    audienceParents: 'Родители',
    audienceMixed: 'Смешанная',
    membersShort: 'участ.',
    announcementBadge: 'Только объявления',
    announcementBannerAdmin:
      'Включён режим объявлений: сейчас сообщения могут отправлять только администраторы.',
    announcementBannerMember:
      'В этой группе включён режим объявлений — писать может только логопед.',
    announcementFooterLocked: 'Писать может только администратор группы',
    noGroupsTitle: 'Групп пока нет',
    noGroupsBodyTeacher:
      'Создайте группу для детей, родителей или смешанную и пригласите участников из списка или по коду.',
    noGroupsBodyMember:
      'Когда логопед добавит вас или вы введёте код приглашения, группы появятся здесь.',
    selectGroupPrompt: 'Выберите группу слева, чтобы открыть переписку.',
    noGroupMessagesHint: 'Отправьте первое приветствие, объявление или голосовое сообщение!',
    groupInputPlaceholder: 'Напишите в группу...',
    removedNotice: 'Вы были исключены из группы или группа удалена.',
    channelTeacherParent: 'Логопед ↔ Родитель',
    channelTeacherStudent: 'Логопед ↔ Ребёнок',
    channelTeacherParentShort: 'Чат с родителем',
    channelTeacherStudentShort: 'Чат с ребёнком',
    onlineLabel: 'В сети',
    offlineLabel: 'Не в сети',
    oversightBadge: 'Только чтение',
    oversightBannerTitle: 'Режим родительского контроля (только чтение)',
    oversightBannerBody:
      'Для безопасности ребёнка вы можете просматривать его переписку с логопедом в реальном времени. Чтобы написать логопеду, перейдите в личный чат.',
    switchToPrivateBtn: 'Написать логопеду лично',
    noRoomsTitle: 'Пока нет активных чатов',
    noRoomsBodyStudent:
      'Когда к вам прикрепят логопеда, здесь появится прямой чат с голосовыми сообщениями и стикерами.',
    noRoomsBodyParent:
      'После добавления ребёнка и назначения логопеда здесь появятся два раздельных канала общения.',
    noRoomsBodyTeacher:
      'После закрепления учеников здесь появятся отдельные каналы с родителями и детьми.',
    guestNotice: 'Живой чат доступен только авторизованным пользователям.',
    selectRoomPrompt: 'Выберите чат в списке слева, чтобы открыть переписку.',
    noMessagesYet: 'Сообщений пока нет',
    noMessagesHintStudent: 'Отправьте логопеду стикер или запишите голосовое сообщение!',
    noMessagesHintParent: 'Напишите логопеду первое сообщение или отправьте голосовую заметку.',
    noMessagesHintTeacher: 'Отправьте первое сообщение, голосовую подсказку или стикер похвалы.',
    inputPlaceholder: 'Напишите сообщение...',
    inputPlaceholderStudent: 'Напишите учителю...',
    recordingLabel: 'Идёт запись',
    voiceReadyLabel: 'Голосовое готово',
    recordVoiceTitle: 'Записать голосовое сообщение',
    stopRecordingTitle: 'Остановить запись',
    sendBtn: 'Отправить',
    stickersToggle: 'Быстрые стикеры',
    quickButtonsLabel: 'Отправить одним нажатием:',
    micDenied: 'Нет доступа к микрофону или браузер не поддерживает запись.',
    loadError: 'Не удалось загрузить чаты.',
    sendError: 'Не удалось отправить сообщение.',
    roleTeacher: 'Логопед',
    roleParent: 'Родитель',
    roleStudent: 'Ученик',
    roleAdmin: 'Админ',
    childLabel: 'Ученик',
    allRoomsBack: 'Чаты',
    voiceNoteTag: 'Голосовое сообщение',
    filtersBtn: 'Фильтры',
    resetFiltersBtn: 'Сбросить',
    filterStatusLabel: 'Статус активности',
    statusActive: 'Активные',
    statusArchived: 'Архив',
    statusArchivedFull: 'В архиве',
    filterGradeLabel: 'Класс / уровень',
    allGradesLabel: 'Все классы',
    filterAudienceLabel: 'Состав группы',
    noFilteredGroupsTitle: 'Подходящих групп нет',
    noFilteredGroupsBody: 'Попробуйте изменить запрос или сбросить активные фильтры.',
    archivedBannerAdmin:
      'Группа находится в архиве (только чтение). Восстановите её, чтобы продолжить общение.',
    archivedBannerMember:
      'Эта группа перенесена логопедом в архив — история сообщений доступна для просмотра.',
    archivedFooterLocked: 'В архивную группу нельзя отправлять новые сообщения',
    restoreGroupBtn: 'Восстановить',
    activeStateLabel: 'Активна',
    quickMarkRead: 'Отметить прочитанным',
    quickArchive: 'В архив',
    quickRestore: 'Восстановить',
  },
  en: {
    pageTitle: 'Live Chat',
    pageSubtitleStudent: 'Direct therapist chat and live student group conversations',
    pageSubtitleParent: 'Private therapist chat, child oversight, and parent groups',
    pageSubtitleTeacher: 'Direct channels plus full student and parent group management',
    backBtn: 'Back',
    refreshBtn: 'Refresh',
    searchPlaceholder: 'Search by name...',
    searchGroupPlaceholder: 'Search groups...',
    filterAll: 'All',
    filterUnread: 'Unread',
    tabDirect: 'Direct',
    tabGroups: 'Groups',
    newGroupBtn: 'New Group',
    joinByCodeBtn: 'Join by Code',
    manageGroupBtn: 'Group Management',
    hidePanelBtn: 'Hide Panel',
    groupInfoBtn: 'Group Info',
    groupChatLabel: 'Group Chat',
    audienceStudents: 'Students',
    audienceParents: 'Parents',
    audienceMixed: 'Mixed',
    membersShort: 'members',
    announcementBadge: 'Announcements only',
    announcementBannerAdmin:
      'Announcement-only mode is active: only group admins can post right now.',
    announcementBannerMember:
      'Announcement-only mode is active — only the therapist admin can post here.',
    announcementFooterLocked: 'Only group admins can send messages',
    noGroupsTitle: 'No groups yet',
    noGroupsBodyTeacher:
      'Create a group for students, parents, or mixed cohorts and invite members from your roster or by code.',
    noGroupsBodyMember:
      'Groups will appear here once your therapist adds you or you join using an invite code.',
    selectGroupPrompt: 'Select a group on the left to start chatting.',
    noGroupMessagesHint: 'Send the first greeting, announcement, or voice note to the group!',
    groupInputPlaceholder: 'Write to the group...',
    removedNotice: 'You were removed from this group or the group was deleted.',
    channelTeacherParent: 'Therapist ↔ Parent',
    channelTeacherStudent: 'Therapist ↔ Child',
    channelTeacherParentShort: 'Parent Chat',
    channelTeacherStudentShort: 'Child Chat',
    onlineLabel: 'Online',
    offlineLabel: 'Offline',
    oversightBadge: 'Read-only',
    oversightBannerTitle: 'Parent Safety Oversight (Read-Only)',
    oversightBannerBody:
      'For child safety, you can watch the live conversation between your child and the speech therapist. Switch to your private channel to reply directly.',
    switchToPrivateBtn: 'Message Therapist Privately',
    noRoomsTitle: 'No chat channels yet',
    noRoomsBodyStudent:
      'Once a speech therapist is assigned to your account, your chat will appear right here.',
    noRoomsBodyParent:
      'Once your child is linked to a speech therapist, both chat channels will appear here.',
    noRoomsBodyTeacher:
      'Once students are assigned to you, separate Parent and Child channels will appear here.',
    guestNotice: 'Live chat is available for signed-in accounts only.',
    selectRoomPrompt: 'Choose a conversation on the left to start chatting.',
    noMessagesYet: 'No messages yet',
    noMessagesHintStudent: 'Tap a quick sticker or press the microphone to say hi!',
    noMessagesHintParent: 'Send your first message or voice note to the therapist.',
    noMessagesHintTeacher: 'Send a text message, voice tip, or praise sticker.',
    inputPlaceholder: 'Write a message...',
    inputPlaceholderStudent: 'Write to your teacher...',
    recordingLabel: 'Recording',
    voiceReadyLabel: 'Voice note ready',
    recordVoiceTitle: 'Record voice message',
    stopRecordingTitle: 'Stop recording',
    sendBtn: 'Send',
    stickersToggle: 'Quick buttons',
    quickButtonsLabel: 'One-tap send:',
    micDenied: 'Microphone permission was denied or is unsupported in this browser.',
    loadError: 'Failed to load conversations.',
    sendError: 'Failed to send message.',
    roleTeacher: 'Therapist',
    roleParent: 'Parent',
    roleStudent: 'Student',
    roleAdmin: 'Admin',
    childLabel: 'Student',
    allRoomsBack: 'Chats',
    voiceNoteTag: 'Voice message',
    filtersBtn: 'Filters',
    resetFiltersBtn: 'Reset',
    filterStatusLabel: 'Activity status',
    statusActive: 'Active',
    statusArchived: 'Archived',
    statusArchivedFull: 'Archived',
    filterGradeLabel: 'Grade level',
    allGradesLabel: 'All grades',
    filterAudienceLabel: 'Audience',
    noFilteredGroupsTitle: 'No matching groups',
    noFilteredGroupsBody: 'Try adjusting your search query or clearing active filters.',
    archivedBannerAdmin:
      'This group is archived (read-only). Restore it to active status to resume messaging.',
    archivedBannerMember:
      'This group has been archived by the therapist — previous messages remain readable.',
    archivedFooterLocked: 'New messages cannot be sent in an archived group',
    restoreGroupBtn: 'Restore',
    activeStateLabel: 'Active',
    quickMarkRead: 'Mark as read',
    quickArchive: 'Archive group',
    quickRestore: 'Restore group',
  },
  kaa: {
    pageTitle: 'Жанлы сөйлесиў',
    pageSubtitleStudent: 'Логопед устазыңыз ҳәм топарласларыңыз бенен даўыслы ҳәм текстли сәўбет',
    pageSubtitleParent: 'Логопед пенен жеке жазысыў, қадағалаў ҳәм ата-аналар топарлары',
    pageSubtitleTeacher: 'Жеке каналлар ҳәм балалар, ата-аналар топарларын басқарыў',
    backBtn: 'Артқа',
    refreshBtn: 'Жаңалаў',
    searchPlaceholder: 'Аты бойынша излеў...',
    searchGroupPlaceholder: 'Топар аты бойынша излеў...',
    filterAll: 'Ҳәммеси',
    filterUnread: 'Оқылмаған',
    tabDirect: 'Жеке',
    tabGroups: 'Топарлар',
    newGroupBtn: 'Жаңа топар',
    joinByCodeBtn: 'Код пенен қосылыў',
    manageGroupBtn: 'Топар басқарыўы',
    hidePanelBtn: 'Панельди жабыў',
    groupInfoBtn: 'Топар ҳаққында',
    groupChatLabel: 'Топар чаты',
    audienceStudents: 'Балалар',
    audienceParents: 'Ата-аналар',
    audienceMixed: 'Аралас',
    membersShort: 'ағза',
    announcementBadge: 'Тек жәриялаў',
    announcementBannerAdmin:
      'Тек жәриялаў режими қосылған: ҳәзир топарға тек админ (сиз) хабар жаза аласыз.',
    announcementBannerMember:
      'Бул топарда тек жәриялаў режими белсенди — жаңа хабарларды тек логопед админ жибереди.',
    announcementFooterLocked: 'Тек топар админи хабар жибере алады',
    noGroupsTitle: 'Ҳәзирше топарлар жоқ',
    noGroupsBodyTeacher:
      'Оқыўшылар, ата-аналар ямаса аралас топар жаратың ҳәм ағзаларды дизимнен ямаса код арқалы қосың.',
    noGroupsBodyMember:
      'Логопед сизди топарға қосқаннан соң ямаса усыныс кодын киргизсеңиз топарлар усы жерде көринеди.',
    selectGroupPrompt: 'Сәўбетти баслаў ушын шеп тәрептен топарды таңлаң.',
    noGroupMessagesHint: 'Топарға биринши сәлем, жәриялаў ямаса даўыслы хабарды жибериң!',
    groupInputPlaceholder: 'Топарға хабар жазың...',
    removedNotice: 'Сиз усы топардан шығарылдыңыз ямаса топар өширилди.',
    channelTeacherParent: 'Устаз ↔ Ата-ана',
    channelTeacherStudent: 'Устаз ↔ Перзент',
    channelTeacherParentShort: 'Ата-ана чаты',
    channelTeacherStudentShort: 'Перзент чаты',
    onlineLabel: 'Онлайн',
    offlineLabel: 'Офлайн',
    oversightBadge: 'Тек оқыў',
    oversightBannerTitle: 'Ата-ана қадағалаў режими (тек оқыў)',
    oversightBannerBody:
      'Балалар қәўипсизлиги ушын сиз перзентиңиз ҳәм логопед арасындағы сәўбетти жанлы көриўиңиз мүмкин. Логопедке жазыў ушын жеке чатқа өтиң.',
    switchToPrivateBtn: 'Устазға жеке хабар жазыў',
    noRoomsTitle: 'Ҳәзирше чат сәўбетлери жоқ',
    noRoomsBodyStudent:
      'Сизге логопед бириктирилгеннен соң, устазыңыз бенен туўрыдан-туўры даўыслы ҳәм текстли сәўбет усы жерде ашылады.',
    noRoomsBodyParent:
      'Перзентиңиз есабы жаратылып, логопедке бириктирилгеннен соң, еки бөлек чат каналы усы жерде пайда болады.',
    noRoomsBodyTeacher:
      'Сизге оқыўшылар бириктирилгеннен соң, ҳәр бир бала ушын Ата-ана ҳәм Перзент чат каналлары усы жерде көринеди.',
    guestNotice: 'Жанлы чат тек системаға кирген пайдаланыўшылар ушын ислейди.',
    selectRoomPrompt: 'Сәўбетти баслаў ушын шеп тәрептен чат каналын таңлаң.',
    noMessagesYet: 'Ҳәли хабарлар жоқ',
    noMessagesHintStudent: 'Төмендеги үлкен түймелер ямаса микрофон арқалы устазға сәлем жоллаң!',
    noMessagesHintParent: 'Логопедке биринши хабар ямаса даўыслы ескертпени жибериң.',
    noMessagesHintTeacher: 'Биринши хабар, даўыслы усыныс ямаса хошамет стикерин жибериң.',
    inputPlaceholder: 'Хабар жазың...',
    inputPlaceholderStudent: 'Устазға хабар жазың...',
    recordingLabel: 'Даўыс жазылмақта',
    voiceReadyLabel: 'Даўыслы хабар таяр',
    recordVoiceTitle: 'Даўыслы хабар жазыў',
    stopRecordingTitle: 'Жазыўды тоқтатыў',
    sendBtn: 'Жибериў',
    stickersToggle: 'Тез түймелер',
    quickButtonsLabel: 'Бир басыўда жибериў:',
    micDenied: 'Микрофонға руқсат берилмеди ямаса браузер даўыс жазыўды қоллап-қуўатламайды.',
    loadError: 'Сәўбетлерди жүклеўде қәтелик жүз берди.',
    sendError: 'Хабарды жибериўде қәтелик жүз берди.',
    roleTeacher: 'Логопед',
    roleParent: 'Ата-ана',
    roleStudent: 'Оқыўшы',
    roleAdmin: 'Админ',
    childLabel: 'Оқыўшы',
    allRoomsBack: 'Сәўбетлер',
    voiceNoteTag: 'Даўыслы хабар',
    filtersBtn: 'Фильтрлер',
    resetFiltersBtn: 'Тазалаў',
    filterStatusLabel: 'Белсендилик жағдайы',
    statusActive: 'Белсенди',
    statusArchived: 'Архив',
    statusArchivedFull: 'Архивленген',
    filterGradeLabel: 'Класс дәрежеси',
    allGradesLabel: 'Барлық класслар',
    filterAudienceLabel: 'Топар қурамы',
    noFilteredGroupsTitle: 'Сәйкес топарлар табылмады',
    noFilteredGroupsBody: 'Излеў текстин ямаса таңланған фильтрлерди өзгертип көриң.',
    archivedBannerAdmin:
      'Бул топар архивленген (тек оқыў). Жазысыўды даўам еттириў ушын оны белсендириң.',
    archivedBannerMember:
      'Бул топар логопед тәрепинен архивленген — алдыңғы хабарларды оқыўыңыз мүмкин.',
    archivedFooterLocked: 'Архивленген топарға жаңа хабар жиберип болмайды',
    restoreGroupBtn: 'Белсендириў',
    activeStateLabel: 'Белсенди',
    quickMarkRead: 'Оқылды деп белгилеў',
    quickArchive: 'Архивлеў',
    quickRestore: 'Белсендириў',
  },
};

function roomKey(studentId: string, channel: ChatChannel): string {
  return `${studentId}::${channel}`;
}

function formatMessageTime(iso?: string | null): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const ChatWorkspaceView: React.FC<ChatWorkspaceViewProps> = ({
  currentUser,
  onUnreadChange,
  onBack,
  isMobile = false,
  initialGroupId = null,
  onInitialGroupHandled,
}) => {
  const { lang } = useAppLanguage();
  const c = COPY[lang];
  const isStudent = currentUser.role === 'student';
  const isParent = currentUser.role === 'parent';
  const isTeacherLike = currentUser.role === 'teacher' || currentUser.role === 'superadmin';
  const hasToken = Boolean(getInMemoryAccessToken());

  // Workspace mode: Direct chats vs Group chats
  const [sidebarMode, setSidebarMode] = useState<'direct' | 'groups'>(
    initialGroupId ? 'groups' : 'direct'
  );
  const [mobilePane, setMobilePane] = useState<'list' | 'thread'>(
    initialGroupId ? 'thread' : 'list'
  );

  // Direct chat state
  const [rooms, setRooms] = useState<ChatRoomSummary[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);

  // Group chat state
  const [groups, setGroups] = useState<ChatGroupSummary[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(initialGroupId);
  const [groupMessages, setGroupMessages] = useState<GroupChatMessageRecord[]>([]);

  // Active thread target ('direct' | 'group')
  const [activeThreadKind, setActiveThreadKind] = useState<'direct' | 'group'>(
    initialGroupId ? 'group' : 'direct'
  );

  // Modals & management side panel (docked on desktop, drawer on compact screens)
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [showJoinGroupModal, setShowJoinGroupModal] = useState(false);
  const [prefillJoinCode, setPrefillJoinCode] = useState('');
  const [showDockedPanel, setShowDockedPanel] = useState<boolean>(isTeacherLike && !isMobile);
  const [showManageDrawer, setShowManageDrawer] = useState(false);

  const [isLoadingLists, setIsLoadingLists] = useState(false);
  const [hasLoadedListsOnce, setHasLoadedListsOnce] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // List filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');
  const [groupActivityFilter, setGroupActivityFilter] = useState<GroupActivityFilter>(
    isTeacherLike ? 'active' : 'all'
  );
  const [gradeFilter, setGradeFilter] = useState<'all' | GroupGradeLevel>('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | GroupAudienceType>('all');
  const [isGroupFilterPanelOpen, setIsGroupFilterPanelOpen] = useState(false);
  const [isRestoringGroup, setIsRestoringGroup] = useState(false);
  const [busyGroupActionKey, setBusyGroupActionKey] = useState<string | null>(null);
  const pendingInitialGroupIdRef = useRef<string | null>(initialGroupId);

  // Shared composer state
  const [draftText, setDraftText] = useState('');
  const [showStickers, setShowStickers] = useState(isStudent);
  const [isSending, setIsSending] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState<{ dataUrl: string; durationSec: number } | null>(
    null
  );
  const [pendingAttachments, setPendingAttachments] = useState<PendingChatAttachment[]>([]);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    attachment: ChatAttachmentRecord;
  } | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const pendingAttachmentsRef = useRef<PendingChatAttachment[]>([]);

  // Audio recorder state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const recordSecRef = useRef(0);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const activeKeyRef = useRef<string | null>(null);
  const activeGroupIdRef = useRef<string | null>(null);
  const activeKindRef = useRef<'direct' | 'group'>('direct');
  const roomsRef = useRef<ChatRoomSummary[]>([]);
  const groupsRef = useRef<ChatGroupSummary[]>([]);

  const activeRoom = useMemo(
    () => rooms.find((r) => roomKey(r.studentId, r.channel) === selectedKey) || null,
    [rooms, selectedKey]
  );

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) || null,
    [groups, selectedGroupId]
  );

  useEffect(() => {
    activeKeyRef.current = selectedKey;
  }, [selectedKey]);

  useEffect(() => {
    activeGroupIdRef.current = selectedGroupId;
  }, [selectedGroupId]);

  useEffect(() => {
    activeKindRef.current = activeThreadKind;
  }, [activeThreadKind]);

  useEffect(() => {
    roomsRef.current = rooms;
  }, [rooms]);

  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);

  useEffect(() => {
    pendingAttachmentsRef.current = pendingAttachments;
  }, [pendingAttachments]);

  const clearPendingAttachments = useCallback(() => {
    setPendingAttachments((prev) => {
      prev.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      return [];
    });
  }, []);

  useEffect(() => {
    clearPendingAttachments();
  }, [selectedKey, selectedGroupId, activeThreadKind, clearPendingAttachments]);

  useEffect(() => {
    return () => {
      pendingAttachmentsRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  // Detect ?joinGroup=CODE in URL on mount
  useEffect(() => {
    if (typeof window === 'undefined' || !hasToken) return;
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('joinGroup');
    if (codeParam) {
      const extracted = extractInviteCode(codeParam);
      if (extracted.length >= 4) {
        setSidebarMode('groups');
        setPrefillJoinCode(extracted);
        setShowJoinGroupModal(true);
      }
    }
  }, [hasToken]);

  const scrollToBottom = useCallback(() => {
    window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
  }, []);

  const stopRecording = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, [stopRecording]);

  const reportCombinedUnread = useCallback(
    (nextRooms: ChatRoomSummary[], nextGroups: ChatGroupSummary[]) => {
      const directSum = nextRooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
      const groupSum = nextGroups.reduce((sum, g) => sum + (g.unreadCount || 0), 0);
      onUnreadChange(directSum + groupSum);
    },
    [onUnreadChange]
  );

  const loadAll = useCallback(
    async (preserveSelection = true) => {
      if (!hasToken) {
        setRooms([]);
        setGroups([]);
        onUnreadChange(0);
        return;
      }
      setIsLoadingLists(true);
      setErrorMsg(null);
      try {
        const [roomsRes, groupsRes] = await Promise.all([
          fetchChatRoomsApi().catch(() => ({ rooms: [] as ChatRoomSummary[], totalUnread: 0 })),
          fetchChatGroupsApi().catch(() => ({
            groups: [] as ChatGroupSummary[],
            totalGroupUnread: 0,
          })),
        ]);

        setRooms(roomsRes.rooms);
        setGroups(groupsRes.groups);
        onUnreadChange((roomsRes.totalUnread || 0) + (groupsRes.totalGroupUnread || 0));

        setSelectedKey((prev) => {
          if (
            preserveSelection &&
            prev &&
            roomsRes.rooms.some((r) => roomKey(r.studentId, r.channel) === prev)
          ) {
            return prev;
          }
          return roomsRes.rooms.length > 0
            ? roomKey(roomsRes.rooms[0].studentId, roomsRes.rooms[0].channel)
            : null;
        });

        setSelectedGroupId((prev) => {
          const requestedId = pendingInitialGroupIdRef.current;
          if (requestedId && groupsRes.groups.some((g) => g.id === requestedId)) {
            return requestedId;
          }
          if (preserveSelection && prev && groupsRes.groups.some((g) => g.id === prev)) {
            return prev;
          }
          return groupsRes.groups.length > 0 ? groupsRes.groups[0].id : null;
        });

        if (
          !preserveSelection &&
          !pendingInitialGroupIdRef.current &&
          roomsRes.rooms.length === 0 &&
          groupsRes.groups.length > 0
        ) {
          setSidebarMode('groups');
          setActiveThreadKind('group');
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : c.loadError);
      } finally {
        setIsLoadingLists(false);
        setHasLoadedListsOnce(true);
      }
    },
    [hasToken, onUnreadChange, c.loadError]
  );

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  // Direct handoff from Logoped Dashboard (open a specific group immediately)
  useEffect(() => {
    if (!initialGroupId) return;
    pendingInitialGroupIdRef.current = initialGroupId;
    setSidebarMode('groups');
    setActiveThreadKind('group');
    setSelectedGroupId(initialGroupId);
    setMobilePane('thread');

    if (!hasLoadedListsOnce) return;

    const targetGroup = groups.find((g) => g.id === initialGroupId);
    if (targetGroup) {
      setSearchQuery('');
      setGradeFilter('all');
      setAudienceFilter('all');
      if (isTeacherLike) {
        setGroupActivityFilter(targetGroup.isArchived ? 'archived' : 'active');
      }
    }
    pendingInitialGroupIdRef.current = null;
    onInitialGroupHandled?.();
  }, [initialGroupId, groups, hasLoadedListsOnce, isTeacherLike, onInitialGroupHandled]);

  // Re-sync on WebSocket reconnect
  useEffect(() => {
    if (!hasToken) return;
    return realtimeClient.onReconnect(() => {
      loadAll(true);
    });
  }, [hasToken, loadAll]);

  // Load direct messages when active direct room changes
  const activeStudentId = activeThreadKind === 'direct' ? activeRoom?.studentId || null : null;
  const activeChannel = activeThreadKind === 'direct' ? activeRoom?.channel || null : null;

  useEffect(() => {
    if (!hasToken || activeThreadKind !== 'direct' || !activeStudentId || !activeChannel) {
      if (activeThreadKind === 'direct') setMessages([]);
      return;
    }
    let cancelled = false;
    setIsLoadingMessages(true);
    setErrorMsg(null);
    setVoiceDraft(null);
    stopRecording();

    fetchStudentChatApi(activeStudentId, activeChannel)
      .then(async (list) => {
        if (cancelled) return;
        setMessages(list);
        scrollToBottom();

        try {
          await markChatRoomReadApi(activeStudentId, activeChannel);
          if (cancelled) return;
          setRooms((prev) => {
            const next = prev.map((r) =>
              r.studentId === activeStudentId && r.channel === activeChannel
                ? { ...r, unreadCount: 0 }
                : r
            );
            reportCombinedUnread(next, groupsRef.current);
            return next;
          });
        } catch {
          // non-fatal
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : c.loadError);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    hasToken,
    activeThreadKind,
    activeStudentId,
    activeChannel,
    reportCombinedUnread,
    scrollToBottom,
    stopRecording,
    c.loadError,
  ]);

  // Load group messages when active group changes
  const currentGroupId = activeThreadKind === 'group' ? activeGroup?.id || null : null;

  useEffect(() => {
    if (!hasToken || activeThreadKind !== 'group' || !currentGroupId) {
      if (activeThreadKind === 'group') setGroupMessages([]);
      return;
    }
    let cancelled = false;
    setIsLoadingMessages(true);
    setErrorMsg(null);
    setVoiceDraft(null);
    stopRecording();

    fetchGroupMessagesApi(currentGroupId)
      .then(async (list) => {
        if (cancelled) return;
        setGroupMessages(list);
        scrollToBottom();

        try {
          await markGroupReadApi(currentGroupId);
          if (cancelled) return;
          setGroups((prev) => {
            const next = prev.map((g) =>
              g.id === currentGroupId ? { ...g, unreadCount: 0 } : g
            );
            reportCombinedUnread(roomsRef.current, next);
            return next;
          });
        } catch {
          // non-fatal
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : c.loadError);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    hasToken,
    activeThreadKind,
    currentGroupId,
    reportCombinedUnread,
    scrollToBottom,
    stopRecording,
    c.loadError,
  ]);

  // Live WebSocket subscription for Direct + Group chats
  useEffect(() => {
    if (!hasToken) return;
    const unsub = realtimeClient.subscribe((event) => {
      if (event.type === 'student:chat_message') {
        const msg = event.message;
        const evChannel: ChatChannel =
          event.channel === 'teacher_student' || msg.channel === 'teacher_student'
            ? 'teacher_student'
            : 'teacher_parent';
        const targetKey = roomKey(event.studentId, evChannel);
        const isCurrentlyOpen =
          activeKindRef.current === 'direct' && activeKeyRef.current === targetKey;
        const isFromOther = msg.senderId !== currentUser.id;

        if (isCurrentlyOpen) {
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
          scrollToBottom();
          if (isFromOther) {
            markChatRoomReadApi(event.studentId, evChannel).catch(() => {});
          }
        }

        const preview = msg.text
          ? msg.text
          : msg.attachments && msg.attachments.length > 0
            ? formatAttachmentsPreview(msg.attachments, lang)
            : msg.stickerEmoji
              ? msg.stickerEmoji
              : msg.audioDataUrl
                ? `🎙️ ${msg.durationSec || 1}s`
                : '';

        setRooms((prev) => {
          const exists = prev.some((r) => roomKey(r.studentId, r.channel) === targetKey);
          if (!exists) {
            loadAll(true);
            return prev;
          }
          const next = prev.map((r) => {
            if (roomKey(r.studentId, r.channel) !== targetKey) return r;
            return {
              ...r,
              lastMessageText: preview,
              lastMessageAt: msg.createdAt,
              lastMessageSenderName: msg.senderName,
              unreadCount: isCurrentlyOpen || !isFromOther ? 0 : (r.unreadCount || 0) + 1,
            };
          });
          next.sort((a, b) => {
            if (a.unreadCount !== b.unreadCount) return b.unreadCount - a.unreadCount;
            if (a.lastMessageAt && b.lastMessageAt) {
              return b.lastMessageAt.localeCompare(a.lastMessageAt);
            }
            if (a.lastMessageAt) return -1;
            if (b.lastMessageAt) return 1;
            return a.studentName.localeCompare(b.studentName);
          });
          reportCombinedUnread(next, groupsRef.current);
          return next;
        });
      } else if (event.type === 'student:presence') {
        setRooms((prev) =>
          prev.map((r) =>
            r.studentId === event.studentId && r.counterpartRole === 'student'
              ? { ...r, counterpartOnline: event.online }
              : r
          )
        );
        setGroups((prev) =>
          prev.map((g) => {
            if (!g.memberIds.includes(event.studentId)) return g;
            const nextMembers = g.members.map((m) =>
              m.userId === event.studentId ? { ...m, online: event.online } : m
            );
            return {
              ...g,
              members: nextMembers,
              onlineCount: nextMembers.filter((m) => m.online).length,
            };
          })
        );
      } else if (event.type === 'group:message') {
        const msg = event.message;
        const isCurrentlyOpen =
          activeKindRef.current === 'group' && activeGroupIdRef.current === event.groupId;
        const isFromOtherUser = msg.kind !== 'system' && msg.senderId !== currentUser.id;

        if (isCurrentlyOpen) {
          setGroupMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
          scrollToBottom();
          if (isFromOtherUser) {
            markGroupReadApi(event.groupId).catch(() => {});
          }
        }

        const preview = msg.text
          ? msg.text
          : msg.attachments && msg.attachments.length > 0
            ? formatAttachmentsPreview(msg.attachments, lang)
            : msg.stickerEmoji
              ? msg.stickerEmoji
              : msg.audioDataUrl
                ? `🎙️ ${msg.durationSec || 1}s`
                : '';

        setGroups((prev) => {
          const exists = prev.some((g) => g.id === event.groupId);
          if (!exists) {
            loadAll(true);
            return prev;
          }
          const next = prev.map((g) => {
            if (g.id !== event.groupId) return g;
            return {
              ...g,
              lastMessageText: preview,
              lastMessageAt: msg.createdAt,
              lastMessageSenderName: msg.senderName,
              unreadCount: isCurrentlyOpen || !isFromOtherUser ? 0 : (g.unreadCount || 0) + 1,
            };
          });
          next.sort((a, b) => {
            if (a.unreadCount !== b.unreadCount) return b.unreadCount - a.unreadCount;
            const aTs = a.lastMessageAt || a.updatedAt;
            const bTs = b.lastMessageAt || b.updatedAt;
            return bTs.localeCompare(aTs);
          });
          reportCombinedUnread(roomsRef.current, next);
          return next;
        });
      } else if (
        event.type === 'group:created' ||
        event.type === 'group:updated' ||
        event.type === 'group:member_changed'
      ) {
        if (
          event.type === 'group:member_changed' &&
          event.message &&
          activeKindRef.current === 'group' &&
          activeGroupIdRef.current === event.groupId
        ) {
          const sysMsg = event.message;
          if (
            (event.action === 'removed' || event.action === 'left') &&
            event.affectedUserIds.includes(currentUser.id)
          ) {
            setShowManageDrawer(false);
            setSelectedGroupId(null);
            setGroupMessages([]);
            if (event.action === 'removed') {
              setErrorMsg(c.removedNotice);
            }
          } else {
            setGroupMessages((prev) =>
              prev.some((m) => m.id === sysMsg.id) ? prev : [...prev, sysMsg]
            );
            scrollToBottom();
          }
        }
        loadAll(true);
      } else if (event.type === 'group:deleted') {
        if (activeGroupIdRef.current === event.groupId) {
          setShowManageDrawer(false);
          setSelectedGroupId(null);
          setGroupMessages([]);
        }
        setGroups((prev) => {
          const next = prev.filter((g) => g.id !== event.groupId);
          reportCombinedUnread(roomsRef.current, next);
          return next;
        });
      }
    });
    return unsub;
  }, [hasToken, currentUser.id, loadAll, reportCombinedUnread, scrollToBottom, c.removedNotice]);

  const handleSelectRoom = (studentId: string, channel: ChatChannel) => {
    setSelectedKey(roomKey(studentId, channel));
    setActiveThreadKind('direct');
    setSidebarMode('direct');
    setMobilePane('thread');
  };

  const handleSelectGroup = (groupId: string, openPanel = false) => {
    setSelectedGroupId(groupId);
    setActiveThreadKind('group');
    setSidebarMode('groups');
    setMobilePane('thread');
    if (openPanel) {
      if (typeof window !== 'undefined' && window.innerWidth >= 1280 && !isMobile) {
        setShowDockedPanel(true);
      } else {
        setShowManageDrawer(true);
      }
    }
  };

  const handleToggleManagePanel = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1280 && !isMobile) {
      setShowDockedPanel((prev) => !prev);
    } else {
      setShowManageDrawer((prev) => !prev);
    }
  };

  const handleGroupCreatedOrJoined = (group: ChatGroupSummary) => {
    setGroups((prev) => {
      const exists = prev.some((g) => g.id === group.id);
      const next = exists ? prev.map((g) => (g.id === group.id ? group : g)) : [group, ...prev];
      reportCombinedUnread(roomsRef.current, next);
      return next;
    });
    setSelectedGroupId(group.id);
    setSidebarMode('groups');
    setActiveThreadKind('group');
    setMobilePane('thread');
  };

  const handleGroupUpdatedLocal = (updated: ChatGroupSummary) => {
    setGroups((prev) => {
      const next = prev.map((g) => (g.id === updated.id ? updated : g));
      reportCombinedUnread(roomsRef.current, next);
      return next;
    });
  };

  const handleQuickGroupMarkRead = async (group: ChatGroupSummary) => {
    if (group.unreadCount <= 0) return;
    const key = `read:${group.id}`;
    setBusyGroupActionKey(key);
    try {
      await markGroupReadApi(group.id);
      setGroups((prev) => {
        const next = prev.map((g) => (g.id === group.id ? { ...g, unreadCount: 0 } : g));
        reportCombinedUnread(roomsRef.current, next);
        return next;
      });
    } catch {
      // ignore transient errors
    } finally {
      setBusyGroupActionKey(null);
    }
  };

  const handleQuickGroupToggleArchive = async (group: ChatGroupSummary) => {
    if (!group.isAdmin) return;
    const key = `archive:${group.id}`;
    setBusyGroupActionKey(key);
    setErrorMsg(null);
    try {
      const updated = await updateChatGroupApi(group.id, { isArchived: !group.isArchived });
      setGroups((prev) => {
        const next = prev.map((g) => (g.id === updated.id ? updated : g));
        reportCombinedUnread(roomsRef.current, next);
        return next;
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : c.sendError);
    } finally {
      setBusyGroupActionKey(null);
    }
  };

  const handleGroupRemovedOrLeft = (groupId: string) => {
    setGroups((prev) => {
      const next = prev.filter((g) => g.id !== groupId);
      reportCombinedUnread(roomsRef.current, next);
      if (selectedGroupId === groupId) {
        setSelectedGroupId(next.length > 0 ? next[0].id : null);
      }
      return next;
    });
    setGroupMessages([]);
    if (isMobile) {
      setMobilePane('list');
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    if (isRecording) {
      stopRecording();
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(c.micDenied);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recordSecRef.current = 0;
      setRecordSec(0);
      setIsRecording(true);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const finalSec = Math.max(1, recordSecRef.current);
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
          mediaStreamRef.current = null;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          if (result) {
            setVoiceDraft({ dataUrl: result, durationSec: finalSec });
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      timerRef.current = window.setInterval(() => {
        recordSecRef.current += 1;
        setRecordSec(recordSecRef.current);
        if (recordSecRef.current >= MAX_RECORD_SECONDS) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setErrorMsg(c.micDenied);
      stopRecording();
    }
  };

  const handleAttachFiles = async (rawFiles: FileList | File[]) => {
    if (!hasToken) return;
    const files = Array.from(rawFiles || []);
    if (files.length === 0) return;

    const target =
      activeThreadKind === 'group'
        ? activeGroup && activeGroup.canSend
          ? ({ scope: 'group', groupId: activeGroup.id } as const)
          : null
        : activeRoom && activeRoom.canSend
          ? ({
              scope: 'direct',
              studentId: activeRoom.studentId,
              channel: activeRoom.channel,
            } as const)
          : null;

    if (!target) return;

    const attCopy = getAttachmentUiCopy(lang);
    const currentCount = pendingAttachmentsRef.current.filter((p) => p.status !== 'error').length;
    const remainingSlots = MAX_CHAT_ATTACHMENTS_PER_MESSAGE - currentCount;
    if (remainingSlots <= 0) {
      setErrorMsg(attCopy.maxCountErr);
      return;
    }

    const batch = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setErrorMsg(attCopy.maxCountErr);
    } else {
      setErrorMsg(null);
    }

    for (const file of batch) {
      const check = validateClientAttachmentFile(file, lang);
      if ('error' in check) {
        setErrorMsg(check.error);
        continue;
      }

      const localId = `pend-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const previewUrl = check.kind === 'image' ? URL.createObjectURL(file) : undefined;
      const draftItem: PendingChatAttachment = {
        localId,
        fileName: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        kind: check.kind,
        previewUrl,
        progress: 5,
        status: 'uploading',
      };

      setPendingAttachments((prev) => [...prev, draftItem]);

      uploadChatAttachmentApi(file, target, (pct) => {
        setPendingAttachments((prev) =>
          prev.map((item) => (item.localId === localId ? { ...item, progress: pct } : item))
        );
      })
        .then((uploaded) => {
          setPendingAttachments((prev) =>
            prev.map((item) =>
              item.localId === localId
                ? { ...item, status: 'ready', progress: 100, uploaded }
                : item
            )
          );
        })
        .catch((err) => {
          const message = err instanceof Error ? err.message : attCopy.uploadFailedErr;
          setErrorMsg(message);
          setPendingAttachments((prev) =>
            prev.map((item) =>
              item.localId === localId ? { ...item, status: 'error', error: message } : item
            )
          );
        });
    }
  };

  const handleRemovePendingAttachment = (localId: string) => {
    setPendingAttachments((prev) => {
      const target = prev.find((item) => item.localId === localId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.localId !== localId);
    });
  };

  const isUploadingAttachments = pendingAttachments.some((p) => p.status === 'uploading');
  const readyAttachmentIds = pendingAttachments
    .filter((p) => p.status === 'ready' && p.uploaded?.id)
    .map((p) => p.uploaded!.id);

  const sendDirectMessage = async (opts: { text?: string; stickerId?: string }) => {
    if (!activeRoom || !activeRoom.canSend || !hasToken) return;
    if (!opts.stickerId && isUploadingAttachments) return;
    const text = (opts.text || '').trim();
    const stickerId = opts.stickerId;
    const audioDataUrl = !stickerId ? voiceDraft?.dataUrl : undefined;
    const durationSec = !stickerId ? voiceDraft?.durationSec : undefined;
    const attachmentIds = !stickerId && readyAttachmentIds.length > 0 ? readyAttachmentIds : undefined;

    if (!text && !stickerId && !audioDataUrl && !attachmentIds) return;

    setIsSending(true);
    setErrorMsg(null);
    try {
      const created = await sendStudentChatMessageApi(activeRoom.studentId, {
        channel: activeRoom.channel,
        text: text || undefined,
        stickerId,
        audioDataUrl,
        durationSec,
        attachmentIds,
      });
      setMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
      if (!stickerId) {
        setDraftText('');
        setVoiceDraft(null);
        clearPendingAttachments();
      }
      scrollToBottom();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : c.sendError);
    } finally {
      setIsSending(false);
    }
  };

  const sendGroupMsg = async (opts: { text?: string; stickerId?: string }) => {
    if (!activeGroup || !activeGroup.canSend || !hasToken) return;
    if (!opts.stickerId && isUploadingAttachments) return;
    const text = (opts.text || '').trim();
    const stickerId = opts.stickerId;
    const audioDataUrl = !stickerId ? voiceDraft?.dataUrl : undefined;
    const durationSec = !stickerId ? voiceDraft?.durationSec : undefined;
    const attachmentIds = !stickerId && readyAttachmentIds.length > 0 ? readyAttachmentIds : undefined;

    if (!text && !stickerId && !audioDataUrl && !attachmentIds) return;

    setIsSending(true);
    setErrorMsg(null);
    try {
      const created = await sendGroupMessageApi(activeGroup.id, {
        text: text || undefined,
        stickerId,
        audioDataUrl,
        durationSec,
        attachmentIds,
      });
      setGroupMessages((prev) =>
        prev.some((m) => m.id === created.id) ? prev : [...prev, created]
      );
      if (!stickerId) {
        setDraftText('');
        setVoiceDraft(null);
        clearPendingAttachments();
      }
      scrollToBottom();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : c.sendError);
    } finally {
      setIsSending(false);
    }
  };

  const sendActiveMessage = (opts: { text?: string; stickerId?: string }) => {
    if (activeThreadKind === 'group') {
      return sendGroupMsg(opts);
    }
    return sendDirectMessage(opts);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    sendActiveMessage({ text: draftText });
  };

  const availableStickers = useMemo(() => {
    if (isStudent) {
      return CHAT_STICKERS.filter((s) => s.audience === 'student' || s.audience === 'both');
    }
    if (isTeacherLike) {
      return CHAT_STICKERS.filter((s) => s.audience === 'teacher' || s.audience === 'both');
    }
    return CHAT_STICKERS.filter((s) => s.audience === 'both');
  }, [isStudent, isTeacherLike]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((r) => {
      if (filterMode === 'unread' && r.unreadCount === 0) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.counterpartName.toLowerCase().includes(q) ||
        r.lastMessageText.toLowerCase().includes(q)
      );
    });
  }, [rooms, searchQuery, filterMode]);

  const groupFilterCounts = useMemo(
    () => computeGroupFilterCounts(groups, isTeacherLike ? groupActivityFilter : 'all'),
    [groups, isTeacherLike, groupActivityFilter]
  );

  const groupStatusCounts = groupFilterCounts.status;
  const groupAudienceCounts = groupFilterCounts.audience;

  const activeGroupFilterCount = useMemo(() => {
    if (!isTeacherLike) return 0;
    let count = 0;
    if (groupActivityFilter !== 'active') count += 1;
    if (gradeFilter !== 'all') count += 1;
    if (audienceFilter !== 'all') count += 1;
    return count;
  }, [isTeacherLike, groupActivityFilter, gradeFilter, audienceFilter]);

  const hasActiveGroupFilters = searchQuery.trim().length > 0 || activeGroupFilterCount > 0;

  const resetGroupFilters = () => {
    setSearchQuery('');
    setGroupActivityFilter(isTeacherLike ? 'active' : 'all');
    setGradeFilter('all');
    setAudienceFilter('all');
    setFilterMode('all');
  };

  const filteredGroups = useMemo(
    () =>
      filterTeacherGroups(
        groups,
        {
          searchQuery,
          activityFilter: groupActivityFilter,
          gradeFilter,
          audienceFilter,
          isTeacherLike,
          nonTeacherUnreadOnly: filterMode === 'unread',
        },
        lang
      ),
    [
      groups,
      searchQuery,
      isTeacherLike,
      groupActivityFilter,
      gradeFilter,
      audienceFilter,
      filterMode,
      lang,
    ]
  );

  const siblingRoom = useMemo(() => {
    if (activeThreadKind !== 'direct' || !activeRoom || isStudent) return null;
    const otherChannel: ChatChannel =
      activeRoom.channel === 'teacher_parent' ? 'teacher_student' : 'teacher_parent';
    return (
      rooms.find((r) => r.studentId === activeRoom.studentId && r.channel === otherChannel) || null
    );
  }, [activeThreadKind, activeRoom, rooms, isStudent]);

  const getRoleLabel = (role: UserRole): string => {
    if (role === 'teacher') return c.roleTeacher;
    if (role === 'parent') return c.roleParent;
    if (role === 'superadmin') return c.roleAdmin;
    return c.roleStudent;
  };

  const getAudienceLabel = (aud: GroupAudienceType): string => {
    if (aud === 'students') return c.audienceStudents;
    if (aud === 'parents') return c.audienceParents;
    return c.audienceMixed;
  };

  const getChannelLabel = (channel: ChatChannel, short = false): string => {
    if (channel === 'teacher_student') {
      return short ? c.channelTeacherStudentShort : c.channelTeacherStudent;
    }
    return short ? c.channelTeacherParentShort : c.channelTeacherParent;
  };

  const directUnread = useMemo(
    () => rooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0),
    [rooms]
  );
  const groupUnread = useMemo(
    () => groups.reduce((sum, g) => sum + (g.unreadCount || 0), 0),
    [groups]
  );
  const totalUnread = directUnread + groupUnread;

  const showSidebar = !isMobile || mobilePane === 'list';
  const showThread = !isMobile || mobilePane === 'thread';
  const isDockedPanelVisible =
    !isMobile && activeThreadKind === 'group' && Boolean(activeGroup) && showDockedPanel;

  const subtitle = isStudent
    ? c.pageSubtitleStudent
    : isParent
      ? c.pageSubtitleParent
      : c.pageSubtitleTeacher;

  const isEmeraldAccent =
    (activeThreadKind === 'direct' && activeRoom?.channel === 'teacher_student') ||
    (activeThreadKind === 'group' && activeGroup?.audienceType === 'students');

  const renderComposer = (placeholder: string) => (
    <div className="bg-white border-t border-slate-200 p-3 sm:p-3.5 space-y-2.5">
      {(isStudent || showStickers) && availableStickers.length > 0 && (
        <div className="space-y-1.5">
          {isStudent && (
            <span className="text-[11px] font-bold text-slate-500 block">
              {c.quickButtonsLabel}
            </span>
          )}
          <div className="flex flex-wrap gap-1.5">
            {availableStickers.map((st) => (
              <button
                key={st.id}
                type="button"
                disabled={isSending}
                onClick={() => sendActiveMessage({ stickerId: st.id })}
                className={`inline-flex items-center gap-1.5 rounded-xl border font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                  isStudent
                    ? 'px-3 py-2 text-xs bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-950 min-h-[40px]'
                    : 'px-2.5 py-1.5 text-[11px] bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <span className="text-base leading-none">{st.emoji}</span>
                <span>{st.labels[lang]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <PendingAttachmentBar
        items={pendingAttachments}
        lang={lang}
        onRemove={handleRemovePendingAttachment}
      />

      {voiceDraft && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
          <span className="text-[11px] font-bold text-emerald-900 shrink-0 tabular-nums">
            🎙️ {c.voiceReadyLabel} ({voiceDraft.durationSec}s)
          </span>
          <audio controls src={voiceDraft.dataUrl} className="flex-1 h-8" />
          <button
            type="button"
            onClick={() => setVoiceDraft(null)}
            className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
            aria-label="Remove voice draft"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmitForm}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFiles(true);
        }}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFiles(false);
          if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
            handleAttachFiles(e.dataTransfer.files);
          }
        }}
        className={`flex items-center gap-2 rounded-2xl transition-colors ${
          isDraggingFiles ? 'ring-2 ring-indigo-400 bg-indigo-50/50 p-1' : ''
        }`}
      >
        <ChatAttachmentPicker
          lang={lang}
          disabled={isSending || !hasToken}
          onFilesSelected={handleAttachFiles}
        />

        <button
          type="button"
          onClick={startRecording}
          title={isRecording ? c.stopRecordingTitle : c.recordVoiceTitle}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
            isStudent ? 'min-w-[44px] h-11 px-3 text-xs' : 'w-11 h-11'
          } ${
            isRecording
              ? 'bg-rose-600 hover:bg-rose-700 text-white'
              : isEmeraldAccent
                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          {isRecording ? (
            <>
              <Square className="w-4 h-4 fill-white shrink-0" />
              {isStudent && <span className="tabular-nums">{recordSec}s</span>}
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 shrink-0" />
              {isStudent && <span className="hidden sm:inline">{c.voiceNoteTag}</span>}
            </>
          )}
        </button>

        {!isStudent && (
          <button
            type="button"
            onClick={() => setShowStickers((prev) => !prev)}
            title={c.stickersToggle}
            className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors cursor-pointer shrink-0 ${
              showStickers
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            <Smile className="w-4 h-4" />
          </button>
        )}

        <input
          type="text"
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          maxLength={1000}
          placeholder={isRecording ? `${c.recordingLabel}... ${recordSec}s` : placeholder}
          className={`flex-1 min-w-0 px-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${
            isEmeraldAccent ? 'focus:ring-emerald-400' : 'focus:ring-indigo-400'
          } h-11 text-sm`}
        />

        <button
          type="submit"
          disabled={
            isSending ||
            isUploadingAttachments ||
            (!draftText.trim() && !voiceDraft && readyAttachmentIds.length === 0)
          }
          data-testid="chat-send-btn"
          className={`inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-white font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-50 h-11 text-xs sm:text-sm ${
            isEmeraldAccent
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {isSending || isUploadingAttachments ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">{c.sendBtn}</span>
        </button>
      </form>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Compact Workspace Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
            aria-label={c.backBtn}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 truncate">
                {c.pageTitle}
              </h1>
              {totalUnread > 0 && (
                <span className="px-2 py-0.5 rounded-lg bg-rose-600 text-white text-xs font-bold tabular-nums">
                  {totalUnread}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasToken && isTeacherLike && (
            <button
              type="button"
              onClick={() => setShowCreateGroupModal(true)}
              className="h-10 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{c.newGroupBtn}</span>
            </button>
          )}

          {hasToken && !isTeacherLike && (
            <button
              type="button"
              onClick={() => setShowJoinGroupModal(true)}
              className="h-10 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{c.joinByCodeBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => loadAll(true)}
            disabled={isLoadingLists || !hasToken}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLists ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{c.refreshBtn}</span>
          </button>
        </div>
      </div>

      {!hasToken && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-medium text-amber-950 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{c.guestNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs font-semibold text-rose-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-700 hover:text-rose-900 text-xs font-bold cursor-pointer shrink-0"
          >
            ×
          </button>
        </div>
      )}

      {/* Main Split Workspace (2-pane for Direct, 3-pane with Docked Side Panel for Group Chat) */}
      <div
        className={`bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden grid ${
          isMobile
            ? 'grid-cols-1'
            : isDockedPanelVisible
              ? 'grid-cols-1 lg:grid-cols-[310px_1fr] xl:grid-cols-[300px_1fr_340px]'
              : 'grid-cols-1 lg:grid-cols-[330px_1fr]'
        } min-h-[560px] lg:h-[calc(100dvh-13rem)]`}
      >
        {/* LEFT PANE: Direct Rooms & Groups List */}
        {showSidebar && (
          <aside className="border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col min-h-0 bg-slate-50/40">
            <div className="p-3.5 border-b border-slate-200/80 space-y-2.5 bg-white">
              {/* Primary Direct / Groups Switcher */}
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMode('direct');
                    if (rooms.length > 0) setActiveThreadKind('direct');
                  }}
                  className={`h-9 px-2.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    sidebarMode === 'direct'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{c.tabDirect}</span>
                  {directUnread > 0 && (
                    <span className="px-1.5 py-0.2 rounded-md bg-rose-600 text-white text-[10px] font-bold tabular-nums">
                      {directUnread}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMode('groups');
                    if (groups.length > 0) setActiveThreadKind('group');
                  }}
                  className={`h-9 px-2.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    sidebarMode === 'groups'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{c.tabGroups}</span>
                  <span className="text-[11px] text-slate-400 tabular-nums">({groups.length})</span>
                  {groupUnread > 0 && (
                    <span className="px-1.5 py-0.2 rounded-md bg-rose-600 text-white text-[10px] font-bold tabular-nums">
                      {groupUnread}
                    </span>
                  )}
                </button>
              </div>

              {/* Search + Collapsible Filter Trigger (Teacher Groups) */}
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      sidebarMode === 'groups' ? c.searchGroupPlaceholder : c.searchPlaceholder
                    }
                    className="w-full h-10 pl-9 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={c.resetFiltersBtn}
                      className="w-6 h-6 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {sidebarMode === 'groups' && isTeacherLike && (
                  <button
                    type="button"
                    onClick={() => setIsGroupFilterPanelOpen((prev) => !prev)}
                    aria-expanded={isGroupFilterPanelOpen}
                    className={`h-10 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isGroupFilterPanelOpen || activeGroupFilterCount > 0
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                    <span>{c.filtersBtn}</span>
                    {activeGroupFilterCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-md bg-indigo-600 text-white text-[10px] font-bold tabular-nums">
                        {activeGroupFilterCount}
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* Direct Tab OR Non-Teacher Groups Tab: Simple All / Unread Switcher */}
              {(sidebarMode === 'direct' || !isTeacherLike) && (
                <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setFilterMode('all')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      filterMode === 'all'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {c.filterAll} ({sidebarMode === 'groups' ? groups.length : rooms.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterMode('unread')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      filterMode === 'unread'
                        ? 'bg-white text-rose-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {c.filterUnread} ({sidebarMode === 'groups' ? groupUnread : directUnread})
                  </button>
                </div>
              )}

              {/* Teacher Groups: Compact Active Filter Summary (when panel collapsed) */}
              {sidebarMode === 'groups' &&
                isTeacherLike &&
                !isGroupFilterPanelOpen &&
                activeGroupFilterCount > 0 && (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 pt-0.5">
                    <span className="truncate">
                      {[
                        groupActivityFilter !== 'active'
                          ? groupActivityFilter === 'archived'
                            ? c.statusArchived
                            : groupActivityFilter === 'unread'
                              ? c.filterUnread
                              : c.filterAll
                          : null,
                        gradeFilter !== 'all' ? getGroupGradeLabel(gradeFilter, lang) : null,
                        audienceFilter !== 'all' ? getAudienceLabel(audienceFilter) : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={resetGroupFilters}
                      className="text-indigo-700 hover:text-indigo-900 font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {c.resetFiltersBtn}
                    </button>
                  </div>
                )}

              {/* Teacher Groups: Collapsible Multi-Criteria Filter Panel */}
              {sidebarMode === 'groups' && isTeacherLike && isGroupFilterPanelOpen && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  {/* Activity Status Filter */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-600">
                        {c.filterStatusLabel}
                      </span>
                      {hasActiveGroupFilters && (
                        <button
                          type="button"
                          onClick={resetGroupFilters}
                          className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 whitespace-nowrap cursor-pointer"
                        >
                          {c.resetFiltersBtn}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-1 bg-slate-200/70 p-1 rounded-xl">
                      {(
                        [
                          { key: 'active', label: c.statusActive, count: groupStatusCounts.active },
                          { key: 'unread', label: c.filterUnread, count: groupStatusCounts.unread },
                          {
                            key: 'archived',
                            label: c.statusArchived,
                            count: groupStatusCounts.archived,
                          },
                          { key: 'all', label: c.filterAll, count: groupStatusCounts.all },
                        ] as const
                      ).map((opt) => {
                        const active = groupActivityFilter === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setGroupActivityFilter(opt.key)}
                            className={`h-8 px-2 rounded-lg text-[11px] font-bold whitespace-nowrap truncate tabular-nums transition-colors cursor-pointer ${
                              active
                                ? opt.key === 'unread'
                                  ? 'bg-white text-rose-700 shadow-2xs'
                                  : opt.key === 'active'
                                    ? 'bg-white text-emerald-700 shadow-2xs'
                                    : 'bg-white text-slate-900 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {opt.label} ({opt.count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Grade Level Filter */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-600 block">
                      {c.filterGradeLabel}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setGradeFilter('all')}
                        className={`h-7 px-2.5 rounded-lg border text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                          gradeFilter === 'all'
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {c.allGradesLabel} ({groupFilterCounts.grade.all})
                      </button>
                      {GROUP_GRADE_OPTIONS.map((gOpt) => {
                        const active = gradeFilter === gOpt;
                        const count = groupFilterCounts.grade[gOpt] || 0;
                        return (
                          <button
                            key={gOpt}
                            type="button"
                            onClick={() => setGradeFilter(gOpt)}
                            className={`h-7 px-2.5 rounded-lg border text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                              active
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {getGroupGradeLabel(gOpt, lang)} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Audience Filter */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-600 block">
                      {c.filterAudienceLabel}
                    </span>
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          { key: 'all', label: c.filterAll, count: groupAudienceCounts.all },
                          {
                            key: 'students',
                            label: c.audienceStudents,
                            count: groupAudienceCounts.students,
                          },
                          {
                            key: 'parents',
                            label: c.audienceParents,
                            count: groupAudienceCounts.parents,
                          },
                          { key: 'mixed', label: c.audienceMixed, count: groupAudienceCounts.mixed },
                        ] as const
                      ).map((item) => {
                        const active = audienceFilter === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => setAudienceFilter(item.key)}
                            className={`h-7 px-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer truncate tabular-nums ${
                              active
                                ? item.key === 'students'
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : item.key === 'parents'
                                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                                    : item.key === 'mixed'
                                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                                      : 'bg-slate-900 border-slate-900 text-white'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {item.label} ({item.count})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* LIST CONTENT */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {isLoadingLists && rooms.length === 0 && groups.length === 0 ? (
                <div className="p-8 text-center text-slate-400 flex flex-col items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              ) : sidebarMode === 'direct' ? (
                filteredRooms.length === 0 ? (
                  <div className="p-6 text-center space-y-1.5">
                    <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">{c.noRoomsTitle}</p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {isStudent
                        ? c.noRoomsBodyStudent
                        : isParent
                          ? c.noRoomsBodyParent
                          : c.noRoomsBodyTeacher}
                    </p>
                  </div>
                ) : (
                  filteredRooms.map((room) => {
                    const key = roomKey(room.studentId, room.channel);
                    const isActive = activeThreadKind === 'direct' && key === selectedKey;
                    const isStudentChannel = room.channel === 'teacher_student';

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectRoom(room.studentId, room.channel)}
                        className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer flex items-start gap-3 ${
                          isActive
                            ? isStudentChannel
                              ? 'bg-emerald-50/90'
                              : 'bg-indigo-50/90'
                            : 'hover:bg-white'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 border ${
                            isStudentChannel
                              ? 'bg-emerald-50 border-emerald-200'
                              : 'bg-indigo-50 border-indigo-200'
                          }`}
                        >
                          {isParent ? room.studentAvatar : room.counterpartAvatar}
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {isParent ? room.studentName : room.counterpartName}
                            </span>
                            {room.lastMessageAt && (
                              <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                                {formatMessageTime(room.lastMessageAt)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                            <span
                              className={`font-bold ${
                                isStudentChannel ? 'text-emerald-700' : 'text-indigo-700'
                              }`}
                            >
                              {getChannelLabel(room.channel, true)}
                            </span>
                            {room.isReadOnlyOversight && (
                              <>
                                <span>·</span>
                                <span className="inline-flex items-center gap-0.5 text-amber-700 font-semibold">
                                  <Eye className="w-3 h-3" />
                                  {c.oversightBadge}
                                </span>
                              </>
                            )}
                            {!isParent && !isStudent && !isStudentChannel && (
                              <>
                                <span>·</span>
                                <span className="truncate">{room.studentName}</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <p className="text-[11px] text-slate-500 truncate">
                              {room.lastMessageText || c.noMessagesYet}
                            </p>
                            {room.unreadCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold shrink-0 tabular-nums">
                                {room.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )
              ) : filteredGroups.length === 0 ? (
                groups.length > 0 && (hasActiveGroupFilters || filterMode === 'unread') ? (
                  <div className="p-6 text-center space-y-3">
                    <Search className="w-7 h-7 text-slate-300 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700">{c.noFilteredGroupsTitle}</p>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {c.noFilteredGroupsBody}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetGroupFilters}
                      className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-indigo-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{c.resetFiltersBtn}</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-6 text-center space-y-3">
                    <Users className="w-8 h-8 text-slate-300 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700">{c.noGroupsTitle}</p>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {isTeacherLike ? c.noGroupsBodyTeacher : c.noGroupsBodyMember}
                      </p>
                    </div>
                    {hasToken && (
                      <div className="flex flex-wrap justify-center gap-2 pt-1">
                        {isTeacherLike ? (
                          <button
                            type="button"
                            onClick={() => setShowCreateGroupModal(true)}
                            className="h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{c.newGroupBtn}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowJoinGroupModal(true)}
                            className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>{c.joinByCodeBtn}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )
              ) : (
                filteredGroups.map((group) => {
                  const isActive = activeThreadKind === 'group' && group.id === selectedGroupId;
                  const lifecycleState = getGroupEntryLifecycleState(group);
                  const hasUnread = group.unreadCount > 0;
                  const isMarkingRead = busyGroupActionKey === `read:${group.id}`;
                  const isTogglingArchive = busyGroupActionKey === `archive:${group.id}`;
                  const audienceTone =
                    group.audienceType === 'students'
                      ? 'text-emerald-700'
                      : group.audienceType === 'parents'
                        ? 'text-indigo-700'
                        : 'text-amber-800';

                  return (
                    <div
                      key={group.id}
                      className={`px-3.5 py-3 transition-colors flex items-start gap-2 ${
                        isActive
                          ? 'bg-indigo-50/85'
                          : lifecycleState === 'archived'
                            ? 'bg-slate-50/80 hover:bg-slate-100/75'
                            : lifecycleState === 'unread'
                              ? 'bg-rose-50/35 hover:bg-rose-50/60'
                              : 'hover:bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectGroup(group.id)}
                        className="flex-1 min-w-0 text-left flex items-start gap-3 cursor-pointer"
                      >
                        <div className={group.isArchived ? 'opacity-65' : ''}>
                          <GroupAvatar
                            name={group.name}
                            avatarEmoji={group.avatarEmoji}
                            avatarColor={group.avatarColor}
                            audienceType={group.audienceType}
                            size="md"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs truncate ${
                                group.isArchived
                                  ? 'font-semibold text-slate-600'
                                  : hasUnread
                                    ? 'font-extrabold text-slate-950'
                                    : 'font-bold text-slate-900'
                              }`}
                            >
                              {group.name}
                            </span>
                            {group.lastMessageAt && (
                              <span
                                className={`text-[10px] shrink-0 tabular-nums ${
                                  hasUnread ? 'text-rose-700 font-bold' : 'text-slate-400'
                                }`}
                              >
                                {formatMessageTime(group.lastMessageAt)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate tabular-nums">
                            <span
                              className={`font-bold ${
                                group.isArchived ? 'text-slate-600' : 'text-emerald-700'
                              }`}
                            >
                              {group.isArchived ? c.statusArchivedFull : c.activeStateLabel}
                            </span>
                            <span>·</span>
                            <span>{getGroupGradeLabel(group.grade, lang)}</span>
                            <span>·</span>
                            <span className={`font-semibold ${audienceTone}`}>
                              {getAudienceLabel(group.audienceType)}
                            </span>
                            <span>·</span>
                            <span>
                              {group.memberCount} {c.membersShort}
                            </span>
                            {!group.isArchived && group.onlyAdminsCanPost && (
                              <>
                                <span>·</span>
                                <Megaphone className="w-3 h-3 text-amber-600 shrink-0" />
                              </>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <p
                              className={`text-[11px] truncate ${
                                hasUnread && !group.isArchived
                                  ? 'text-slate-800 font-semibold'
                                  : 'text-slate-500'
                              }`}
                            >
                              {group.lastMessageText || c.noMessagesYet}
                            </p>
                            {hasUnread && (
                              <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold shrink-0 tabular-nums">
                                {group.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      {/* Inline Quick Actions (Mark Read, Archive/Restore, Manage) */}
                      {(hasUnread || group.isAdmin) && (
                        <div className="flex items-center gap-1 shrink-0 mt-0.5">
                          {hasUnread && (
                            <button
                              type="button"
                              onClick={() => handleQuickGroupMarkRead(group)}
                              disabled={isMarkingRead}
                              title={c.quickMarkRead}
                              aria-label={c.quickMarkRead}
                              className="w-7 h-7 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isMarkingRead ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CheckCheck className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}

                          {group.isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleQuickGroupToggleArchive(group)}
                                disabled={isTogglingArchive}
                                title={group.isArchived ? c.quickRestore : c.quickArchive}
                                aria-label={group.isArchived ? c.quickRestore : c.quickArchive}
                                className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 ${
                                  group.isArchived
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-white/80 border-slate-200 text-slate-500 hover:text-amber-700 hover:border-amber-200'
                                }`}
                              >
                                {isTogglingArchive ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : group.isArchived ? (
                                  <ArchiveRestore className="w-3.5 h-3.5" />
                                ) : (
                                  <Archive className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSelectGroup(group.id, true)}
                                title={c.manageGroupBtn}
                                aria-label={c.manageGroupBtn}
                                className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
                                  isActive
                                    ? 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                                    : 'bg-white/80 border-slate-200 text-slate-500 hover:text-indigo-700 hover:border-indigo-200'
                                }`}
                              >
                                <Settings className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Sidebar Bottom Quick Action when in Groups Tab */}
            {sidebarMode === 'groups' && hasToken && groups.length > 0 && (
              <div className="p-3 border-t border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() =>
                    isTeacherLike ? setShowCreateGroupModal(true) : setShowJoinGroupModal(true)
                  }
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  {isTeacherLike ? (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>{c.newGroupBtn}</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{c.joinByCodeBtn}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </aside>
        )}

        {/* RIGHT PANE: Active Direct or Group Thread */}
        {showThread && (
          <section className="flex flex-col min-h-0 bg-[#FFFDF9]">
            {activeThreadKind === 'group' ? (
              !activeGroup ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                  <div className="w-14 h-14 rounded-3xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                    <Users className="w-7 h-7" />
                  </div>
                  <h2 className="font-display font-bold text-base text-slate-900">
                    {groups.length === 0 ? c.noGroupsTitle : c.tabGroups}
                  </h2>
                  <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                    {groups.length === 0
                      ? isTeacherLike
                        ? c.noGroupsBodyTeacher
                        : c.noGroupsBodyMember
                      : c.selectGroupPrompt}
                  </p>
                  {hasToken && (
                    <button
                      type="button"
                      onClick={() =>
                        isTeacherLike
                          ? setShowCreateGroupModal(true)
                          : setShowJoinGroupModal(true)
                      }
                      className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      {isTeacherLike ? (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>{c.newGroupBtn}</span>
                        </>
                      ) : (
                        <>
                          <KeyRound className="w-4 h-4" />
                          <span>{c.joinByCodeBtn}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Subtle Group Chat Top Accent Strip matching the group's chosen/auto color */}
                  <div
                    className={`h-1 w-full shrink-0 ${
                      GROUP_AVATAR_PALETTE[
                        activeGroup.avatarColor ||
                          resolveAutoGroupColor(activeGroup.name, activeGroup.audienceType)
                      ].accentBar
                    }`}
                  />

                  {/* GROUP THREAD HEADER */}
                  <div className="px-4 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isMobile && (
                        <button
                          type="button"
                          onClick={() => setMobilePane('list')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>{c.allRoomsBack}</span>
                        </button>
                      )}

                      <GroupAvatar
                        name={activeGroup.name}
                        avatarEmoji={activeGroup.avatarEmoji}
                        avatarColor={activeGroup.avatarColor}
                        audienceType={activeGroup.audienceType}
                        size="md"
                      />

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
                            {activeGroup.name}
                          </h2>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate tabular-nums">
                          <span className="font-semibold text-slate-600">{c.groupChatLabel}</span>
                          <span> · </span>
                          <span
                            className={`font-bold ${
                              activeGroup.audienceType === 'students'
                                ? 'text-emerald-700'
                                : activeGroup.audienceType === 'parents'
                                  ? 'text-indigo-700'
                                  : 'text-amber-800'
                            }`}
                          >
                            {getAudienceLabel(activeGroup.audienceType)}
                          </span>
                          <span> · </span>
                          <span>{getGroupGradeLabel(activeGroup.grade, lang)}</span>
                          <span> · </span>
                          <span>
                            {activeGroup.memberCount} {c.membersShort}
                          </span>
                          {activeGroup.isArchived ? (
                            <>
                              <span> · </span>
                              <span className="text-slate-700 font-semibold">
                                {c.statusArchivedFull}
                              </span>
                            </>
                          ) : (
                            activeGroup.onlineCount > 0 && (
                              <>
                                <span> · </span>
                                <span className="text-emerald-600 font-semibold">
                                  {activeGroup.onlineCount} {c.onlineLabel.toLowerCase()}
                                </span>
                              </>
                            )
                          )}
                          {!activeGroup.isArchived && activeGroup.onlyAdminsCanPost && (
                            <>
                              <span> · </span>
                              <span className="text-amber-700 font-semibold">
                                {c.announcementBadge}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleManagePanel}
                      className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        isDockedPanelVisible
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      {isDockedPanelVisible ? (
                        <>
                          <PanelRightClose className="w-4 h-4 text-indigo-600 hidden xl:block" />
                          <Settings className="w-3.5 h-3.5 text-indigo-600 xl:hidden" />
                          <span className="hidden xl:inline">{c.hidePanelBtn}</span>
                          <span className="xl:hidden">
                            {activeGroup.isAdmin ? c.manageGroupBtn : c.groupInfoBtn}
                          </span>
                        </>
                      ) : (
                        <>
                          <PanelRightOpen className="w-4 h-4 text-indigo-600" />
                          <span>{activeGroup.isAdmin ? c.manageGroupBtn : c.groupInfoBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Archived Group Banner */}
                  {activeGroup.isArchived && (
                    <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-800">
                      <div className="flex items-center gap-2 min-w-0">
                        <Archive className="w-4 h-4 text-slate-600 shrink-0" />
                        <span className="font-medium leading-snug">
                          {activeGroup.isAdmin ? c.archivedBannerAdmin : c.archivedBannerMember}
                        </span>
                      </div>
                      {activeGroup.isAdmin && (
                        <button
                          type="button"
                          disabled={isRestoringGroup}
                          onClick={async () => {
                            setIsRestoringGroup(true);
                            try {
                              const updated = await updateChatGroupApi(activeGroup.id, {
                                isArchived: false,
                              });
                              handleGroupUpdatedLocal(updated);
                            } catch (err) {
                              setErrorMsg(
                                err instanceof Error ? err.message : c.sendError
                              );
                            } finally {
                              setIsRestoringGroup(false);
                            }
                          }}
                          className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          {isRestoringGroup ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <ArchiveRestore className="w-3.5 h-3.5" />
                          )}
                          <span>{c.restoreGroupBtn}</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Announcement Mode Banner */}
                  {!activeGroup.isArchived && activeGroup.onlyAdminsCanPost && (
                    <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center gap-2 text-xs text-amber-950">
                      <Megaphone className="w-4 h-4 text-amber-700 shrink-0" />
                      <span className="font-medium leading-snug">
                        {activeGroup.isAdmin
                          ? c.announcementBannerAdmin
                          : c.announcementBannerMember}
                      </span>
                    </div>
                  )}

                  {/* GROUP MESSAGES FEED */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                    {isLoadingMessages ? (
                      <div className="h-full flex items-center justify-center text-slate-400">
                        <Loader2 className="w-6 h-6 animate-spin" />
                      </div>
                    ) : groupMessages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-2.5">
                        <GroupAvatar
                          name={activeGroup.name}
                          avatarEmoji={activeGroup.avatarEmoji}
                          avatarColor={activeGroup.avatarColor}
                          audienceType={activeGroup.audienceType}
                          size="lg"
                        />
                        <p className="text-sm font-bold text-slate-800">{c.noMessagesYet}</p>
                        <p className="text-xs text-slate-500 max-w-xs">{c.noGroupMessagesHint}</p>
                      </div>
                    ) : (
                      groupMessages.map((msg) => {
                        if (msg.kind === 'system') {
                          return (
                            <div key={msg.id} className="flex justify-center py-0.5">
                              <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-600 text-[11px] font-medium text-center">
                                {msg.text}
                              </span>
                            </div>
                          );
                        }

                        const isOwn = msg.senderId === currentUser.id;
                        const isSenderAdmin =
                          activeGroup.adminIds.includes(msg.senderId) ||
                          msg.senderRole === 'teacher' ||
                          msg.senderRole === 'superadmin';
                        const stickerMeta = msg.stickerId ? STICKER_BY_ID.get(msg.stickerId) : null;

                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 border space-y-1.5 shadow-2xs ${
                                isOwn
                                  ? isEmeraldAccent
                                    ? 'bg-emerald-600 text-white border-emerald-600 rounded-br-md'
                                    : 'bg-indigo-600 text-white border-indigo-600 rounded-br-md'
                                  : 'bg-white text-slate-800 border-slate-200 rounded-bl-md'
                              }`}
                            >
                              <div
                                className={`flex items-center gap-1.5 text-[10px] font-bold ${
                                  isOwn
                                    ? isEmeraldAccent
                                      ? 'text-emerald-100'
                                      : 'text-indigo-100'
                                    : 'text-slate-500'
                                }`}
                              >
                                <span>{msg.senderName}</span>
                                {isSenderAdmin && (
                                  <Shield className="w-3 h-3 shrink-0" aria-label={c.roleAdmin} />
                                )}
                                <span>·</span>
                                <span>{getRoleLabel(msg.senderRole)}</span>
                                <span>·</span>
                                <span className="tabular-nums">
                                  {formatMessageTime(msg.createdAt)}
                                </span>
                              </div>

                              {msg.stickerEmoji && (
                                <div className="flex items-center gap-2 py-0.5">
                                  <span className="text-3xl leading-none" aria-hidden="true">
                                    {msg.stickerEmoji}
                                  </span>
                                  {stickerMeta && (
                                    <span
                                      className={`text-sm font-extrabold ${
                                        isOwn ? 'text-white' : 'text-slate-900'
                                      }`}
                                    >
                                      {stickerMeta.labels[lang]}
                                    </span>
                                  )}
                                </div>
                              )}

                              {msg.attachments && msg.attachments.length > 0 && (
                                <ChatMessageAttachments
                                  attachments={msg.attachments}
                                  isMine={isOwn}
                                  lang={lang}
                                  onOpenImage={(url, attachment) =>
                                    setLightboxImage({ url, attachment })
                                  }
                                />
                              )}

                              {msg.text && (
                                <p
                                  className={`${
                                    isStudent ? 'text-sm' : 'text-xs sm:text-sm'
                                  } leading-relaxed whitespace-pre-wrap break-words`}
                                >
                                  {msg.text}
                                </p>
                              )}

                              {msg.audioDataUrl && (
                                <div className="pt-1 space-y-1">
                                  <div
                                    className={`text-[10px] font-bold tabular-nums ${
                                      isOwn ? 'text-white/90' : 'text-slate-500'
                                    }`}
                                  >
                                    🎙️ {c.voiceNoteTag}
                                    {msg.durationSec ? ` · ${msg.durationSec}s` : ''}
                                  </div>
                                  <audio
                                    controls
                                    src={msg.audioDataUrl}
                                    className="w-56 sm:w-64 h-8"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* GROUP FOOTER */}
                  {activeGroup.isArchived ? (
                    <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-center gap-2 text-xs text-slate-600 font-semibold">
                      <Archive className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>{c.archivedFooterLocked}</span>
                    </div>
                  ) : !activeGroup.canSend ? (
                    <div className="p-3.5 bg-white border-t border-slate-200 flex items-center justify-center gap-2 text-xs text-slate-600 font-semibold">
                      <Megaphone className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{c.announcementFooterLocked}</span>
                    </div>
                  ) : (
                    renderComposer(c.groupInputPlaceholder)
                  )}
                </>
              )
            ) : !activeRoom ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2.5">
                <div className="w-14 h-14 rounded-3xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h2 className="font-display font-bold text-base text-slate-900">
                  {rooms.length === 0 ? c.noRoomsTitle : c.pageTitle}
                </h2>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                  {rooms.length === 0
                    ? isStudent
                      ? c.noRoomsBodyStudent
                      : isParent
                        ? c.noRoomsBodyParent
                        : c.noRoomsBodyTeacher
                    : c.selectRoomPrompt}
                </p>
              </div>
            ) : (
              <>
                {/* DIRECT THREAD HEADER */}
                <div className="px-4 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isMobile && (
                      <button
                        type="button"
                        onClick={() => setMobilePane('list')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>{c.allRoomsBack}</span>
                      </button>
                    )}

                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 border ${
                        activeRoom.channel === 'teacher_student'
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-indigo-50 border-indigo-200'
                      }`}
                    >
                      {activeRoom.counterpartAvatar}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
                          {activeRoom.counterpartName}
                        </h2>
                        <span
                          className={`text-[11px] font-semibold ${
                            activeRoom.counterpartOnline ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                        >
                          · {activeRoom.counterpartOnline ? c.onlineLabel : c.offlineLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        <span
                          className={`font-bold ${
                            activeRoom.channel === 'teacher_student'
                              ? 'text-emerald-700'
                              : 'text-indigo-700'
                          }`}
                        >
                          {getChannelLabel(activeRoom.channel)}
                        </span>
                        {!isStudent && (
                          <>
                            <span> · </span>
                            <span>
                              {c.childLabel}: {activeRoom.studentName}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {!isStudent && siblingRoom && (
                    <div className="inline-flex bg-slate-100 p-1 rounded-xl shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectRoom(activeRoom.studentId, 'teacher_parent')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          activeRoom.channel === 'teacher_parent'
                            ? 'bg-white text-indigo-700 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{c.channelTeacherParentShort}</span>
                        {activeRoom.channel !== 'teacher_parent' && siblingRoom.unreadCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-md bg-rose-600 text-white text-[10px] tabular-nums">
                            {siblingRoom.unreadCount}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectRoom(activeRoom.studentId, 'teacher_student')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          activeRoom.channel === 'teacher_student'
                            ? 'bg-white text-emerald-700 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>{c.channelTeacherStudentShort}</span>
                        {activeRoom.channel !== 'teacher_student' &&
                          siblingRoom.unreadCount > 0 && (
                            <span className="px-1.5 py-0.2 rounded-md bg-rose-600 text-white text-[10px] tabular-nums">
                              {siblingRoom.unreadCount}
                            </span>
                          )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Parent Child-Safety Read-Only Oversight Notice */}
                {activeRoom.isReadOnlyOversight && (
                  <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="min-w-0 text-xs">
                      <p className="font-bold text-amber-950">{c.oversightBannerTitle}</p>
                      <p className="text-amber-900/90 text-[11px] leading-relaxed">
                        {c.oversightBannerBody}
                      </p>
                    </div>
                  </div>
                )}

                {/* DIRECT MESSAGES FEED */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                  {isLoadingMessages ? (
                    <div className="h-full flex items-center justify-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-1.5">
                      <div className="text-3xl" aria-hidden="true">
                        {activeRoom.channel === 'teacher_student' ? '👋' : '💬'}
                      </div>
                      <p className="text-sm font-bold text-slate-800">{c.noMessagesYet}</p>
                      <p className="text-xs text-slate-500 max-w-xs">
                        {isStudent
                          ? c.noMessagesHintStudent
                          : isParent
                            ? c.noMessagesHintParent
                            : c.noMessagesHintTeacher}
                      </p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isOwn = msg.senderId === currentUser.id;
                      const stickerMeta = msg.stickerId ? STICKER_BY_ID.get(msg.stickerId) : null;
                      const isStudentChannel = activeRoom.channel === 'teacher_student';

                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 border space-y-1.5 shadow-2xs ${
                              isOwn
                                ? isStudentChannel
                                  ? 'bg-emerald-600 text-white border-emerald-600 rounded-br-md'
                                  : 'bg-indigo-600 text-white border-indigo-600 rounded-br-md'
                                : 'bg-white text-slate-800 border-slate-200 rounded-bl-md'
                            }`}
                          >
                            <div
                              className={`flex items-center gap-1.5 text-[10px] font-bold ${
                                isOwn
                                  ? isStudentChannel
                                    ? 'text-emerald-100'
                                    : 'text-indigo-100'
                                  : 'text-slate-500'
                              }`}
                            >
                              <span>{msg.senderName}</span>
                              <span>·</span>
                              <span>{getRoleLabel(msg.senderRole)}</span>
                              <span>·</span>
                              <span className="tabular-nums">
                                {formatMessageTime(msg.createdAt)}
                              </span>
                            </div>

                            {msg.stickerEmoji && (
                              <div className="flex items-center gap-2 py-0.5">
                                <span className="text-3xl leading-none" aria-hidden="true">
                                  {msg.stickerEmoji}
                                </span>
                                {stickerMeta && (
                                  <span
                                    className={`text-sm font-extrabold ${
                                      isOwn ? 'text-white' : 'text-slate-900'
                                    }`}
                                  >
                                    {stickerMeta.labels[lang]}
                                  </span>
                                )}
                              </div>
                            )}

                            {msg.attachments && msg.attachments.length > 0 && (
                              <ChatMessageAttachments
                                attachments={msg.attachments}
                                isMine={isOwn}
                                lang={lang}
                                onOpenImage={(url, attachment) =>
                                  setLightboxImage({ url, attachment })
                                }
                              />
                            )}

                            {msg.text && (
                              <p
                                className={`${
                                  isStudent ? 'text-sm' : 'text-xs sm:text-sm'
                                } leading-relaxed whitespace-pre-wrap break-words`}
                              >
                                {msg.text}
                              </p>
                            )}

                            {msg.audioDataUrl && (
                              <div className="pt-1 space-y-1">
                                <div
                                  className={`text-[10px] font-bold tabular-nums ${
                                    isOwn ? 'text-white/90' : 'text-slate-500'
                                  }`}
                                >
                                  🎙️ {c.voiceNoteTag}
                                  {msg.durationSec ? ` · ${msg.durationSec}s` : ''}
                                </div>
                                <audio
                                  controls
                                  src={msg.audioDataUrl}
                                  className="w-56 sm:w-64 h-8"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* DIRECT FOOTER */}
                {activeRoom.isReadOnlyOversight ? (
                  <div className="p-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <Eye className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{c.oversightBannerTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectRoom(activeRoom.studentId, 'teacher_parent')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{c.switchToPrivateBtn}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  renderComposer(isStudent ? c.inputPlaceholderStudent : c.inputPlaceholder)
                )}
              </>
            )}
          </section>
        )}

        {/* RIGHT PANE: Docked Visual Group Management Side Panel (Desktop xl+) */}
        {isDockedPanelVisible && activeGroup && (
          <div className="hidden xl:block min-h-0 h-full overflow-hidden">
            <GroupManagementDrawer
              variant="docked"
              group={activeGroup}
              currentUserId={currentUser.id}
              lang={lang}
              onClose={() => setShowDockedPanel(false)}
              onGroupUpdated={handleGroupUpdatedLocal}
              onGroupRemovedOrLeft={handleGroupRemovedOrLeft}
            />
          </div>
        )}
      </div>

      {/* Modals & Compact-Screen Slide-Over Group Management Drawer */}
      <CreateGroupModal
        isOpen={showCreateGroupModal}
        lang={lang}
        onClose={() => setShowCreateGroupModal(false)}
        onCreated={handleGroupCreatedOrJoined}
      />

      <JoinGroupModal
        isOpen={showJoinGroupModal}
        lang={lang}
        initialCode={prefillJoinCode}
        onClose={() => {
          setShowJoinGroupModal(false);
          setPrefillJoinCode('');
        }}
        onJoined={handleGroupCreatedOrJoined}
      />

      <GroupManagementDrawer
        variant="drawer"
        group={showManageDrawer ? activeGroup : null}
        currentUserId={currentUser.id}
        lang={lang}
        onClose={() => setShowManageDrawer(false)}
        onGroupUpdated={handleGroupUpdatedLocal}
        onGroupRemovedOrLeft={handleGroupRemovedOrLeft}
      />

      <ChatImageLightbox
        image={lightboxImage}
        lang={lang}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
};
