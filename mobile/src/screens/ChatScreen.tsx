import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Eye,
  Lock,
  MessageSquare,
  Mic,
  Paperclip,
  Pause,
  Play,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Trash2,
  Users,
} from 'lucide-react-native';
import {
  AppLanguage,
  AuthUser,
  ChatAttachmentRecord,
  ChatChannel,
  ChatMessageRecord,
  ChatRoomSummary,
} from '../types';
import { mobileApi } from '../services/apiClient';
import { mobileRealtime } from '../services/realtimeClient';
import { mobileAudioService } from '../services/audioService';
import { loadCachedChatRooms, saveCachedChatRooms } from '../services/storageService';
import { useMobileLang } from '../i18n';
import { ChatMessagesSkeleton, ChatRoomsSkeleton } from '../components/ShimmerSkeleton';
import { VoiceRecordingHud } from '../components/VoiceRecordingHud';
import {
  formatMobileAttachmentPreview,
  getMobileAttachmentCopy,
  MOBILE_MAX_ATTACHMENTS_PER_MESSAGE,
  MobileAttachmentPickerModal,
  MobileImageLightboxModal,
  MobileMessageAttachments,
  MobilePendingAttachmentBar,
  type MobilePendingAttachment,
  type MobilePickedAttachment,
} from '../components/ChatAttachmentViews';

interface ChatScreenProps {
  user: AuthUser | null;
  onOpenAuth?: () => void;
  onUnreadChange?: (count: number) => void;
}

interface StickerItem {
  id: string;
  emoji: string;
  labels: Record<AppLanguage, string>;
}

interface VoiceDraft {
  uri: string;
  durationSec: number;
}

const MAX_RECORD_SECONDS = 60;
const MAX_RECORD_MS = MAX_RECORD_SECONDS * 1000;
const WARNING_THRESHOLD_SECONDS = 10;
const WAVE_HISTORY_LENGTH = 24;

const KID_STICKERS: StickerItem[] = [
  { id: 'hello', emoji: '👋', labels: { uz: 'Salom!', ru: 'Привет!', en: 'Hello!', kaa: 'Сәлем!' } },
  { id: 'done', emoji: '✅', labels: { uz: 'Bajardim!', ru: 'Сделал(а)!', en: 'Done!', kaa: 'Орынладым!' } },
  { id: 'help', emoji: '🙋', labels: { uz: 'Yordam kerak', ru: 'Нужна помощь', en: 'Need help', kaa: 'Жәрдем керек' } },
  { id: 'happy', emoji: '😊', labels: { uz: 'Menga yoqdi!', ru: 'Мне нравится!', en: 'I like it!', kaa: 'Маған унады!' } },
  { id: 'love_practice', emoji: '🌟', labels: { uz: 'Mashq qildim!', ru: 'Я позанимался!', en: 'Practiced!', kaa: 'Шынығыў қылдым!' } },
  { id: 'thanks', emoji: '🙏', labels: { uz: 'Rahmat ustoz!', ru: 'Спасибо!', en: 'Thank you!', kaa: 'Рахмет устаз!' } },
];

const TEACHER_STICKERS: StickerItem[] = [
  { id: 'bravo', emoji: '👏', labels: { uz: 'Barakalla!', ru: 'Молодец!', en: 'Bravo!', kaa: 'Бәрекелла!' } },
  { id: 'great_voice', emoji: '🎤', labels: { uz: 'Juda tiniq ovoz!', ru: 'Чистый голос!', en: 'Clear voice!', kaa: 'Жүдә анық даўыс!' } },
  { id: 'keep_going', emoji: '💪', labels: { uz: 'Davom et!', ru: 'Продолжай!', en: 'Keep going!', kaa: 'Даўам ет!' } },
  { id: 'star_gift', emoji: '⭐', labels: { uz: 'Yulduzcha senga!', ru: 'Звёздочка тебе!', en: 'A star for you!', kaa: 'Жулдызша саған!' } },
];

const CHAT_TEXT: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    signInPrompt: string;
    all: string;
    unread: string;
    searchPlaceholder: string;
    parentChannel: string;
    studentChannel: string;
    oversightBadge: string;
    oversightBanner: string;
    switchToPrivate: string;
    noRooms: string;
    noMessages: string;
    typeMessage: string;
    recording: string;
    paused: string;
    pauseRecording: string;
    resumeRecording: string;
    pauseUnsupported: string;
    stopRecording: string;
    cancel: string;
    remainingWarning: (sec: number) => string;
    voiceDraftReady: string;
    previewPlay: string;
    previewPause: string;
    voiceMessage: string;
    micDenied: string;
    voicePrepareError: string;
    online: string;
    offline: string;
    cachedNote: string;
  }
> = {
  uz: {
    title: 'Muloqot markazi',
    subtitle: 'Ustoz–Ota-ona va Ustoz–Farzand jonli chatlari',
    signInPrompt: 'Ustoz va ota-ona bilan chat uchun hisobingizga kiring.',
    all: 'Barchasi',
    unread: 'O‘qilmagan',
    searchPlaceholder: 'Ism bo‘yicha qidirish...',
    parentChannel: 'Ota-ona chati',
    studentChannel: 'Farzand chati',
    oversightBadge: 'Nazorat · Faqat o‘qish',
    oversightBanner:
      'Bolalar xavfsizligi nazorati: siz farzandingiz va logoped suhbatini faqat o‘qish rejimida ko‘rmoqdasiz.',
    switchToPrivate: 'Ustozga shaxsiy xabar yozish',
    noRooms: 'Hozircha faol chat xonalari yo‘q',
    noMessages: 'Suhbatni boshlang — xabar, ovoz yoki stiker yuboring',
    typeMessage: 'Xabar yozing...',
    recording: 'Yozilmoqda',
    paused: 'Pauzada',
    pauseRecording: 'Pauza',
    resumeRecording: 'Davom etish',
    pauseUnsupported: 'Bu qurilmada pauza qo‘llab-quvvatlanmaydi',
    stopRecording: 'To‘xtatish',
    cancel: 'Bekor qilish',
    remainingWarning: (sec) => `${sec} soniya qoldi`,
    voiceDraftReady: 'Ovozli xabar tayyor — eshitib ko‘ring',
    previewPlay: 'Eshitish',
    previewPause: 'To‘xtatish',
    voiceMessage: 'Ovozli xabar',
    micDenied: 'Mikrofon ruxsati berilmadi. Sozlamalardan ruxsat bering.',
    voicePrepareError: 'Ovozli xabarni tayyorlab bo‘lmadi',
    online: 'Onlayn',
    offline: 'Oflayn',
    cachedNote: 'Oflayn keshdan ko‘rsatilmoqda',
  },
  ru: {
    title: 'Центр общения',
    subtitle: 'Чаты Логопед–Родитель и Логопед–Ребёнок',
    signInPrompt: 'Войдите в аккаунт для общения с логопедом и родителями.',
    all: 'Все',
    unread: 'Непрочитанные',
    searchPlaceholder: 'Поиск по имени...',
    parentChannel: 'Чат родителя',
    studentChannel: 'Чат ребёнка',
    oversightBadge: 'Контроль · Только чтение',
    oversightBanner:
      'Режим родительского контроля: вы просматриваете чат ребёнка с логопедом только для чтения.',
    switchToPrivate: 'Написать логопеду лично',
    noRooms: 'Активных чатов пока нет',
    noMessages: 'Начните общение — отправьте текст, голос или стикер',
    typeMessage: 'Напишите сообщение...',
    recording: 'Идёт запись',
    paused: 'На паузе',
    pauseRecording: 'Пауза',
    resumeRecording: 'Продолжить',
    pauseUnsupported: 'Пауза не поддерживается на этом устройстве',
    stopRecording: 'Стоп',
    cancel: 'Отмена',
    remainingWarning: (sec) => `Осталось ${sec} сек`,
    voiceDraftReady: 'Запись готова — прослушайте перед отправкой',
    previewPlay: 'Слушать',
    previewPause: 'Пауза',
    voiceMessage: 'Голосовое сообщение',
    micDenied: 'Нет доступа к микрофону. Разрешите доступ в настройках.',
    voicePrepareError: 'Не удалось подготовить голосовое сообщение',
    online: 'Онлайн',
    offline: 'Офлайн',
    cachedNote: 'Показано из офлайн-кеша',
  },
  en: {
    title: 'Messages',
    subtitle: 'Therapist–Parent & Therapist–Child live channels',
    signInPrompt: 'Sign in to chat with your speech therapist and family.',
    all: 'All',
    unread: 'Unread',
    searchPlaceholder: 'Search by name...',
    parentChannel: 'Parent chat',
    studentChannel: 'Child chat',
    oversightBadge: 'Oversight · Read-only',
    oversightBanner:
      'Child safety oversight: you are viewing the therapist and child conversation in read-only mode.',
    switchToPrivate: 'Message therapist privately',
    noRooms: 'No active chat rooms yet',
    noMessages: 'Start the conversation with text, voice, or a sticker',
    typeMessage: 'Type a message...',
    recording: 'Recording',
    paused: 'Paused',
    pauseRecording: 'Pause',
    resumeRecording: 'Resume',
    pauseUnsupported: 'Pause is not supported on this device',
    stopRecording: 'Stop',
    cancel: 'Cancel',
    remainingWarning: (sec) => `${sec}s remaining`,
    voiceDraftReady: 'Voice recording ready — preview before sending',
    previewPlay: 'Preview',
    previewPause: 'Pause',
    voiceMessage: 'Voice message',
    micDenied: 'Microphone permission was denied. Enable it in Settings.',
    voicePrepareError: 'Could not prepare voice message',
    online: 'Online',
    offline: 'Offline',
    cachedNote: 'Showing offline cache',
  },
  kaa: {
    title: 'Қатнас орайы',
    subtitle: 'Устаз–Ата-ана ҳәм Устаз–Перзент жанлы чатлары',
    signInPrompt: 'Устаз ҳәм ата-ана менен чат ушын есабыңызға кириң.',
    all: 'Барлығы',
    unread: 'Оқылмаған',
    searchPlaceholder: 'Аты бойынша излеў...',
    parentChannel: 'Ата-ана чаты',
    studentChannel: 'Перзент чаты',
    oversightBadge: 'Қадағалаў · Тек оқыў',
    oversightBanner:
      'Балалар қәўипсизлиги қадағалаўы: сиз перзентиңиз ҳәм логопед сәўбетин тек оқыў режиминде көрмектесиз.',
    switchToPrivate: 'Устазға жеке хабар жазыў',
    noRooms: 'Ҳәзирше белсенди чат ханалары жоқ',
    noMessages: 'Сәўбетти баслаң — хабар, даўыс ямаса стикер жибериң',
    typeMessage: 'Хабар жазың...',
    recording: 'Жазылмақта',
    paused: 'Паузада',
    pauseRecording: 'Пауза',
    resumeRecording: 'Даўам етиў',
    pauseUnsupported: 'Бул қурылмада пауза қоллап-қуўатланбайды',
    stopRecording: 'Тоқтатыў',
    cancel: 'Бийкар қылыў',
    remainingWarning: (sec) => `${sec} секунд қалды`,
    voiceDraftReady: 'Даўыслы хабар таяр — еситип көриң',
    previewPlay: 'Тыңлаў',
    previewPause: 'Тоқтатыў',
    voiceMessage: 'Даўыслы хабар',
    micDenied: 'Микрофон руқсаты берилмеди.',
    voicePrepareError: 'Даўыслы хабарды таярлап болмады',
    online: 'Онлайн',
    offline: 'Офлайн',
    cachedNote: 'Офлайн кештен көрсетилмекте',
  },
};

function formatTime(iso: string | null | undefined): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return '';
  }
}

function formatDurationMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  user,
  onOpenAuth,
  onUnreadChange,
}) => {
  const { lang, dict } = useMobileLang();
  const copy = CHAT_TEXT[lang];

  const [rooms, setRooms] = useState<ChatRoomSummary[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [fromCache, setFromCache] = useState(false);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');

  const [activeRoom, setActiveRoom] = useState<ChatRoomSummary | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [textInput, setTextInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showStickers, setShowStickers] = useState(false);
  const [showAttachmentPicker, setShowAttachmentPicker] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<MobilePendingAttachment[]>([]);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    attachment: ChatAttachmentRecord;
  } | null>(null);

  // expo-av voice composer: Idle -> Recording / Paused (Live Stopwatch HUD) -> Draft Preview -> Send
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordPaused, setIsRecordPaused] = useState(false);
  const [recordElapsedMs, setRecordElapsedMs] = useState(0);
  const [meteringLevels, setMeteringLevels] = useState<number[]>([]);
  const [voiceDraft, setVoiceDraft] = useState<VoiceDraft | null>(null);
  const [isPlayingDraft, setIsPlayingDraft] = useState(false);
  const [draftPositionSec, setDraftPositionSec] = useState(0);

  // Playback state for sent voice messages in chat list
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [playingProgressRatio, setPlayingProgressRatio] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const listRef = useRef<FlatList<ChatMessageRecord>>(null);
  const recTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isRecordingRef = useRef(false);
  const isRecordPausedRef = useRef(false);
  const recordElapsedMsRef = useRef(0);
  const lastStatusTickRef = useRef(0);
  const stopRecordingToDraftRef = useRef<() => Promise<void>>(async () => {});
  const activeRoomRef = useRef<ChatRoomSummary | null>(null);
  activeRoomRef.current = activeRoom;

  const isStudent = user?.role === 'student';

  const clearRecTimer = useCallback(() => {
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
  }, []);

  const stopAllPlayback = useCallback(async () => {
    await mobileAudioService.stopAudio();
    setPlayingMsgId(null);
    setPlayingProgressRatio(0);
    setIsPlayingDraft(false);
    setDraftPositionSec(0);
  }, []);

  const syncUnreadTotal = useCallback(
    (nextRooms: ChatRoomSummary[]) => {
      const total = nextRooms.reduce((sum, r) => sum + (r.unreadCount || 0), 0);
      onUnreadChange?.(total);
    },
    [onUnreadChange]
  );

  const loadRooms = useCallback(async () => {
    if (!user) return;
    setLoadingRooms(true);
    setError(null);
    try {
      const res = await mobileApi.fetchChatRooms();
      setRooms(res.rooms);
      setFromCache(false);
      syncUnreadTotal(res.rooms);
      saveCachedChatRooms(user.id, res.rooms);

      // Keep open activeRoom metadata (including counterpartOnline) fresh
      if (activeRoomRef.current) {
        const refreshed = res.rooms.find(
          (r) =>
            r.studentId === activeRoomRef.current?.studentId &&
            r.channel === activeRoomRef.current?.channel
        );
        if (refreshed) {
          setActiveRoom(refreshed);
        }
      } else if (user.role === 'student' && res.rooms.length > 0) {
        setActiveRoom(res.rooms[0]);
      }
    } catch (err: any) {
      const cached = await loadCachedChatRooms(user.id);
      if (cached.length > 0) {
        setRooms(cached);
        setFromCache(true);
        if (user.role === 'student' && !activeRoomRef.current) {
          setActiveRoom(cached[0]);
        }
      } else {
        setError(err?.message || 'Chat xonalarini yuklab bo‘lmadi');
      }
    } finally {
      setLoadingRooms(false);
    }
  }, [user, syncUnreadTotal]);

  const loadMessages = useCallback(
    async (room: ChatRoomSummary) => {
      setLoadingMessages(true);
      setError(null);
      try {
        const list = await mobileApi.fetchStudentChat(room.studentId, room.channel);
        setMessages(list);
        await mobileApi.markChatRoomRead(room.studentId, room.channel).catch(() => {});
        setRooms((prev) => {
          const next = prev.map((r) =>
            r.studentId === room.studentId && r.channel === room.channel
              ? { ...r, unreadCount: 0 }
              : r
          );
          syncUnreadTotal(next);
          return next;
        });
      } catch (err: any) {
        setError(err?.message || 'Xabarlarni yuklab bo‘lmadi');
      } finally {
        setLoadingMessages(false);
      }
    },
    [syncUnreadTotal]
  );

  useEffect(() => {
    if (!user) return;
    loadRooms();
  }, [user, loadRooms]);

  // Reset voice draft / active recording / playback when switching chat rooms
  useEffect(() => {
    clearRecTimer();
    if (isRecordingRef.current) {
      isRecordingRef.current = false;
      isRecordPausedRef.current = false;
      recordElapsedMsRef.current = 0;
      setIsRecording(false);
      setIsRecordPaused(false);
      setRecordElapsedMs(0);
      setMeteringLevels([]);
      mobileAudioService.cancelRecording().catch(() => {});
    }
    setVoiceDraft(null);
    setPendingAttachments([]);
    stopAllPlayback().catch(() => {});

    if (activeRoom) {
      loadMessages(activeRoom);
    }
  }, [activeRoom?.studentId, activeRoom?.channel, loadMessages, clearRecTimer, stopAllPlayback]);

  // Real-time WebSocket subscription
  useEffect(() => {
    if (!user) return;
    const unsub = mobileRealtime.subscribe((evt) => {
      if (evt.type === 'student:chat_message') {
        const current = activeRoomRef.current;
        const isOpenThread =
          current &&
          current.studentId === evt.studentId &&
          current.channel === evt.channel;

        if (isOpenThread) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === evt.message.id)) return prev;
            return [...prev, evt.message];
          });
          if (evt.message.senderId !== user.id) {
            mobileApi.markChatRoomRead(evt.studentId, evt.channel).catch(() => {});
          }
        }

        setRooms((prev) => {
          const exists = prev.some(
            (r) => r.studentId === evt.studentId && r.channel === evt.channel
          );
          if (!exists) return prev;
          const next = prev.map((r) => {
            if (r.studentId !== evt.studentId || r.channel !== evt.channel) return r;
            const shouldIncrement = !isOpenThread && evt.message.senderId !== user.id;
            return {
              ...r,
              lastMessageText:
                evt.message.text ||
                (evt.message.attachments && evt.message.attachments.length > 0
                  ? formatMobileAttachmentPreview(evt.message.attachments, lang)
                  : evt.message.stickerEmoji
                    ? `${evt.message.stickerEmoji}`
                    : `🎙️ ${evt.message.durationSec || 1}s`),
              lastMessageAt: evt.message.createdAt,
              lastMessageSenderName: evt.message.senderName,
              unreadCount: shouldIncrement ? (r.unreadCount || 0) + 1 : r.unreadCount,
            };
          });
          syncUnreadTotal(next);
          return next;
        });
      } else if (evt.type === 'student:presence') {
        setRooms((prev) =>
          prev.map((r) =>
            r.studentId === evt.studentId && r.channel === 'teacher_student'
              ? { ...r, counterpartOnline: evt.online }
              : r
          )
        );
        setActiveRoom((prev) =>
          prev && prev.studentId === evt.studentId && prev.channel === 'teacher_student'
            ? { ...prev, counterpartOnline: evt.online }
            : prev
        );
      }
    });

    const unsubReconn = mobileRealtime.onReconnect(() => {
      loadRooms();
      if (activeRoomRef.current) {
        loadMessages(activeRoomRef.current);
      }
    });

    return () => {
      unsub();
      unsubReconn();
    };
  }, [user, syncUnreadTotal, loadRooms, loadMessages]);

  // Release audio resources on screen unmount
  useEffect(() => {
    return () => {
      clearRecTimer();
      if (isRecordingRef.current) {
        isRecordingRef.current = false;
        mobileAudioService.cancelRecording().catch(() => {});
      }
      mobileAudioService.stopAudio().catch(() => {});
    };
  }, [clearRecTimer]);

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((r) => {
      if (filterMode === 'unread' && r.unreadCount <= 0) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.counterpartName.toLowerCase().includes(q) ||
        r.lastMessageText.toLowerCase().includes(q)
      );
    });
  }, [rooms, search, filterMode]);

  const isUploadingAttachments = pendingAttachments.some((p) => p.status === 'uploading');
  const readyAttachmentIds = pendingAttachments
    .filter((p) => p.status === 'ready' && p.uploaded?.id)
    .map((p) => p.uploaded!.id);

  const handlePickedAttachments = async (files: MobilePickedAttachment[]) => {
    if (!activeRoom || !activeRoom.canSend || files.length === 0) return;
    const attCopy = getMobileAttachmentCopy(lang);
    const currentCount = pendingAttachments.filter((p) => p.status !== 'error').length;
    const remaining = MOBILE_MAX_ATTACHMENTS_PER_MESSAGE - currentCount;
    if (remaining <= 0) {
      setError(attCopy.maxFilesErr);
      return;
    }

    const batch = files.slice(0, remaining);
    if (files.length > remaining) {
      setError(attCopy.maxFilesErr);
    } else {
      setError(null);
    }

    for (const file of batch) {
      const localId = `m-att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setPendingAttachments((prev) => [
        ...prev,
        {
          localId,
          fileName: file.name,
          sizeBytes: file.sizeBytes,
          mimeType: file.mimeType,
          kind: file.kind,
          previewUri: file.kind === 'image' ? file.uri : undefined,
          status: 'uploading',
        },
      ]);

      mobileApi
        .uploadChatAttachment(file, {
          scope: 'direct',
          studentId: activeRoom.studentId,
          channel: activeRoom.channel,
        })
        .then((uploaded) => {
          setPendingAttachments((prev) =>
            prev.map((item) =>
              item.localId === localId
                ? { ...item, status: 'ready', sizeBytes: uploaded.sizeBytes, uploaded }
                : item
            )
          );
        })
        .catch((err: any) => {
          const msg = err?.message || attCopy.openFailed;
          setError(msg);
          setPendingAttachments((prev) =>
            prev.map((item) =>
              item.localId === localId ? { ...item, status: 'error', error: msg } : item
            )
          );
        });
    }
  };

  const sendPayload = async (payload: {
    text?: string;
    stickerId?: string;
    audioDataUrl?: string;
    durationSec?: number;
    attachmentIds?: string[];
  }): Promise<boolean> => {
    if (!activeRoom || !activeRoom.canSend || sending) return false;
    if (!payload.stickerId && isUploadingAttachments) return false;
    setSending(true);
    setError(null);
    try {
      const saved = await mobileApi.sendStudentChatMessage(activeRoom.studentId, {
        channel: activeRoom.channel,
        ...payload,
      });
      setMessages((prev) => (prev.some((m) => m.id === saved.id) ? prev : [...prev, saved]));
      setRooms((prev) =>
        prev.map((r) =>
          r.studentId === activeRoom.studentId && r.channel === activeRoom.channel
            ? {
                ...r,
                lastMessageText:
                  saved.text ||
                  (saved.attachments && saved.attachments.length > 0
                    ? formatMobileAttachmentPreview(saved.attachments, lang)
                    : saved.stickerEmoji
                      ? `${saved.stickerEmoji}`
                      : `🎙️ ${saved.durationSec || 1}s`),
                lastMessageAt: saved.createdAt,
                lastMessageSenderName: saved.senderName,
              }
            : r
        )
      );
      if (!payload.stickerId) {
        setTextInput('');
        setPendingAttachments([]);
      }
      setShowStickers(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Xabar yuborilmadi');
      return false;
    } finally {
      setSending(false);
    }
  };

  // 1. Stop active recording & move into Draft Preview state (does NOT auto-send)
  const stopRecordingToDraft = useCallback(async () => {
    if (!isRecordingRef.current) return;
    isRecordingRef.current = false;
    isRecordPausedRef.current = false;
    clearRecTimer();

    const elapsedSec = Math.max(1, Math.round(recordElapsedMsRef.current / 1000));
    recordElapsedMsRef.current = 0;
    setIsRecording(false);
    setIsRecordPaused(false);
    setRecordElapsedMs(0);
    setMeteringLevels([]);

    const result = await mobileAudioService.stopRecordingWithMeta();
    if (!result) {
      setError(copy.voicePrepareError);
      return;
    }

    setVoiceDraft({
      uri: result.uri,
      durationSec: Math.max(1, Math.min(MAX_RECORD_SECONDS, result.durationSec || elapsedSec)),
    });
    setDraftPositionSec(0);
    setIsPlayingDraft(false);
  }, [clearRecTimer, copy.voicePrepareError]);

  stopRecordingToDraftRef.current = stopRecordingToDraft;

  // 2. Start recording with expo-av + real-time duration & metering updates
  const handleStartVoiceRecord = async () => {
    if (!activeRoom || !activeRoom.canSend || sending || isRecordingRef.current) return;
    setError(null);
    setVoiceDraft(null);
    await stopAllPlayback();

    recordElapsedMsRef.current = 0;
    isRecordPausedRef.current = false;
    lastStatusTickRef.current = Date.now();
    setRecordElapsedMs(0);
    setIsRecordPaused(false);
    setMeteringLevels([]);

    const started = await mobileAudioService.startRecording({
      updateIntervalMs: 120,
      onStatus: (status) => {
        if (!isRecordingRef.current) return;
        lastStatusTickRef.current = Date.now();

        if (status.isPaused) {
          isRecordPausedRef.current = true;
          setIsRecordPaused(true);
          return;
        }

        const nextMs = Math.max(
          recordElapsedMsRef.current,
          Math.min(MAX_RECORD_MS, status.durationMs)
        );
        recordElapsedMsRef.current = nextMs;
        setRecordElapsedMs(nextMs);

        const barLevel =
          typeof status.meteringDb === 'number'
            ? status.level
            : 0.18 + Math.abs(Math.sin(nextMs / 240)) * 0.42;

        setMeteringLevels((prev) => {
          const next = [...prev, barLevel];
          return next.length > WAVE_HISTORY_LENGTH
            ? next.slice(next.length - WAVE_HISTORY_LENGTH)
            : next;
        });

        if (nextMs >= MAX_RECORD_MS) {
          stopRecordingToDraftRef.current();
        }
      },
    });

    if (!started) {
      setError(copy.micDenied);
      return;
    }

    isRecordingRef.current = true;
    setIsRecording(true);

    // Lightweight fallback ticker if a simulator/platform emits infrequent status events
    clearRecTimer();
    recTimerRef.current = setInterval(() => {
      if (!isRecordingRef.current || isRecordPausedRef.current) return;
      const now = Date.now();
      if (now - lastStatusTickRef.current < 450) return;

      const nextMs = Math.min(MAX_RECORD_MS, recordElapsedMsRef.current + 200);
      recordElapsedMsRef.current = nextMs;
      setRecordElapsedMs(nextMs);
      setMeteringLevels((prev) => {
        const synthetic = 0.2 + Math.abs(Math.sin(nextMs / 260)) * 0.45;
        const next = [...prev, synthetic];
        return next.length > WAVE_HISTORY_LENGTH
          ? next.slice(next.length - WAVE_HISTORY_LENGTH)
          : next;
      });

      if (nextMs >= MAX_RECORD_MS) {
        stopRecordingToDraftRef.current();
      }
    }, 200);
  };

  // 2b. Pause / Resume active recording without losing audio
  const handleTogglePauseRecording = async () => {
    if (!isRecordingRef.current) return;
    if (isRecordPausedRef.current) {
      const resumed = await mobileAudioService.resumeRecording();
      if (resumed) {
        isRecordPausedRef.current = false;
        lastStatusTickRef.current = Date.now();
        setIsRecordPaused(false);
        setError(null);
      } else {
        setError(copy.pauseUnsupported);
      }
    } else {
      const paused = await mobileAudioService.pauseRecording();
      if (paused) {
        isRecordPausedRef.current = true;
        setIsRecordPaused(true);
        setError(null);
      } else {
        setError(copy.pauseUnsupported);
      }
    }
  };

  // 3. Cancel active recording without saving draft
  const handleCancelRecording = async () => {
    isRecordingRef.current = false;
    isRecordPausedRef.current = false;
    recordElapsedMsRef.current = 0;
    clearRecTimer();
    setIsRecording(false);
    setIsRecordPaused(false);
    setRecordElapsedMs(0);
    setMeteringLevels([]);
    setError(null);
    await mobileAudioService.cancelRecording();
  };

  // 4. Play / Pause recorded voice draft before sending
  const handleToggleDraftPreview = async () => {
    if (!voiceDraft) return;
    if (isPlayingDraft) {
      await stopAllPlayback();
      return;
    }
    await stopAllPlayback();
    setIsPlayingDraft(true);
    setDraftPositionSec(0);
    await mobileAudioService.playAudio(
      voiceDraft.uri,
      () => {
        setIsPlayingDraft(false);
        setDraftPositionSec(0);
      },
      (progress) => {
        setDraftPositionSec(Math.floor(progress.positionMs / 1000));
      }
    );
  };

  // 5. Discard recorded draft and return to idle composer
  const handleDiscardDraft = async () => {
    await stopAllPlayback();
    setVoiceDraft(null);
    setError(null);
  };

  // 6. Encode draft to base64 data URL & send to backend chat API
  const handleSendVoiceDraft = async () => {
    if (!voiceDraft || sending) return;
    await stopAllPlayback();

    setSending(true);
    setError(null);
    try {
      const encoded = await mobileAudioService.readRecordingAsBase64(voiceDraft.uri);
      if (!encoded) {
        setError(copy.voicePrepareError);
        setSending(false);
        return;
      }

      const saved = await mobileApi.sendStudentChatMessage(activeRoom!.studentId, {
        channel: activeRoom!.channel,
        audioDataUrl: encoded.dataUrl,
        durationSec: voiceDraft.durationSec,
        text: textInput.trim() || undefined,
      });

      setMessages((prev) => (prev.some((m) => m.id === saved.id) ? prev : [...prev, saved]));
      setRooms((prev) =>
        prev.map((r) =>
          r.studentId === activeRoom!.studentId && r.channel === activeRoom!.channel
            ? {
                ...r,
                lastMessageText: saved.text || `🎙️ ${saved.durationSec || voiceDraft.durationSec}s`,
                lastMessageAt: saved.createdAt,
                lastMessageSenderName: saved.senderName,
              }
            : r
        )
      );
      setVoiceDraft(null);
      setTextInput('');
      setShowStickers(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    } catch (err: any) {
      setError(err?.message || 'Ovozli xabar yuborilmadi');
    } finally {
      setSending(false);
    }
  };

  // Play / Pause an existing voice message bubble in chat
  const handlePlayAudio = async (msg: ChatMessageRecord) => {
    if (!msg.audioDataUrl) return;
    if (playingMsgId === msg.id) {
      await stopAllPlayback();
      return;
    }
    await stopAllPlayback();
    setPlayingMsgId(msg.id);
    setPlayingProgressRatio(0);
    await mobileAudioService.playAudio(
      msg.audioDataUrl,
      () => {
        setPlayingMsgId(null);
        setPlayingProgressRatio(0);
      },
      (progress) => {
        if (progress.durationMs > 0) {
          setPlayingProgressRatio(
            Math.max(0, Math.min(1, progress.positionMs / progress.durationMs))
          );
        }
      }
    );
  };

  const switchChannelForStudent = (studentId: string, targetChannel: ChatChannel) => {
    const match = rooms.find(
      (r) => r.studentId === studentId && r.channel === targetChannel
    );
    if (match) {
      setActiveRoom(match);
    }
  };

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center p-6" style={{ backgroundColor: '#FFFDF7' }}>
        <View className="bg-white border border-amber-200 rounded-3xl p-6 items-center w-full max-w-sm">
          <View className="w-14 h-14 rounded-2xl bg-emerald-50 items-center justify-center mb-3">
            <MessageSquare size={28} color="#059669" />
          </View>
          <Text className="text-base font-extrabold text-slate-900 text-center">
            {copy.title}
          </Text>
          <Text className="text-xs text-slate-500 text-center mt-1.5 mb-4">
            {copy.signInPrompt}
          </Text>
          {onOpenAuth ? (
            <Pressable
              onPress={onOpenAuth}
              className="h-11 px-6 rounded-2xl bg-indigo-600 items-center justify-center"
            >
              <Text className="text-xs font-extrabold text-white">{dict.login}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  const stickers = isStudent ? KID_STICKERS : TEACHER_STICKERS;

  // ===== ACTIVE THREAD VIEW =====
  if (activeRoom) {
    const canSwitchChannel =
      user.role === 'teacher' || user.role === 'superadmin' || user.role === 'parent';
    const siblingChannel: ChatChannel =
      activeRoom.channel === 'teacher_parent' ? 'teacher_student' : 'teacher_parent';
    const hasSibling = rooms.some(
      (r) => r.studentId === activeRoom.studentId && r.channel === siblingChannel
    );

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 92 : 0}
        style={{ flex: 1, backgroundColor: '#FFFDF7' }}
      >
        {/* Thread Header */}
        <View className="bg-white border-b border-slate-200 px-3 py-2.5">
          <View className="flex-row items-center gap-2.5">
            {!isStudent ? (
              <Pressable
                onPress={() => setActiveRoom(null)}
                className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
              >
                <ArrowLeft size={18} color="#334155" />
              </Pressable>
            ) : null}

            <View className="relative">
              <View className="w-10 h-10 rounded-2xl bg-amber-100 items-center justify-center">
                <Text className="text-xl">{activeRoom.counterpartAvatar || '💬'}</Text>
              </View>
              <View
                style={{
                  backgroundColor: activeRoom.counterpartOnline ? '#10b981' : '#94a3b8',
                }}
                className="w-3 h-3 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5"
              />
            </View>

            <View className="flex-1 min-w-0">
              <Text numberOfLines={1} className="text-sm font-extrabold text-slate-900">
                {isStudent ? activeRoom.counterpartName : activeRoom.studentName}
              </Text>
              <View className="flex-row items-center gap-1.5 mt-0.5">
                <Text numberOfLines={1} className="text-[11px] font-semibold text-slate-500">
                  {activeRoom.channel === 'teacher_parent'
                    ? copy.parentChannel
                    : copy.studentChannel}
                </Text>
                <Text className="text-slate-300 text-[11px]">·</Text>
                <View
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 4,
                    backgroundColor: activeRoom.counterpartOnline ? '#10b981' : '#94a3b8',
                  }}
                />
                <Text
                  className={`text-[11px] font-bold ${
                    activeRoom.counterpartOnline ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {activeRoom.counterpartOnline ? copy.online : copy.offline}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => loadMessages(activeRoom)}
              className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
            >
              <RefreshCw size={16} color="#475569" />
            </Pressable>
          </View>

          {/* Dual-Channel Quick Switcher */}
          {canSwitchChannel && hasSibling ? (
            <View className="flex-row gap-2 mt-2.5">
              <Pressable
                onPress={() => switchChannelForStudent(activeRoom.studentId, 'teacher_parent')}
                className={`flex-1 h-10 rounded-xl flex-row items-center justify-center gap-1.5 border ${
                  activeRoom.channel === 'teacher_parent'
                    ? 'bg-indigo-600 border-indigo-600'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Users
                  size={14}
                  color={activeRoom.channel === 'teacher_parent' ? '#ffffff' : '#475569'}
                />
                <Text
                  className={`text-xs font-extrabold ${
                    activeRoom.channel === 'teacher_parent' ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  {copy.parentChannel}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => switchChannelForStudent(activeRoom.studentId, 'teacher_student')}
                className={`flex-1 h-10 rounded-xl flex-row items-center justify-center gap-1.5 border ${
                  activeRoom.channel === 'teacher_student'
                    ? 'bg-emerald-600 border-emerald-600'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <Smile
                  size={14}
                  color={activeRoom.channel === 'teacher_student' ? '#ffffff' : '#475569'}
                />
                <Text
                  className={`text-xs font-extrabold ${
                    activeRoom.channel === 'teacher_student' ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  {copy.studentChannel}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Parent Read-Only Child-Safety Oversight Banner */}
          {activeRoom.isReadOnlyOversight ? (
            <View className="mt-2.5 bg-amber-50 border border-amber-300 rounded-2xl p-2.5 flex-row items-start gap-2">
              <ShieldCheck size={17} color="#b45309" />
              <Text className="text-[11px] font-bold text-amber-900 flex-1 leading-4">
                {copy.oversightBanner}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Messages List */}
        {loadingMessages ? (
          <ChatMessagesSkeleton />
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 14, gap: 10, flexGrow: 1 }}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-12">
                <Text className="text-3xl mb-2">💬</Text>
                <Text className="text-xs font-semibold text-slate-500 text-center px-6">
                  {copy.noMessages}
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const isMine = item.senderId === user.id;
              const isPlaying = playingMsgId === item.id;
              const progressPct = isPlaying ? Math.round(playingProgressRatio * 100) : 0;
              return (
                <View className={`max-w-[84%] ${isMine ? 'self-end' : 'self-start'}`}>
                  {!isMine ? (
                    <Text className="text-[10px] font-bold text-slate-500 mb-1 ml-1">
                      {item.senderName}
                    </Text>
                  ) : null}

                  <View
                    className={`rounded-2xl px-3.5 py-2.5 ${
                      isMine
                        ? 'bg-orange-600 rounded-br-sm'
                        : 'bg-white border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {item.stickerEmoji ? (
                      <Text className="text-3xl mb-1">{item.stickerEmoji}</Text>
                    ) : null}

                    {item.audioDataUrl ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={copy.voiceMessage}
                        onPress={() => handlePlayAudio(item)}
                        className={`flex-row items-center gap-2.5 py-2 px-2.5 rounded-xl mb-1 min-w-[180px] min-h-[44px] ${
                          isMine ? 'bg-white/20' : 'bg-amber-50 border border-amber-200'
                        }`}
                      >
                        <View
                          className={`w-8 h-8 rounded-full items-center justify-center ${
                            isMine ? 'bg-white/25' : 'bg-amber-500'
                          }`}
                        >
                          {isPlaying ? (
                            <Pause size={15} color="#ffffff" />
                          ) : (
                            <Play size={15} color="#ffffff" />
                          )}
                        </View>
                        <View className="flex-1">
                          <View className="flex-row items-center justify-between gap-2">
                            <Text
                              className={`text-xs font-extrabold ${
                                isMine ? 'text-white' : 'text-amber-950'
                              }`}
                            >
                              {copy.voiceMessage}
                            </Text>
                            <Text
                              style={{ fontVariant: ['tabular-nums'] }}
                              className={`text-[11px] font-bold ${
                                isMine ? 'text-orange-100' : 'text-amber-700'
                              }`}
                            >
                              {formatDurationMMSS(item.durationSec || 1)}
                            </Text>
                          </View>
                          <View
                            className={`h-1.5 rounded-full overflow-hidden mt-1.5 ${
                              isMine ? 'bg-white/30' : 'bg-amber-200'
                            }`}
                          >
                            <View
                              style={{ width: `${isPlaying ? Math.max(8, progressPct) : 0}%` }}
                              className={`h-full rounded-full ${
                                isMine ? 'bg-white' : 'bg-amber-600'
                              }`}
                            />
                          </View>
                        </View>
                      </Pressable>
                    ) : null}

                    {item.attachments && item.attachments.length > 0 ? (
                      <MobileMessageAttachments
                        attachments={item.attachments}
                        isMine={isMine}
                        lang={lang}
                        onOpenImage={(url, attachment) => setLightboxImage({ url, attachment })}
                        onError={(msg) => setError(msg)}
                      />
                    ) : null}

                    {item.text ? (
                      <Text
                        className={`text-sm font-medium leading-5 ${
                          isMine ? 'text-white' : 'text-slate-800'
                        }`}
                      >
                        {item.text}
                      </Text>
                    ) : null}

                    <Text
                      style={{ fontVariant: ['tabular-nums'] }}
                      className={`text-[10px] mt-1 text-right ${
                        isMine ? 'text-orange-100' : 'text-slate-400'
                      }`}
                    >
                      {formatTime(item.createdAt)}
                    </Text>
                  </View>
                </View>
              );
            }}
          />
        )}

        {error ? (
          <View className="mx-3 mb-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
            <Text className="text-xs font-bold text-rose-700">{error}</Text>
          </View>
        ) : null}

        {/* Composer or Read-Only Parent Switch CTA */}
        {activeRoom.canSend ? (
          <View className="bg-white border-t border-slate-200 px-3 pt-2.5 pb-3">
            {/* One-tap Stickers (hidden while recording or previewing voice draft) */}
            {(isStudent || showStickers) && !isRecording && !voiceDraft ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingBottom: 8 }}
              >
                {stickers.map((s) => (
                  <Pressable
                    key={s.id}
                    disabled={sending}
                    onPress={() => sendPayload({ stickerId: s.id, text: s.labels[lang] })}
                    className="h-9 px-3 rounded-xl bg-amber-50 border border-amber-200 flex-row items-center gap-1.5"
                  >
                    <Text className="text-base">{s.emoji}</Text>
                    <Text className="text-xs font-bold text-amber-900">{s.labels[lang]}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}

            {/* STATE 2: RECORDING / PAUSED (Real-Time Stopwatch HUD + Live Wave + Progress) */}
            {isRecording ? (
              <VoiceRecordingHud
                elapsedMs={recordElapsedMs}
                maxDurationSec={MAX_RECORD_SECONDS}
                warningThresholdSec={WARNING_THRESHOLD_SECONDS}
                isPaused={isRecordPaused}
                meteringLevels={meteringLevels}
                labels={{
                  recording: copy.recording,
                  paused: copy.paused,
                  cancel: copy.cancel,
                  pause: copy.pauseRecording,
                  resume: copy.resumeRecording,
                  stop: copy.stopRecording,
                  remainingWarning: copy.remainingWarning,
                }}
                onCancel={handleCancelRecording}
                onTogglePause={handleTogglePauseRecording}
                onStop={stopRecordingToDraft}
              />
            ) : voiceDraft ? (
              /* STATE 3: DRAFT PREVIEW (Listen / Discard / Send) */
              <View className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5 gap-2">
                <Text className="text-[11px] font-bold text-emerald-800 px-1">
                  {copy.voiceDraftReady}
                </Text>
                <View className="flex-row items-center gap-2">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={copy.cancel}
                    disabled={sending}
                    onPress={handleDiscardDraft}
                    className="w-11 h-11 rounded-xl bg-white border border-rose-200 items-center justify-center"
                  >
                    <Trash2 size={18} color="#e11d48" />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isPlayingDraft ? copy.previewPause : copy.previewPlay}
                    disabled={sending}
                    onPress={handleToggleDraftPreview}
                    className="flex-1 min-h-[44px] px-3 rounded-xl bg-white border border-emerald-200 flex-row items-center gap-2.5"
                  >
                    <View className="w-8 h-8 rounded-full bg-emerald-600 items-center justify-center">
                      {isPlayingDraft ? (
                        <Pause size={15} color="#ffffff" />
                      ) : (
                        <Play size={15} color="#ffffff" />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-extrabold text-slate-800">
                        {isPlayingDraft ? copy.previewPause : copy.previewPlay}
                      </Text>
                      <Text
                        style={{ fontVariant: ['tabular-nums'] }}
                        className="text-[11px] font-bold text-emerald-700"
                      >
                        {isPlayingDraft
                          ? `${formatDurationMMSS(draftPositionSec)} / ${formatDurationMMSS(voiceDraft.durationSec)}`
                          : formatDurationMMSS(voiceDraft.durationSec)}
                      </Text>
                    </View>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={dict.send}
                    disabled={sending}
                    onPress={handleSendVoiceDraft}
                    className="min-h-[44px] px-4 rounded-xl bg-orange-600 flex-row items-center justify-center gap-1.5"
                  >
                    {sending ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Send size={16} color="#ffffff" />
                        <Text className="text-xs font-extrabold text-white">{dict.send}</Text>
                      </>
                    )}
                  </Pressable>
                </View>
              </View>
            ) : (
              /* STATE 1: IDLE COMPOSER */
              <View>
                <MobilePendingAttachmentBar
                  items={pendingAttachments}
                  lang={lang}
                  onRemove={(localId) =>
                    setPendingAttachments((prev) => prev.filter((item) => item.localId !== localId))
                  }
                />

                <View className="flex-row items-center gap-2">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={getMobileAttachmentCopy(lang).sheetTitle}
                    onPress={() => setShowAttachmentPicker(true)}
                    disabled={sending}
                    className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 items-center justify-center"
                  >
                    <Paperclip size={19} color="#4338ca" />
                  </Pressable>

                  {!isStudent ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setShowStickers((v) => !v)}
                      className={`w-11 h-11 rounded-2xl items-center justify-center border ${
                        showStickers
                          ? 'bg-amber-100 border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Smile size={20} color="#d97706" />
                    </Pressable>
                  ) : null}

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={copy.voiceMessage}
                    onPress={handleStartVoiceRecord}
                    disabled={sending}
                    className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 items-center justify-center"
                  >
                    <Mic size={20} color="#059669" />
                  </Pressable>

                  <TextInput
                    value={textInput}
                    onChangeText={setTextInput}
                    placeholder={copy.typeMessage}
                    placeholderTextColor="#94a3b8"
                    className="flex-1 min-h-[44px] max-h-24 px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900"
                    multiline
                  />

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={dict.send}
                    onPress={() => {
                      const canSendNow =
                        Boolean(textInput.trim()) || readyAttachmentIds.length > 0;
                      if (!canSendNow || isUploadingAttachments) return;
                      sendPayload({
                        text: textInput.trim() || undefined,
                        attachmentIds:
                          readyAttachmentIds.length > 0 ? readyAttachmentIds : undefined,
                      });
                    }}
                    disabled={
                      sending ||
                      isUploadingAttachments ||
                      (!textInput.trim() && readyAttachmentIds.length === 0)
                    }
                    className={`w-11 h-11 rounded-2xl items-center justify-center ${
                      !isUploadingAttachments &&
                      (textInput.trim() || readyAttachmentIds.length > 0)
                        ? 'bg-orange-600'
                        : 'bg-slate-200'
                    }`}
                  >
                    {sending || isUploadingAttachments ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Send
                        size={18}
                        color={
                          textInput.trim() || readyAttachmentIds.length > 0
                            ? '#ffffff'
                            : '#94a3b8'
                        }
                      />
                    )}
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        ) : (
          <View className="bg-amber-50 border-t border-amber-200 px-4 py-3">
            <View className="flex-row items-center gap-2 mb-2">
              <Lock size={14} color="#b45309" />
              <Text className="text-xs font-bold text-amber-900">{copy.oversightBadge}</Text>
            </View>
            {hasSibling ? (
              <Pressable
                onPress={() => switchChannelForStudent(activeRoom.studentId, 'teacher_parent')}
                className="h-11 rounded-2xl bg-indigo-600 items-center justify-center"
              >
                <Text className="text-xs font-extrabold text-white">{copy.switchToPrivate}</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        <MobileAttachmentPickerModal
          visible={showAttachmentPicker}
          lang={lang}
          onClose={() => setShowAttachmentPicker(false)}
          onPicked={handlePickedAttachments}
          onError={(msg) => setError(msg)}
        />

        <MobileImageLightboxModal
          image={lightboxImage}
          lang={lang}
          onClose={() => setLightboxImage(null)}
        />
      </KeyboardAvoidingView>
    );
  }

  // ===== ROOMS LIST VIEW (Parent / Teacher / SuperAdmin) =====
  return (
    <View className="flex-1" style={{ backgroundColor: '#FFFDF7' }}>
      <View className="px-4 pt-4 pb-2 bg-white border-b border-amber-100">
        <View className="flex-row items-center justify-between mb-2">
          <View>
            <Text className="text-lg font-extrabold text-slate-900">{copy.title}</Text>
            <Text className="text-xs font-semibold text-slate-500">{copy.subtitle}</Text>
          </View>
          <Pressable
            onPress={loadRooms}
            className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
          >
            <RefreshCw size={16} color="#334155" />
          </Pressable>
        </View>

        {fromCache ? (
          <View className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 mb-2">
            <Text className="text-[11px] font-bold text-amber-800">{copy.cachedNote}</Text>
          </View>
        ) : null}

        {/* Search + Filter */}
        <View className="flex-row items-center gap-2 mb-2">
          <View className="flex-1 h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 flex-row items-center gap-2">
            <Search size={15} color="#94a3b8" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={copy.searchPlaceholder}
              placeholderTextColor="#94a3b8"
              className="flex-1 text-xs font-semibold text-slate-800"
            />
          </View>
          <Pressable
            onPress={() => setFilterMode(filterMode === 'all' ? 'unread' : 'all')}
            className={`h-11 px-3 rounded-xl border items-center justify-center ${
              filterMode === 'unread'
                ? 'bg-orange-600 border-orange-600'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Text
              className={`text-xs font-extrabold ${
                filterMode === 'unread' ? 'text-white' : 'text-slate-700'
              }`}
            >
              {filterMode === 'unread' ? copy.unread : copy.all}
            </Text>
          </Pressable>
        </View>
      </View>

      {loadingRooms ? (
        <ChatRoomsSkeleton />
      ) : (
        <FlatList
          data={filteredRooms}
          keyExtractor={(item) => `${item.studentId}:${item.channel}`}
          contentContainerStyle={{ padding: 12, gap: 10, flexGrow: 1 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-16">
              <Text className="text-3xl mb-2">💬</Text>
              <Text className="text-xs font-semibold text-slate-500 text-center">
                {copy.noRooms}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setActiveRoom(item)}
              className="bg-white border border-slate-200/90 rounded-2xl p-3.5 flex-row items-center gap-3"
            >
              <View className="relative">
                <View className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 items-center justify-center">
                  <Text className="text-2xl">{item.studentAvatar || '👦'}</Text>
                </View>
                <View
                  style={{
                    backgroundColor: item.counterpartOnline ? '#10b981' : '#94a3b8',
                  }}
                  className="w-3.5 h-3.5 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5"
                />
              </View>

              <View className="flex-1 min-w-0">
                <View className="flex-row items-center justify-between gap-2">
                  <Text numberOfLines={1} className="text-sm font-extrabold text-slate-900 flex-1">
                    {item.studentName}
                  </Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="text-[10px] font-semibold text-slate-400"
                  >
                    {formatTime(item.lastMessageAt)}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1.5 mt-0.5 flex-wrap">
                  <View
                    className={`px-2 py-0.5 rounded-lg ${
                      item.channel === 'teacher_parent' ? 'bg-indigo-50' : 'bg-emerald-50'
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-extrabold ${
                        item.channel === 'teacher_parent'
                          ? 'text-indigo-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {item.channel === 'teacher_parent'
                        ? copy.parentChannel
                        : copy.studentChannel}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-1">
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: item.counterpartOnline ? '#10b981' : '#94a3b8',
                      }}
                    />
                    <Text
                      className={`text-[10px] font-bold ${
                        item.counterpartOnline ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {item.counterpartOnline ? copy.online : copy.offline}
                    </Text>
                  </View>

                  {item.isReadOnlyOversight ? (
                    <View className="px-2 py-0.5 rounded-lg bg-amber-50 flex-row items-center gap-1">
                      <Eye size={10} color="#b45309" />
                      <Text className="text-[10px] font-extrabold text-amber-800">
                        {copy.oversightBadge}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View className="flex-row items-center justify-between gap-2 mt-1">
                  <Text numberOfLines={1} className="text-xs text-slate-500 flex-1">
                    {item.lastMessageText || copy.noMessages}
                  </Text>
                  {item.unreadCount > 0 ? (
                    <View className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 items-center justify-center">
                      <Text
                        style={{ fontVariant: ['tabular-nums'] }}
                        className="text-[10px] font-extrabold text-white"
                      >
                        {item.unreadCount}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
};
