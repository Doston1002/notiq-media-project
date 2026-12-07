'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  Loader2,
  MessageSquare,
  Mic,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Square,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { ChatChannel, ChatMessageRecord, ChatRoomSummary, User, UserRole } from '../types';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import {
  fetchChatRoomsApi,
  fetchStudentChatApi,
  getInMemoryAccessToken,
  markChatRoomReadApi,
  sendStudentChatMessageApi,
} from '../services/authApi';
import { realtimeClient } from '../services/realtimeClient';

interface ChatWorkspaceViewProps {
  currentUser: User;
  onUnreadChange: (totalUnread: number) => void;
  onBack: () => void;
  isMobile?: boolean;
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
  filterAll: string;
  filterUnread: string;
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
}

const COPY: Record<AppLanguage, ChatCopy> = {
  uz: {
    pageTitle: 'Jonli muloqot',
    pageSubtitleStudent: 'Logoped ustozingizga ovozli xabar, stiker yoki matn yuboring',
    pageSubtitleParent: 'Logoped bilan shaxsiy yozishma va farzandingiz suhbatini xavfsiz kuzatish',
    pageSubtitleTeacher: 'Ota-onalar va o‘quvchilar bilan ajratilgan xavfsiz chat kanallari',
    backBtn: 'Orqaga',
    refreshBtn: 'Yangilash',
    searchPlaceholder: 'Ism bo‘yicha qidirish...',
    filterAll: 'Barchasi',
    filterUnread: 'O‘qilmagan',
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
  },
  ru: {
    pageTitle: 'Живой чат',
    pageSubtitleStudent: 'Отправляйте логопеду голосовые сообщения, стикеры или текст',
    pageSubtitleParent: 'Личная переписка с логопедом и безопасный просмотр чата ребёнка',
    pageSubtitleTeacher: 'Раздельные защищённые каналы общения с родителями и учениками',
    backBtn: 'Назад',
    refreshBtn: 'Обновить',
    searchPlaceholder: 'Поиск по имени...',
    filterAll: 'Все',
    filterUnread: 'Непрочитанные',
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
  },
  en: {
    pageTitle: 'Live Chat',
    pageSubtitleStudent: 'Send voice notes, quick stickers, or messages to your therapist',
    pageSubtitleParent: 'Private therapist chat and safe read-only oversight of your child’s chat',
    pageSubtitleTeacher: 'Separate safe channels for parents and students',
    backBtn: 'Back',
    refreshBtn: 'Refresh',
    searchPlaceholder: 'Search by name...',
    filterAll: 'All',
    filterUnread: 'Unread',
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
  },
  kaa: {
    pageTitle: 'Жанлы сөйлесиў',
    pageSubtitleStudent: 'Логопед устазыңызға даўыслы хабар, стикер ямаса текст жибериң',
    pageSubtitleParent: 'Логопед пенен жеке жазысыў ҳәм перзентиңиз сәўбетин қәўипсиз бақлаў',
    pageSubtitleTeacher: 'Ата-аналар ҳәм оқыўшылар менен ажыратылған қәўипсиз чат каналлары',
    backBtn: 'Артқа',
    refreshBtn: 'Жаңалаў',
    searchPlaceholder: 'Аты бойынша излеў...',
    filterAll: 'Ҳәммеси',
    filterUnread: 'Оқылмаған',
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
}) => {
  const { lang } = useAppLanguage();
  const c = COPY[lang];
  const isStudent = currentUser.role === 'student';
  const isParent = currentUser.role === 'parent';
  const isTeacherLike = currentUser.role === 'teacher' || currentUser.role === 'superadmin';
  const hasToken = Boolean(getInMemoryAccessToken());

  const [rooms, setRooms] = useState<ChatRoomSummary[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'list' | 'thread'>(isStudent ? 'thread' : 'list');
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Room list filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');

  // Composer state
  const [draftText, setDraftText] = useState('');
  const [showStickers, setShowStickers] = useState(isStudent);
  const [isSending, setIsSending] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState<{ dataUrl: string; durationSec: number } | null>(
    null
  );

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

  const activeRoom = useMemo(
    () => rooms.find((r) => roomKey(r.studentId, r.channel) === selectedKey) || null,
    [rooms, selectedKey]
  );

  useEffect(() => {
    activeKeyRef.current = selectedKey;
  }, [selectedKey]);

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

  // Sync unread counter upwards whenever rooms change
  const reportUnread = useCallback(
    (nextRooms: ChatRoomSummary[]) => {
      const total = nextRooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
      onUnreadChange(total);
    },
    [onUnreadChange]
  );

  const loadRooms = useCallback(
    async (preserveSelection = true) => {
      if (!hasToken) {
        setRooms([]);
        onUnreadChange(0);
        return;
      }
      setIsLoadingRooms(true);
      setErrorMsg(null);
      try {
        const res = await fetchChatRoomsApi();
        setRooms(res.rooms);
        onUnreadChange(res.totalUnread);

        if (res.rooms.length > 0) {
          setSelectedKey((prev) => {
            if (
              preserveSelection &&
              prev &&
              res.rooms.some((r) => roomKey(r.studentId, r.channel) === prev)
            ) {
              return prev;
            }
            return roomKey(res.rooms[0].studentId, res.rooms[0].channel);
          });
          if (isStudent) {
            setMobilePane('thread');
          }
        } else {
          setSelectedKey(null);
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : c.loadError);
      } finally {
        setIsLoadingRooms(false);
      }
    },
    [hasToken, isStudent, onUnreadChange, c.loadError]
  );

  useEffect(() => {
    loadRooms(false);
  }, [loadRooms]);

  // Re-sync rooms & active thread on WebSocket reconnect
  useEffect(() => {
    if (!hasToken) return;
    return realtimeClient.onReconnect(() => {
      loadRooms(true);
    });
  }, [hasToken, loadRooms]);

  // Load messages + mark read whenever active room changes
  const activeStudentId = activeRoom?.studentId || null;
  const activeChannel = activeRoom?.channel || null;

  useEffect(() => {
    if (!hasToken || !activeStudentId || !activeChannel) {
      setMessages([]);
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

        // Mark room read on server and zero its unread badge locally
        try {
          await markChatRoomReadApi(activeStudentId, activeChannel);
          if (cancelled) return;
          setRooms((prev) => {
            const next = prev.map((r) =>
              r.studentId === activeStudentId && r.channel === activeChannel
                ? { ...r, unreadCount: 0 }
                : r
            );
            reportUnread(next);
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
  }, [hasToken, activeStudentId, activeChannel, reportUnread, scrollToBottom, stopRecording, c.loadError]);

  // Live WebSocket subscription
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
        const isCurrentlyOpen = activeKeyRef.current === targetKey;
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
          : msg.stickerEmoji
            ? msg.stickerEmoji
            : msg.audioDataUrl
              ? `🎙️ ${msg.durationSec || 1}s`
              : '';

        setRooms((prev) => {
          const exists = prev.some((r) => roomKey(r.studentId, r.channel) === targetKey);
          if (!exists) {
            loadRooms(true);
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
          reportUnread(next);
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
      }
    });
    return unsub;
  }, [hasToken, currentUser.id, loadRooms, reportUnread, scrollToBottom]);

  const handleSelectRoom = (studentId: string, channel: ChatChannel) => {
    setSelectedKey(roomKey(studentId, channel));
    setMobilePane('thread');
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

  const sendMessage = async (opts: { text?: string; stickerId?: string }) => {
    if (!activeRoom || !activeRoom.canSend || !hasToken) return;
    const text = (opts.text || '').trim();
    const stickerId = opts.stickerId;
    const audioDataUrl = !stickerId ? voiceDraft?.dataUrl : undefined;
    const durationSec = !stickerId ? voiceDraft?.durationSec : undefined;

    if (!text && !stickerId && !audioDataUrl) return;

    setIsSending(true);
    setErrorMsg(null);
    try {
      const created = await sendStudentChatMessageApi(activeRoom.studentId, {
        channel: activeRoom.channel,
        text: text || undefined,
        stickerId,
        audioDataUrl,
        durationSec,
      });
      setMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
      if (!stickerId) {
        setDraftText('');
        setVoiceDraft(null);
      }
      scrollToBottom();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : c.sendError);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage({ text: draftText });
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

  const siblingRoom = useMemo(() => {
    if (!activeRoom || isStudent) return null;
    const otherChannel: ChatChannel =
      activeRoom.channel === 'teacher_parent' ? 'teacher_student' : 'teacher_parent';
    return (
      rooms.find((r) => r.studentId === activeRoom.studentId && r.channel === otherChannel) || null
    );
  }, [activeRoom, rooms, isStudent]);

  const getRoleLabel = (role: UserRole): string => {
    if (role === 'teacher') return c.roleTeacher;
    if (role === 'parent') return c.roleParent;
    if (role === 'superadmin') return c.roleAdmin;
    return c.roleStudent;
  };

  const getChannelLabel = (channel: ChatChannel, short = false): string => {
    if (channel === 'teacher_student') {
      return short ? c.channelTeacherStudentShort : c.channelTeacherStudent;
    }
    return short ? c.channelTeacherParentShort : c.channelTeacherParent;
  };

  const showSidebar = !isStudent && (!isMobile || mobilePane === 'list');
  const showThread = isStudent || !isMobile || mobilePane === 'thread';
  const totalUnread = useMemo(
    () => rooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0),
    [rooms]
  );

  const subtitle = isStudent
    ? c.pageSubtitleStudent
    : isParent
      ? c.pageSubtitleParent
      : c.pageSubtitleTeacher;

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

        <button
          type="button"
          onClick={() => loadRooms(true)}
          disabled={isLoadingRooms || !hasToken}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRooms ? 'animate-spin' : ''}`} />
          <span>{c.refreshBtn}</span>
        </button>
      </div>

      {!hasToken && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-medium text-amber-950 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{c.guestNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Chat Container */}
      <div
        className={`bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden grid ${
          isStudent || isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-[340px_1fr]'
        } min-h-[540px] lg:h-[calc(100dvh-13rem)]`}
      >
        {/* LEFT PANE: Room List (Parent, Teacher, SuperAdmin) */}
        {showSidebar && (
          <aside className="border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col min-h-0 bg-slate-50/40">
            <div className="p-3.5 border-b border-slate-200/80 space-y-2.5 bg-white">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={c.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    filterMode === 'all'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {c.filterAll} ({rooms.length})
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
                  {c.filterUnread} ({totalUnread})
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {isLoadingRooms && rooms.length === 0 ? (
                <div className="p-8 text-center text-slate-400 flex flex-col items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              ) : filteredRooms.length === 0 ? (
                <div className="p-6 text-center space-y-1.5">
                  <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">{c.noRoomsTitle}</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {isParent ? c.noRoomsBodyParent : c.noRoomsBodyTeacher}
                  </p>
                </div>
              ) : (
                filteredRooms.map((room) => {
                  const key = roomKey(room.studentId, room.channel);
                  const isActive = key === selectedKey;
                  const isStudentChannel = room.channel === 'teacher_student';

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectRoom(room.studentId, room.channel)}
                      className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer flex items-start gap-3 ${
                        isActive
                          ? isStudentChannel
                            ? 'bg-emerald-50/90 border-l-4 border-l-emerald-600'
                            : 'bg-indigo-50/90 border-l-4 border-l-indigo-600'
                          : 'hover:bg-white border-l-4 border-l-transparent'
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
                          {!isParent && !isStudentChannel && (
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
              )}
            </div>
          </aside>
        )}

        {/* RIGHT PANE: Active Conversation Thread */}
        {showThread && (
          <section className="flex flex-col min-h-0 bg-[#FFFDF9]">
            {!activeRoom ? (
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
                {/* Thread Header */}
                <div className="px-4 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {!isStudent && isMobile && (
                      <button
                        type="button"
                        onClick={() => setMobilePane('list')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0"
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

                  {/* Quick Channel Switcher for the SAME Student (Parent / Teacher / SuperAdmin) */}
                  {!isStudent && siblingRoom && (
                    <div className="inline-flex bg-slate-100 p-1 rounded-xl shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectRoom(activeRoom.studentId, 'teacher_parent')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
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
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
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

                {/* Messages Feed */}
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
                                  className={`text-[10px] font-bold ${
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

                {/* Footer: Either Parent Read-Only Switch CTA OR Interactive Composer */}
                {activeRoom.isReadOnlyOversight ? (
                  <div className="p-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <Eye className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{c.oversightBannerTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectRoom(activeRoom.studentId, 'teacher_parent')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>{c.switchToPrivateBtn}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="bg-white border-t border-slate-200 p-3 sm:p-3.5 space-y-2.5">
                    {/* Quick Sticker Tray (Always open by default for Kids, toggleable for Teacher/Parent) */}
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
                              onClick={() => sendMessage({ stickerId: st.id })}
                              className={`inline-flex items-center gap-1.5 rounded-xl border font-bold transition-colors cursor-pointer disabled:opacity-50 ${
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

                    {/* Voice Draft Preview */}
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

                    {/* Message Form */}
                    <form onSubmit={handleSubmitForm} className="flex items-center gap-2">
                      {/* Big Kid-Friendly Voice Record Button */}
                      <button
                        type="button"
                        onClick={startRecording}
                        title={isRecording ? c.stopRecordingTitle : c.recordVoiceTitle}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold transition-colors cursor-pointer shrink-0 ${
                          isStudent ? 'min-w-[44px] h-11 px-3 text-xs' : 'w-10 h-10'
                        } ${
                          isRecording
                            ? 'bg-rose-600 hover:bg-rose-700 text-white'
                            : activeRoom.channel === 'teacher_student'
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

                      {/* Sticker Toggle for Teacher/Parent */}
                      {!isStudent && (
                        <button
                          type="button"
                          onClick={() => setShowStickers((prev) => !prev)}
                          title={c.stickersToggle}
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors cursor-pointer shrink-0 ${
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
                        placeholder={
                          isRecording
                            ? `${c.recordingLabel}... ${recordSec}s`
                            : isStudent
                              ? c.inputPlaceholderStudent
                              : c.inputPlaceholder
                        }
                        className={`flex-1 px-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${
                          activeRoom.channel === 'teacher_student'
                            ? 'focus:ring-emerald-400'
                            : 'focus:ring-indigo-400'
                        } ${isStudent ? 'h-11 text-sm' : 'h-10 text-xs sm:text-sm'}`}
                      />

                      <button
                        type="submit"
                        disabled={isSending || (!draftText.trim() && !voiceDraft)}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-white font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50 ${
                          isStudent ? 'h-11 text-xs sm:text-sm' : 'h-10 text-xs'
                        } ${
                          activeRoom.channel === 'teacher_student'
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : 'bg-indigo-600 hover:bg-indigo-700'
                        }`}
                      >
                        {isSending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">{c.sendBtn}</span>
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
