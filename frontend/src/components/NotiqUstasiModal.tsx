'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MasteryBadgeRecord, MasteryCongratsRecord, UserProgress, ViewMode } from '../types';
import { TOTAL_PRONUNCIATION_LEVELS, EXERCISES_PER_LEVEL } from '../data/pronunciationData';
import { getTargetSoundsMeta } from '../data/contentRegistry';
import { useAppLanguage } from '../i18n';
import { getSpeechLocale, type AppLanguage } from '../i18n/types';
import { computeSoundProgression, createMasteryBadgeRecord, getMasteredSounds } from '../utils/storage';
import { audioManager } from '../utils/audio';
import { resolveApiUrl } from '../utils/apiBase';
import {
  type BadgePngParams,
  type BadgeShareAudience,
  type BadgeSharePayload,
  buildNotiqUstasiShareMessage,
  buildTelegramShareUrl,
  buildWhatsAppShareUrl,
  downloadDigitalBadgePng,
  shareBadgeWithPngImage,
} from '../utils/notiqBadgeShare';
import { AiApiError, parseAiErrorResponse } from '../utils/aiError';
import {
  X,
  Download,
  PartyPopper,
  ArrowRight,
  Award,
  CheckCircle2,
  Crown,
  Star,
  Volume2,
  Square,
  RotateCcw,
  RefreshCw,
  Play,
  AlertCircle,
  Loader2,
  History,
  Calendar,
  Heart,
  Send,
  MessageCircle,
  Share2,
  Users,
  GraduationCap,
} from 'lucide-react';
import { fireStarConfettiBurst } from './ExerciseCelebrationOverlay';

const MASTERY_STAR_BURST_PARTICLES = [
  { id: 1, tx: -106, apexY: -84, dropY: 30, rot: -165, delayMs: 0, size: 18, color: '#fde047' },
  { id: 2, tx: -60, apexY: -124, dropY: 36, rot: 155, delayMs: 24, size: 20, color: '#f59e0b' },
  { id: 3, tx: 0, apexY: -136, dropY: 40, rot: -125, delayMs: 12, size: 17, color: '#ffffff' },
  { id: 4, tx: 62, apexY: -122, dropY: 36, rot: 165, delayMs: 36, size: 20, color: '#fde047' },
  { id: 5, tx: 108, apexY: -82, dropY: 30, rot: -175, delayMs: 20, size: 18, color: '#10b981' },
  { id: 6, tx: -116, apexY: -38, dropY: 26, rot: 140, delayMs: 48, size: 15, color: '#38bdf8' },
  { id: 7, tx: 116, apexY: -40, dropY: 26, rot: -145, delayMs: 56, size: 15, color: '#fbbf24' },
];

const MASTERY_ORBIT_GLINTS = [
  { id: 1, className: 'top-2 left-3', delay: '0ms', size: 15 },
  { id: 2, className: 'top-3 right-2', delay: '480ms', size: 17 },
  { id: 3, className: 'bottom-6 left-2', delay: '920ms', size: 13 },
  { id: 4, className: 'bottom-5 right-3', delay: '1340ms', size: 16 },
];

interface MasteryCongratsPayload {
  messageText: string;
  audioBase64: string | null;
  mimeType: string | null;
  targetSound: string;
  modelUsed?: string;
}

type VoiceStatus = 'idle' | 'loading' | 'playing' | 'ready' | 'autoplay_blocked' | 'error';
type ModalTab = 'badge' | 'history' | 'favorites';

interface HistoryDisplayItem {
  sound: string;
  soundTitle: string;
  messageText: string | null;
  dateIso: string;
  badgeCode: string;
  isCurrentSound: boolean;
  isFavorite: boolean;
  favoritedAt?: string;
}

const FANFARE_DURATION_MS = 1250;
const SLOGAN_REGEX = /(Tabriklaymiz,\s*sen\s+haqiqiy\s+notiqsan!?)/i;

// Client-side session caches for instant replay / reopen
const clientMasteryCongratsCache = new Map<string, MasteryCongratsPayload>();
const historyTtsAudioCache = new Map<string, { audioBase64: string; mimeType: string }>();

function renderHighlightedGreeting(text: string, surface: 'dark' | 'light' = 'dark'): React.ReactNode {
  const parts = text.split(SLOGAN_REGEX);
  if (parts.length <= 1) return text;
  const highlightClass =
    surface === 'light'
      ? 'text-indigo-700 font-extrabold'
      : 'text-amber-300 font-extrabold';
  return parts.map((part, idx) =>
    SLOGAN_REGEX.test(part) ? (
      <strong key={idx} className={highlightClass}>
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

interface NotiqUstasiModalProps {
  isOpen: boolean;
  sound: string | null;
  progress: UserProgress;
  onClose: () => void;
  onSaveCongratsHistory?: (record: MasteryCongratsRecord) => void;
  onToggleFavoriteCongrats?: (params: {
    sound: string;
    soundTitle: string;
    messageText?: string;
    badgeCode: string;
    createdAt?: string;
  }) => void;
  onStartNextSound?: (nextSound: string) => void;
  onNavigate?: (view: ViewMode) => void;
}

function formatUzbekDate(isoString?: string): string {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return 'Bugun';
  const months = [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ];
  return `${date.getDate()}-${months[date.getMonth()]}, ${date.getFullYear()}`;
}

function formatDateForFilename(isoString?: string): string {
  const date = isoString ? new Date(isoString) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const year = safeDate.getFullYear();
  const month = String(safeDate.getMonth() + 1).padStart(2, '0');
  const day = String(safeDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function downloadWavAudioFile(params: {
  audioBase64: string;
  mimeType?: string | null;
  sound: string;
  dateIso?: string;
}) {
  const { audioBase64, mimeType, sound, dateIso } = params;
  const binaryString = window.atob(audioBase64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  const blobUrl = URL.createObjectURL(blob);
  const cleanSound = sound.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'R';
  const datePart = formatDateForFilename(dateIso);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `Notiq-Ustasi-${cleanSound}-${datePart}.wav`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    try {
      URL.revokeObjectURL(blobUrl);
    } catch {
      // ignore revoke errors
    }
  }, 1500);
}

const SHARE_UI_COPY: Record<
  AppLanguage,
  {
    sectionTitle: string;
    recipientLabel: string;
    audienceParent: string;
    audienceTeacher: string;
    telegram: string;
    whatsapp: string;
    shareWithPng: string;
    shareWithPngShort: string;
    preparingPng: string;
    autoSavePngLabel: string;
    historyShareLabel: string;
    messengerWithPngNotice: (platform: string) => string;
    messengerTextOnlyNotice: (platform: string) => string;
    nativeSharedNotice: string;
    fallbackDownloadCopyNotice: string;
  }
> = {
  uz: {
    sectionTitle: 'Nishonni ulashish',
    recipientLabel: 'Xabar kimga:',
    audienceParent: 'Ota-ona uchun',
    audienceTeacher: 'Ustoz uchun',
    telegram: 'Telegram',
    whatsapp: 'WhatsApp',
    shareWithPng: 'PNG bilan ulashish',
    shareWithPngShort: 'PNG ulashish',
    preparingPng: 'Tayyorlanmoqda...',
    autoSavePngLabel: 'Telegram/WhatsApp ochilganda PNG nishon rasmini ham saqlash',
    historyShareLabel: 'Ulashish:',
    messengerWithPngNotice: (platform) =>
      `${platform} ochildi va 1080×1080 PNG nishon saqlandi — chatga biriktirib yuborishingiz mumkin!`,
    messengerTextOnlyNotice: (platform) => `Tayyor tabrik matni bilan ${platform} ochildi!`,
    nativeSharedNotice: 'PNG nishon rasmi va tabrik matni ulashildi!',
    fallbackDownloadCopyNotice:
      'PNG nishon yuklab olindi va tayyor matn nusxalandi — Telegram yoki WhatsApp chatiga yuboring!',
  },
  ru: {
    sectionTitle: 'Поделиться значком',
    recipientLabel: 'Получатель:',
    audienceParent: 'Для родителей',
    audienceTeacher: 'Для учителя',
    telegram: 'Telegram',
    whatsapp: 'WhatsApp',
    shareWithPng: 'Поделиться с PNG',
    shareWithPngShort: 'PNG + текст',
    preparingPng: 'Подготовка...',
    autoSavePngLabel: 'Также сохранять PNG значка при открытии Telegram/WhatsApp',
    historyShareLabel: 'Поделиться:',
    messengerWithPngNotice: (platform) =>
      `${platform} открыт, а PNG значок 1080×1080 сохранён — прикрепите его к сообщению!`,
    messengerTextOnlyNotice: (platform) => `${platform} открыт с готовым поздравлением!`,
    nativeSharedNotice: 'PNG значок и поздравление отправлены!',
    fallbackDownloadCopyNotice:
      'PNG значок скачан, а текст скопирован — вставьте его в Telegram или WhatsApp!',
  },
  en: {
    sectionTitle: 'Share badge',
    recipientLabel: 'Recipient:',
    audienceParent: 'For parents',
    audienceTeacher: 'For teacher',
    telegram: 'Telegram',
    whatsapp: 'WhatsApp',
    shareWithPng: 'Share with PNG',
    shareWithPngShort: 'Share PNG',
    preparingPng: 'Preparing...',
    autoSavePngLabel: 'Also download PNG badge image when opening Telegram/WhatsApp',
    historyShareLabel: 'Share:',
    messengerWithPngNotice: (platform) =>
      `${platform} opened and 1080×1080 PNG badge saved — attach it directly in chat!`,
    messengerTextOnlyNotice: (platform) => `${platform} opened with your ready-made message!`,
    nativeSharedNotice: 'PNG badge and celebration message shared!',
    fallbackDownloadCopyNotice:
      'PNG badge downloaded and share text copied — send both in Telegram or WhatsApp!',
  },
  kaa: {
    sectionTitle: 'Белгини бөлисиў',
    recipientLabel: 'Хабар кимге:',
    audienceParent: 'Ата-ана ушын',
    audienceTeacher: 'Устаз ушын',
    telegram: 'Telegram',
    whatsapp: 'WhatsApp',
    shareWithPng: 'PNG менен бөлисиў',
    shareWithPngShort: 'PNG бөлисиў',
    preparingPng: 'Таярланбақта...',
    autoSavePngLabel: 'Telegram/WhatsApp ашылғанда PNG белги сүўретин де сақлаў',
    historyShareLabel: 'Бөлисиў:',
    messengerWithPngNotice: (platform) =>
      `${platform} ашылды ҳәм 1080×1080 PNG белги сақланды — чатқа бириктирип жибериң!`,
    messengerTextOnlyNotice: (platform) => `Таяр табрик тексти менен ${platform} ашылды!`,
    nativeSharedNotice: 'PNG белги сүўрети ҳәм табрик тексти бөлисилди!',
    fallbackDownloadCopyNotice:
      'PNG белги жүклеп алынды ҳәм таяр текст көширилди — Telegram яки WhatsApp чатына жибериң!',
  },
};

export const NotiqUstasiModal: React.FC<NotiqUstasiModalProps> = ({
  isOpen,
  sound,
  progress,
  onClose,
  onSaveCongratsHistory,
  onToggleFavoriteCongrats,
  onStartNextSound,
  onNavigate,
}) => {
  const { lang, t } = useAppLanguage();
  const targetSoundsMeta = useMemo(() => getTargetSoundsMeta(lang), [lang]);
  const [activeTab, setActiveTab] = useState<ModalTab>('badge');
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [greetingPayload, setGreetingPayload] = useState<MasteryCongratsPayload | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [historyAudioState, setHistoryAudioState] = useState<{
    sound: string;
    status: 'loading' | 'playing';
  } | null>(null);
  const [historyError, setHistoryError] = useState<{
    sound: string;
    message: string;
  } | null>(null);
  const [downloadingSound, setDownloadingSound] = useState<string | null>(null);
  const [downloadedAudioSound, setDownloadedAudioSound] = useState<string | null>(null);
  const [replayBurstKey, setReplayBurstKey] = useState(0);
  const [shareAudience, setShareAudience] = useState<BadgeShareAudience>('parent');
  const [includePngOnMessenger, setIncludePngOnMessenger] = useState(true);
  const [isSharingSound, setIsSharingSound] = useState<string | null>(null);
  const [shareNotice, setShareNotice] = useState<{ sound: string; text: string } | null>(null);

  const shareCopy = SHARE_UI_COPY[lang] || SHARE_UI_COPY.uz;

  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const fetchAbortRef = useRef<AbortController | null>(null);
  const historyAbortRef = useRef<AbortController | null>(null);
  const downloadAbortRef = useRef<AbortController | null>(null);
  const downloadNoticeTimerRef = useRef<number | null>(null);
  const shareNoticeTimerRef = useRef<number | null>(null);
  const autoplayTimerRef = useRef<number | null>(null);
  const onSaveCongratsHistoryRef = useRef(onSaveCongratsHistory);
  onSaveCongratsHistoryRef.current = onSaveCongratsHistory;

  const rawSound = sound || targetSoundsMeta[0]?.sound || 'R';
  const soundMeta =
    targetSoundsMeta.find(
      (m) => m.sound === rawSound || m.sound.toUpperCase() === rawSound.toUpperCase()
    ) || targetSoundsMeta[0];
  const normalizedSound = soundMeta?.sound || rawSound;
  const soundStat =
    progress.pronunciationStats?.[normalizedSound] ||
    progress.pronunciationStats?.[normalizedSound.toUpperCase()];
  const soundProg = computeSoundProgression(soundStat);
  const badgeRecord = createMasteryBadgeRecord(
    normalizedSound,
    soundStat,
    progress.masteryBadges?.[normalizedSound]
  );
  const badgeCodeRef = useRef(badgeRecord.badgeCode);
  badgeCodeRef.current = badgeRecord.badgeCode;

  const masteredSounds = getMasteredSounds(progress.pronunciationStats, lang);
  const effectiveMasteredSet = new Set([...masteredSounds, normalizedSound]);
  const masteredCount = effectiveMasteredSet.size;
  const isAllSixMastered = masteredCount >= targetSoundsMeta.length;

  const nextUnmasteredMeta = targetSoundsMeta.find(
    (meta) => !effectiveMasteredSet.has(meta.sound)
  );

  const studentName = progress.studentName || t('roles.student');
  const grade = progress.grade || t('common.grade1');
  const maxStars = TOTAL_PRONUNCIATION_LEVELS * EXERCISES_PER_LEVEL;
  const accuracy = soundStat?.accuracy || badgeRecord.accuracy || 100;

  // Build unified, newest-first list of mastered sound congratulations for "Tabriklar tarixi"
  const historyEntries = useMemo<HistoryDisplayItem[]>(() => {
    const savedHistory = progress.masteryCongratsHistory || {};
    const savedBadges = progress.masteryBadges || {};
    const soundsSet = new Set<string>();

    for (const s of Object.keys(savedHistory)) soundsSet.add(s.toUpperCase());
    for (const s of Object.keys(savedBadges)) soundsSet.add(s.toUpperCase());
    for (const s of masteredSounds) soundsSet.add(s.toUpperCase());
    if (sound) soundsSet.add(normalizedSound);

    const items: HistoryDisplayItem[] = [];
    for (const s of soundsSet) {
      const meta = targetSoundsMeta.find((m) => m.sound === s);
      const historyRec = savedHistory[s];
      const badgeRec = savedBadges[s];
      const liveText = s === normalizedSound ? greetingPayload?.messageText || null : null;
      const resolvedText = historyRec?.messageText || liveText || null;

      // Skip entries that are neither mastered nor have any saved/live greeting
      if (!resolvedText && !badgeRec && !masteredSounds.includes(s) && s !== normalizedSound) {
        continue;
      }

      const fallbackBadge = createMasteryBadgeRecord(
        s,
        progress.pronunciationStats?.[s],
        badgeRec
      );

      items.push({
        sound: s,
        soundTitle: historyRec?.soundTitle || meta?.title || `${s} tovushi`,
        messageText: resolvedText,
        dateIso: historyRec?.createdAt || badgeRec?.awardedAt || new Date().toISOString(),
        badgeCode: historyRec?.badgeCode || fallbackBadge.badgeCode,
        isCurrentSound: s === normalizedSound,
        isFavorite: Boolean(historyRec?.isFavorite),
        favoritedAt: historyRec?.favoritedAt,
      });
    }

    return items.sort((a, b) => {
      const timeDiff = (Date.parse(b.dateIso) || 0) - (Date.parse(a.dateIso) || 0);
      if (timeDiff !== 0) return timeDiff;
      if (a.isCurrentSound !== b.isCurrentSound) return a.isCurrentSound ? -1 : 1;
      return a.sound.localeCompare(b.sound);
    });
  }, [
    greetingPayload?.messageText,
    masteredSounds,
    normalizedSound,
    progress.masteryBadges,
    progress.masteryCongratsHistory,
    progress.pronunciationStats,
    sound,
  ]);

  const favoriteEntries = useMemo<HistoryDisplayItem[]>(() => {
    return historyEntries
      .filter((entry) => entry.isFavorite)
      .sort((a, b) => {
        const favDiff =
          (Date.parse(b.favoritedAt || b.dateIso) || 0) -
          (Date.parse(a.favoritedAt || a.dateIso) || 0);
        if (favDiff !== 0) return favDiff;
        return a.sound.localeCompare(b.sound);
      });
  }, [historyEntries]);

  const currentHistoryRecord = progress.masteryCongratsHistory?.[normalizedSound];
  const currentIsFavorite = Boolean(currentHistoryRecord?.isFavorite);

  const handleToggleFavorite = useCallback(
    (entry: {
      sound: string;
      soundTitle: string;
      messageText: string | null;
      badgeCode: string;
      dateIso: string;
    }) => {
      onToggleFavoriteCongrats?.({
        sound: entry.sound,
        soundTitle: entry.soundTitle,
        messageText: entry.messageText || undefined,
        badgeCode: entry.badgeCode,
        createdAt: entry.dateIso,
      });
    },
    [onToggleFavoriteCongrats]
  );

  const stopHistoryPlayback = useCallback(() => {
    if (historyAbortRef.current) {
      historyAbortRef.current.abort();
      historyAbortRef.current = null;
    }
    setHistoryAudioState(null);
  }, []);

  const clearPendingAudioWork = useCallback(() => {
    if (autoplayTimerRef.current !== null) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
      fetchAbortRef.current = null;
    }
    if (historyAbortRef.current) {
      historyAbortRef.current.abort();
      historyAbortRef.current = null;
    }
    if (downloadAbortRef.current) {
      downloadAbortRef.current.abort();
      downloadAbortRef.current = null;
    }
    if (downloadNoticeTimerRef.current !== null) {
      window.clearTimeout(downloadNoticeTimerRef.current);
      downloadNoticeTimerRef.current = null;
    }
    if (shareNoticeTimerRef.current !== null) {
      window.clearTimeout(shareNoticeTimerRef.current);
      shareNoticeTimerRef.current = null;
    }
    setHistoryAudioState(null);
    setDownloadingSound(null);
    audioManager.stopSpeaking();
  }, []);

  const playGreetingPayload = useCallback(
    (payload: MasteryCongratsPayload, options?: { isAutoplay?: boolean; ignoreMute?: boolean }) => {
      if (!isOpenRef.current) return;

      const isAutoplay = Boolean(options?.isAutoplay);
      if (isAutoplay && !audioManager.isSoundEnabled()) {
        setVoiceStatus('ready');
        return;
      }

      if (payload.audioBase64) {
        const started = audioManager.playBase64Audio(
          payload.audioBase64,
          payload.mimeType || 'audio/wav',
          {
            onStart: () => {
              if (isOpenRef.current) {
                setVoiceStatus('playing');
              }
            },
            onEnd: () => {
              if (isOpenRef.current) {
                setVoiceStatus((prev) => (prev === 'playing' ? 'ready' : prev));
              }
            },
            onAutoplayBlocked: () => {
              if (isOpenRef.current) {
                setVoiceStatus('autoplay_blocked');
              }
            },
            onError: () => {
              if (isOpenRef.current) {
                setVoiceStatus('ready');
              }
            },
          },
          { ignoreMute: Boolean(options?.ignoreMute) }
        );

        if (!started && isOpenRef.current) {
          setVoiceStatus('ready');
        }
        return;
      }

      // Fallback when Gemini generated the Uzbek text but TTS audio quota was temporarily exhausted
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && payload.messageText) {
        audioManager.stopSpeaking();
        const utterance = new SpeechSynthesisUtterance(payload.messageText);
        utterance.lang = 'uz-UZ';
        utterance.rate = 0.9;
        utterance.pitch = 1.05;
        const voices = window.speechSynthesis.getVoices();
        const uzbekVoice =
          voices.find((v) => v.lang.toLowerCase() === 'uz-uz') ||
          voices.find((v) => v.lang.toLowerCase().startsWith('uz')) ||
          voices.find((v) => v.name.toLowerCase().includes('uzbek')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
        if (uzbekVoice) utterance.voice = uzbekVoice;

        utterance.onstart = () => {
          if (isOpenRef.current) setVoiceStatus('playing');
        };
        utterance.onend = () => {
          if (isOpenRef.current) setVoiceStatus('ready');
        };
        utterance.onerror = () => {
          if (isOpenRef.current) setVoiceStatus('ready');
        };
        setVoiceStatus('playing');
        window.speechSynthesis.speak(utterance);
        return;
      }

      setVoiceStatus('ready');
    },
    []
  );

  const loadAndPlayGreeting = useCallback(
    async (options: { delayUntilMs: number; isAutoplay: boolean; bypassCache?: boolean }) => {
      if (!sound) return;

      if (autoplayTimerRef.current !== null) {
        window.clearTimeout(autoplayTimerRef.current);
        autoplayTimerRef.current = null;
      }
      if (fetchAbortRef.current) {
        fetchAbortRef.current.abort();
        fetchAbortRef.current = null;
      }

      const cacheKey = `${lang}|${normalizedSound}|${studentName.trim().toLowerCase()}|${isAllSixMastered ? 'all6' : 'single'}`;
      const cached = !options.bypassCache ? clientMasteryCongratsCache.get(cacheKey) : undefined;

      const schedulePlayback = (payload: MasteryCongratsPayload) => {
        if (!isOpenRef.current) return;
        setGreetingPayload(payload);
        setVoiceError(null);
        const remainingMs = Math.max(0, options.delayUntilMs - Date.now());
        if (remainingMs === 0) {
          playGreetingPayload(payload, {
            isAutoplay: options.isAutoplay,
            ignoreMute: !options.isAutoplay,
          });
        } else {
          setVoiceStatus('ready');
          autoplayTimerRef.current = window.setTimeout(() => {
            autoplayTimerRef.current = null;
            playGreetingPayload(payload, {
              isAutoplay: options.isAutoplay,
              ignoreMute: !options.isAutoplay,
            });
          }, remainingMs);
        }
      };

      if (cached) {
        onSaveCongratsHistoryRef.current?.({
          sound: normalizedSound,
          soundTitle: soundMeta.title,
          messageText: cached.messageText,
          createdAt: new Date().toISOString(),
          badgeCode: badgeCodeRef.current,
          modelUsed: cached.modelUsed,
        });
        schedulePlayback(cached);
        return;
      }

      const controller = new AbortController();
      fetchAbortRef.current = controller;
      setVoiceStatus('loading');
      setVoiceError(null);

      try {
        const res = await fetch(resolveApiUrl('/api/gemini/mastery-congrats'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetSound: normalizedSound,
            studentName,
            soundTitle: soundMeta.title,
            isAllSixMastered,
            lang,
          }),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.messageText) {
          throw new AiApiError(
            parseAiErrorResponse({ httpStatus: res.status, data }, lang)
          );
        }

        if (controller.signal.aborted || !isOpenRef.current) return;

        const payload: MasteryCongratsPayload = {
          messageText: String(data.messageText),
          audioBase64: data.audioBase64 ? String(data.audioBase64) : null,
          mimeType: data.mimeType ? String(data.mimeType) : null,
          targetSound: normalizedSound,
          modelUsed: data.modelUsed ? String(data.modelUsed) : undefined,
        };
        if (payload.audioBase64) {
          clientMasteryCongratsCache.set(cacheKey, payload);
          historyTtsAudioCache.set(`${normalizedSound}|${payload.messageText}`, {
            audioBase64: payload.audioBase64,
            mimeType: payload.mimeType || 'audio/wav',
          });
        }
        onSaveCongratsHistoryRef.current?.({
          sound: normalizedSound,
          soundTitle: soundMeta.title,
          messageText: payload.messageText,
          createdAt: new Date().toISOString(),
          badgeCode: badgeCodeRef.current,
          modelUsed: payload.modelUsed,
        });
        fetchAbortRef.current = null;

        schedulePlayback(payload);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError' || !isOpenRef.current) {
          return;
        }
        fetchAbortRef.current = null;
        setVoiceStatus('error');
        const parsedErr = parseAiErrorResponse({ rawError: err }, lang);
        setVoiceError(`${parsedErr.title}: ${parsedErr.message}`);
      }
    },
    [isAllSixMastered, normalizedSound, playGreetingPayload, sound, soundMeta.title, studentName]
  );

  // Trigger triumphant fanfare, golden confetti burst, and parallel Gemini AI voice greeting
  useEffect(() => {
    if (!isOpen || !sound) return;

    setActiveTab('badge');
    setDownloadedNotice(false);
    setGreetingPayload(null);
    setVoiceError(null);
    setHistoryAudioState(null);
    setHistoryError(null);
    audioManager.stopSpeaking();
    audioManager.playFanfareSound();

    const fanfareEndAt = Date.now() + FANFARE_DURATION_MS;
    void loadAndPlayGreeting({ delayUntilMs: fanfareEndAt, isAutoplay: true });

    setReplayBurstKey((prev) => prev + 1);
    fireStarConfettiBurst('badge');

    const timer1 = window.setTimeout(() => {
      fireStarConfettiBurst('level');
    }, 280);

    return () => {
      window.clearTimeout(timer1);
      clearPendingAudioWork();
    };
  }, [clearPendingAudioWork, isOpen, loadAndPlayGreeting, sound]);

  const handleCloseModal = useCallback(() => {
    clearPendingAudioWork();
    onClose();
  }, [clearPendingAudioWork, onClose]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCloseModal, isOpen]);

  if (!isOpen || !sound) return null;

  const handleToggleVoicePlayback = () => {
    stopHistoryPlayback();
    setHistoryError(null);

    if (voiceStatus === 'playing') {
      if (autoplayTimerRef.current !== null) {
        window.clearTimeout(autoplayTimerRef.current);
        autoplayTimerRef.current = null;
      }
      audioManager.stopSpeaking();
      setVoiceStatus('ready');
      return;
    }

    if (greetingPayload) {
      playGreetingPayload(greetingPayload, { isAutoplay: false, ignoreMute: true });
      return;
    }

    void loadAndPlayGreeting({ delayUntilMs: Date.now(), isAutoplay: false, bypassCache: true });
  };

  const handleRetryGreeting = () => {
    stopHistoryPlayback();
    setHistoryError(null);
    void loadAndPlayGreeting({ delayUntilMs: Date.now(), isAutoplay: false, bypassCache: true });
  };

  const speakHistoryFallback = (entrySound: string, text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && text) {
      audioManager.stopSpeaking();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'uz-UZ';
      utterance.rate = 0.9;
      utterance.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const uzbekVoice =
        voices.find((v) => v.lang.toLowerCase() === 'uz-uz') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('uz')) ||
        voices.find((v) => v.name.toLowerCase().includes('uzbek')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
      if (uzbekVoice) utterance.voice = uzbekVoice;

      utterance.onstart = () => {
        if (isOpenRef.current) setHistoryAudioState({ sound: entrySound, status: 'playing' });
      };
      utterance.onend = () => {
        if (isOpenRef.current) setHistoryAudioState(null);
      };
      utterance.onerror = () => {
        if (isOpenRef.current) setHistoryAudioState(null);
      };
      setHistoryAudioState({ sound: entrySound, status: 'playing' });
      window.speechSynthesis.speak(utterance);
      return true;
    }
    return false;
  };

  const handleToggleHistoryAudio = async (entry: HistoryDisplayItem) => {
    // Clicking Stop on the active history item
    if (historyAudioState?.sound === entry.sound) {
      stopHistoryPlayback();
      audioManager.stopSpeaking();
      return;
    }

    // Stop any currently playing badge/history audio so only one stream plays
    if (autoplayTimerRef.current !== null) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
    if (historyAbortRef.current) {
      historyAbortRef.current.abort();
      historyAbortRef.current = null;
    }
    audioManager.stopSpeaking();
    setVoiceStatus((prev) => (prev === 'playing' ? 'ready' : prev));
    setHistoryError(null);

    const playWavForEntry = (audioBase64: string, mimeType: string) => {
      if (!isOpenRef.current) return;
      const started = audioManager.playBase64Audio(
        audioBase64,
        mimeType || 'audio/wav',
        {
          onStart: () => {
            if (isOpenRef.current) {
              setHistoryAudioState({ sound: entry.sound, status: 'playing' });
            }
          },
          onEnd: () => {
            if (isOpenRef.current) {
              setHistoryAudioState((prev) => (prev?.sound === entry.sound ? null : prev));
            }
          },
          onError: () => {
            if (isOpenRef.current) {
              setHistoryAudioState((prev) => (prev?.sound === entry.sound ? null : prev));
            }
          },
        },
        { ignoreMute: true }
      );
      if (!started && isOpenRef.current) {
        setHistoryAudioState(null);
      }
    };

    // 1. Instant replay from in-session WAV cache if already synthesized
    if (entry.messageText) {
      const ttsKey = `${entry.sound}|${entry.messageText}`;
      const cachedWav = historyTtsAudioCache.get(ttsKey);
      if (cachedWav) {
        playWavForEntry(cachedWav.audioBase64, cachedWav.mimeType);
        return;
      }

      if (entry.sound === normalizedSound && greetingPayload?.audioBase64) {
        historyTtsAudioCache.set(ttsKey, {
          audioBase64: greetingPayload.audioBase64,
          mimeType: greetingPayload.mimeType || 'audio/wav',
        });
        playWavForEntry(greetingPayload.audioBase64, greetingPayload.mimeType || 'audio/wav');
        return;
      }
    }

    const controller = new AbortController();
    historyAbortRef.current = controller;
    setHistoryAudioState({ sound: entry.sound, status: 'loading' });

    try {
      // 2. If saved text exists, synthesize exact saved Uzbek text via Gemini TTS
      if (entry.messageText) {
        const res = await fetch(resolveApiUrl('/api/gemini/tts'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: entry.messageText,
            rate: 0.9,
            lang,
            locale: getSpeechLocale(lang),
            intonation: 'celebration',
            targetSound: entry.sound,
          }),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => ({}));
        if (controller.signal.aborted || !isOpenRef.current) return;
        historyAbortRef.current = null;

        if (res.ok && data?.audioBase64) {
          const mimeType = String(data.mimeType || 'audio/wav');
          historyTtsAudioCache.set(`${entry.sound}|${entry.messageText}`, {
            audioBase64: String(data.audioBase64),
            mimeType,
          });
          playWavForEntry(String(data.audioBase64), mimeType);
          return;
        }

        if (speakHistoryFallback(entry.sound, entry.messageText)) {
          return;
        }

        throw new Error(data?.error || 'Audio error');
      }

      const res = await fetch(resolveApiUrl('/api/gemini/mastery-congrats'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetSound: entry.sound,
          studentName,
          soundTitle: entry.soundTitle,
          isAllSixMastered: false,
          lang,
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (controller.signal.aborted || !isOpenRef.current) return;
      historyAbortRef.current = null;

      if (!res.ok || !data?.messageText) {
        throw new Error(data?.error || 'Gemini AI tabrikni yaratib bo‘lmadi.');
      }

      const generatedText = String(data.messageText);
      onSaveCongratsHistoryRef.current?.({
        sound: entry.sound,
        soundTitle: entry.soundTitle,
        messageText: generatedText,
        createdAt: entry.dateIso || new Date().toISOString(),
        badgeCode: entry.badgeCode,
        modelUsed: data.modelUsed ? String(data.modelUsed) : undefined,
      });

      if (data.audioBase64) {
        const mimeType = String(data.mimeType || 'audio/wav');
        historyTtsAudioCache.set(`${entry.sound}|${generatedText}`, {
          audioBase64: String(data.audioBase64),
          mimeType,
        });
        playWavForEntry(String(data.audioBase64), mimeType);
      } else if (!speakHistoryFallback(entry.sound, generatedText)) {
        setHistoryAudioState(null);
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError' || !isOpenRef.current) {
        return;
      }
      historyAbortRef.current = null;
      setHistoryAudioState(null);
      const parsedErr = parseAiErrorResponse({ rawError: err }, lang);
      setHistoryError({
        sound: entry.sound,
        message: `${parsedErr.title}: ${parsedErr.message}`,
      });
    }
  };

  const triggerDownloadedAudioFeedback = (targetSound: string) => {
    setDownloadedAudioSound(targetSound);
    if (downloadNoticeTimerRef.current !== null) {
      window.clearTimeout(downloadNoticeTimerRef.current);
    }
    downloadNoticeTimerRef.current = window.setTimeout(() => {
      downloadNoticeTimerRef.current = null;
      if (isOpenRef.current) {
        setDownloadedAudioSound((prev) => (prev === targetSound ? null : prev));
      }
    }, 2500);
  };

  const handleDownloadAudioForEntry = async (
    entry: HistoryDisplayItem,
    source: 'badge' | 'history' = 'history'
  ) => {
    if (downloadingSound === entry.sound) return;

    if (downloadAbortRef.current) {
      downloadAbortRef.current.abort();
      downloadAbortRef.current = null;
    }
    if (source === 'history') {
      setHistoryError((prev) => (prev?.sound === entry.sound ? null : prev));
    } else {
      setVoiceError(null);
    }

    // 1. Check in-session WAV cache or live current badge payload first
    if (entry.messageText) {
      const ttsKey = `${entry.sound}|${entry.messageText}`;
      const cachedWav = historyTtsAudioCache.get(ttsKey);
      if (cachedWav?.audioBase64) {
        downloadWavAudioFile({
          audioBase64: cachedWav.audioBase64,
          mimeType: cachedWav.mimeType,
          sound: entry.sound,
          dateIso: entry.dateIso,
        });
        triggerDownloadedAudioFeedback(entry.sound);
        return;
      }
    }

    if (entry.sound === normalizedSound && greetingPayload?.audioBase64) {
      if (greetingPayload.messageText) {
        historyTtsAudioCache.set(`${entry.sound}|${greetingPayload.messageText}`, {
          audioBase64: greetingPayload.audioBase64,
          mimeType: greetingPayload.mimeType || 'audio/wav',
        });
      }
      downloadWavAudioFile({
        audioBase64: greetingPayload.audioBase64,
        mimeType: greetingPayload.mimeType,
        sound: entry.sound,
        dateIso: entry.dateIso,
      });
      triggerDownloadedAudioFeedback(entry.sound);
      return;
    }

    // 2. Cache miss (e.g., after page refresh): synthesize WAV via Gemini AI automatically
    const controller = new AbortController();
    downloadAbortRef.current = controller;
    setDownloadingSound(entry.sound);

    try {
      if (entry.messageText) {
        const res = await fetch(resolveApiUrl('/api/gemini/tts'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: entry.messageText,
            rate: 0.9,
            lang,
            locale: getSpeechLocale(lang),
            intonation: 'celebration',
            targetSound: entry.sound,
          }),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => ({}));
        if (controller.signal.aborted || !isOpenRef.current) return;
        downloadAbortRef.current = null;
        setDownloadingSound(null);

        if (!res.ok || !data?.audioBase64) {
          throw new Error(
            data?.error || 'Audio error'
          );
        }

        const mimeType = String(data.mimeType || 'audio/wav');
        const audioBase64 = String(data.audioBase64);
        historyTtsAudioCache.set(`${entry.sound}|${entry.messageText}`, {
          audioBase64,
          mimeType,
        });
        downloadWavAudioFile({
          audioBase64,
          mimeType,
          sound: entry.sound,
          dateIso: entry.dateIso,
        });
        triggerDownloadedAudioFeedback(entry.sound);
        return;
      }

      const res = await fetch(resolveApiUrl('/api/gemini/mastery-congrats'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetSound: entry.sound,
          studentName,
          soundTitle: entry.soundTitle,
          isAllSixMastered: entry.sound === normalizedSound ? isAllSixMastered : false,
          lang,
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (controller.signal.aborted || !isOpenRef.current) return;
      downloadAbortRef.current = null;
      setDownloadingSound(null);

      if (!res.ok || !data?.messageText) {
        throw new Error(data?.error || 'Gemini AI tabrikni yaratib bo‘lmadi.');
      }

      const generatedText = String(data.messageText);
      onSaveCongratsHistoryRef.current?.({
        sound: entry.sound,
        soundTitle: entry.soundTitle,
        messageText: generatedText,
        createdAt: entry.dateIso || new Date().toISOString(),
        badgeCode: entry.badgeCode,
        modelUsed: data.modelUsed ? String(data.modelUsed) : undefined,
      });

      if (!data.audioBase64) {
        throw new Error(
          data?.ttsWarning || 'Gemini ovoz limiti vaqtincha band — birozdan so‘ng qayta urinib ko‘ring.'
        );
      }

      const mimeType = String(data.mimeType || 'audio/wav');
      const audioBase64 = String(data.audioBase64);
      historyTtsAudioCache.set(`${entry.sound}|${generatedText}`, {
        audioBase64,
        mimeType,
      });
      downloadWavAudioFile({
        audioBase64,
        mimeType,
        sound: entry.sound,
        dateIso: entry.dateIso,
      });
      triggerDownloadedAudioFeedback(entry.sound);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError' || !isOpenRef.current) {
        return;
      }
      downloadAbortRef.current = null;
      setDownloadingSound(null);
      const parsedErr = parseAiErrorResponse({ rawError: err }, lang);
      const errMsg = `${parsedErr.title}: ${parsedErr.message}`;
      if (source === 'history') {
        setHistoryError({ sound: entry.sound, message: errMsg });
      } else {
        setVoiceError(errMsg);
      }
    }
  };

  const handleCelebrateAgain = () => {
    clearPendingAudioWork();
    setHistoryError(null);
    setReplayBurstKey((prev) => prev + 1);
    audioManager.playFanfareSound();
    const fanfareEndAt = Date.now() + FANFARE_DURATION_MS;
    void loadAndPlayGreeting({ delayUntilMs: fanfareEndAt, isAutoplay: false });
    fireStarConfettiBurst('badge');
  };

  const showShareNotice = (targetSound: string, text: string) => {
    setShareNotice({ sound: targetSound, text });
    if (shareNoticeTimerRef.current !== null) {
      window.clearTimeout(shareNoticeTimerRef.current);
    }
    shareNoticeTimerRef.current = window.setTimeout(() => {
      setShareNotice((prev) => (prev?.sound === targetSound ? null : prev));
    }, 5500);
  };

  const buildShareContextForSound = (params: {
    sound: string;
    soundTitle: string;
    badgeCode: string;
    dateIso?: string;
    messageText?: string | null;
  }) => {
    const entryStat =
      progress.pronunciationStats?.[params.sound] ||
      progress.pronunciationStats?.[params.sound.toUpperCase()];
    const entryProg = computeSoundProgression(entryStat);
    const entryBadgeRecord = createMasteryBadgeRecord(
      params.sound,
      entryStat,
      progress.masteryBadges?.[params.sound] || progress.masteryBadges?.[params.sound.toUpperCase()]
    );
    const resolvedBadgeRecord: MasteryBadgeRecord = {
      ...entryBadgeRecord,
      badgeCode: params.badgeCode || entryBadgeRecord.badgeCode,
      awardedAt: params.dateIso || entryBadgeRecord.awardedAt,
    };
    const resolvedAccuracy = entryStat?.accuracy || resolvedBadgeRecord.accuracy || 100;
    const resolvedStars = Math.max(entryProg.totalEarnedStars, maxStars);
    const resolvedLevels = TOTAL_PRONUNCIATION_LEVELS;

    const payload: BadgeSharePayload = {
      audience: shareAudience,
      lang,
      studentName,
      grade,
      sound: params.sound,
      soundTitle: params.soundTitle,
      accuracy: resolvedAccuracy,
      totalStars: resolvedStars,
      maxStars,
      completedLevels: resolvedLevels,
      totalLevels: TOTAL_PRONUNCIATION_LEVELS,
      badgeCode: resolvedBadgeRecord.badgeCode,
      dateIso: resolvedBadgeRecord.awardedAt,
      masteredCount,
      totalSoundsCount: targetSoundsMeta.length,
      greetingSnippet: params.messageText || null,
    };

    const pngParams: BadgePngParams = {
      studentName,
      grade,
      sound: params.sound,
      soundTitle: params.soundTitle,
      badgeRecord: resolvedBadgeRecord,
      masteredCount,
      totalSoundsCount: targetSoundsMeta.length,
      lang,
    };

    const message = buildNotiqUstasiShareMessage(payload);
    return {
      payload,
      pngParams,
      message,
      telegramUrl: buildTelegramShareUrl(message),
      whatsappUrl: buildWhatsAppShareUrl(message),
    };
  };

  const currentBadgeShare = buildShareContextForSound({
    sound: normalizedSound,
    soundTitle: soundMeta.title,
    badgeCode: badgeRecord.badgeCode,
    dateIso: badgeRecord.awardedAt,
    messageText: greetingPayload?.messageText || currentHistoryRecord?.messageText || null,
  });

  const handleMessengerShareClick = (
    targetSound: string,
    pngParams: BadgePngParams,
    platformLabel: 'Telegram' | 'WhatsApp'
  ) => {
    if (includePngOnMessenger) {
      downloadDigitalBadgePng(pngParams);
      showShareNotice(targetSound, shareCopy.messengerWithPngNotice(platformLabel));
    } else {
      showShareNotice(targetSound, shareCopy.messengerTextOnlyNotice(platformLabel));
    }
  };

  const handleShareWithPng = async (payload: BadgeSharePayload, pngParams: BadgePngParams) => {
    if (isSharingSound) return;
    setIsSharingSound(payload.sound);
    try {
      const mode = await shareBadgeWithPngImage(payload, pngParams);
      if (mode === 'native') {
        showShareNotice(payload.sound, shareCopy.nativeSharedNotice);
      } else if (mode === 'download_and_copy') {
        showShareNotice(payload.sound, shareCopy.fallbackDownloadCopyNotice);
      }
    } finally {
      setIsSharingSound(null);
    }
  };

  const handleDownloadBadge = () => {
    downloadDigitalBadgePng({
      studentName,
      grade,
      sound: normalizedSound,
      soundTitle: soundMeta.title,
      badgeRecord,
      masteredCount,
      totalSoundsCount: targetSoundsMeta.length,
      lang,
    });
    setDownloadedNotice(true);
    window.setTimeout(() => setDownloadedNotice(false), 3000);
  };

  return (
    <div
      id="notiq-ustasi-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-mastery-overlay overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notiq-ustasi-modal-title"
      onClick={handleCloseModal}
    >
      <div
        id="notiq-ustasi-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto my-auto rounded-3xl bg-slate-900 text-white border border-amber-400/40 shadow-2xl animate-mastery-card"
      >
        {/* Subtle warm radial glow behind medallion */}
        <div
          aria-hidden="true"
          className="absolute -top-28 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-amber-400/20 blur-3xl pointer-events-none"
        />

        {/* Accessible Close Button */}
        <button
          type="button"
          id="close-notiq-ustasi-modal-btn"
          onClick={handleCloseModal}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          aria-label="Oynani yopish"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Segmented Tab Switcher: Joriy nishon / Tabriklar tarixi / Saralangan tabriklar */}
        <div className="relative z-10 pt-4 px-5 sm:px-7 pr-16">
          <div
            role="tablist"
            aria-label="Notiq Ustasi bo‘limlari"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-800/90 border border-white/10 max-w-full"
          >
            <button
              type="button"
              role="tab"
              id="notiq-ustasi-tab-badge"
              aria-selected={activeTab === 'badge'}
              aria-controls="notiq-ustasi-panel-badge"
              onClick={() => setActiveTab('badge')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                activeTab === 'badge'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>Joriy nishon</span>
            </button>

            <button
              type="button"
              role="tab"
              id="notiq-ustasi-tab-history"
              aria-selected={activeTab === 'history'}
              aria-controls="notiq-ustasi-panel-history"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                activeTab === 'history'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <History className="w-3.5 h-3.5 shrink-0" />
              <span>Tabriklar tarixi</span>
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                  activeTab === 'history'
                    ? 'bg-slate-950/15 text-slate-950'
                    : 'bg-white/10 text-amber-300'
                }`}
              >
                {historyEntries.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              id="notiq-ustasi-tab-favorites"
              aria-selected={activeTab === 'favorites'}
              aria-controls="notiq-ustasi-panel-favorites"
              onClick={() => setActiveTab('favorites')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                activeTab === 'favorites'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 shrink-0 ${
                  activeTab === 'favorites'
                    ? 'text-rose-700 fill-rose-600'
                    : favoriteEntries.length > 0
                    ? 'text-rose-400 fill-rose-500'
                    : 'text-slate-300'
                }`}
              />
              <span>Saralangan tabriklar</span>
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                  activeTab === 'favorites'
                    ? 'bg-slate-950/15 text-slate-950'
                    : favoriteEntries.length > 0
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {favoriteEntries.length}
              </span>
            </button>
          </div>
        </div>

        {activeTab === 'badge' ? (
          <div id="notiq-ustasi-panel-badge" role="tabpanel" aria-labelledby="notiq-ustasi-tab-badge">
        {/* Top Showcase Area with Animated Digital Medallion */}
        <div className="relative pt-4 pb-5 px-6 sm:px-8 text-center">
          {/* Clean unboxed editorial kicker (no pill clutter) */}
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-300 tracking-wide">
            <span>Raqamli nishon</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">8/8 bosqich yakunlandi</span>
            {isAllSixMastered && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300">Oliy unvon</span>
              </>
            )}
          </div>

          {/* Animated SVG Digital Medallion Crest */}
          <div className="relative mx-auto my-4 w-52 h-52 flex items-center justify-center select-none">
            {/* Rotating golden sun-rays halo */}
            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              className="absolute inset-0 w-full h-full animate-mastery-rays pointer-events-none opacity-80"
            >
              <g transform="translate(120,120)">
                {Array.from({ length: 16 }).map((_, idx) => (
                  <polygon
                    key={idx}
                    points="0,-116 7,-66 -7,-66"
                    fill={idx % 2 === 0 ? 'rgba(251,191,36,0.28)' : 'rgba(253,224,71,0.12)'}
                    transform={`rotate(${idx * 22.5})`}
                  />
                ))}
              </g>
            </svg>

            {/* Expanding golden halo, shockwave ring & flying star particles on reveal/replay */}
            <div
              key={`mastery-burst-${replayBurstKey}`}
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div className="w-48 h-48 rounded-full bg-radial from-amber-300/45 via-yellow-200/20 to-transparent animate-celebration-halo" />
              <div className="absolute w-36 h-36 rounded-full border-2 border-amber-300/80 animate-celebration-ripple" />
              {MASTERY_STAR_BURST_PARTICLES.map((p) => (
                <span
                  key={p.id}
                  className="absolute animate-star-flight"
                  style={
                    {
                      '--tx': `${p.tx}px`,
                      '--apex-y': `${p.apexY}px`,
                      '--drop-y': `${p.dropY}px`,
                      '--rot': `${p.rot}deg`,
                      '--delay': `${p.delayMs}ms`,
                    } as React.CSSProperties
                  }
                >
                  <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
                    <path d="M12 2l2.92 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 7.08-1.01L12 2z" />
                  </svg>
                </span>
              ))}
            </div>

            {/* Twinkling orbital golden star glints */}
            {MASTERY_ORBIT_GLINTS.map((g) => (
              <span
                key={g.id}
                aria-hidden="true"
                className={`absolute pointer-events-none animate-star-twinkle ${g.className}`}
                style={{ '--delay': g.delay } as React.CSSProperties}
              >
                <svg width={g.size} height={g.size} viewBox="0 0 24 24" fill="#fde047">
                  <path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4L12 1z" />
                </svg>
              </span>
            ))}

            {/* Dropping + floating sculpted medallion */}
            <div key={`crest-${replayBurstKey}`} className="relative z-10 w-44 h-44 animate-mastery-crest">
              <div className="relative w-full h-full animate-mastery-float overflow-hidden rounded-full">
                <svg
                  viewBox="0 0 220 220"
                  className="w-full h-full drop-shadow-[0_14px_24px_rgba(245,158,11,0.38)]"
                  role="img"
                  aria-label={`Notiq Ustasi — ${normalizedSound} tovushi raqamli nishoni`}
                >
                  <defs>
                    <linearGradient id="nuGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="38%" stopColor="#f59e0b" />
                      <stop offset="72%" stopColor="#b45309" />
                      <stop offset="100%" stopColor="#fde047" />
                    </linearGradient>
                    <radialGradient id="nuRoyalCore" cx="50%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#4338ca" />
                      <stop offset="65%" stopColor="#1e1b4b" />
                      <stop offset="100%" stopColor="#0f172a" />
                    </radialGradient>
                    <linearGradient id="nuRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#d97706" />
                      <stop offset="50%" stopColor="#fde047" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                  </defs>

                  {/* Scalloped 16-point gold seal outer perimeter */}
                  <g transform="translate(110,104)">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <circle
                        key={i}
                        cx={Math.cos((i * Math.PI * 2) / 16) * 82}
                        cy={Math.sin((i * Math.PI * 2) / 16) * 82}
                        r="14"
                        fill="url(#nuGoldRim)"
                      />
                    ))}
                  </g>

                  {/* Main golden ring & royal indigo enamel center */}
                  <circle cx="110" cy="104" r="82" fill="url(#nuGoldRim)" />
                  <circle cx="110" cy="104" r="72" fill="url(#nuRoyalCore)" />
                  <circle
                    cx="110"
                    cy="104"
                    r="64"
                    fill="none"
                    stroke="rgba(253,224,71,0.55)"
                    strokeWidth="1.75"
                    strokeDasharray="3 4"
                  />

                  {/* Crown glyph at top of inner medallion */}
                  <path
                    d="M95 56 L100 44 L110 51 L120 44 L125 56 Z"
                    fill="#fde047"
                    stroke="#92400e"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />

                  {/* 8 perimeter mastery stars (4 left, 4 right) */}
                  {[-145, -122, -98, -75, -15, 8, 32, 55].map((deg, idx) => {
                    const rad = ((deg - 90) * Math.PI) / 180;
                    const x = 110 + Math.cos(rad) * 55;
                    const y = 104 + Math.sin(rad) * 55;
                    return (
                      <circle
                        key={idx}
                        cx={x}
                        cy={y}
                        r="2.8"
                        fill="#fde047"
                      />
                    );
                  })}

                  {/* Prominent embossed sound letter */}
                  <text
                    x="110"
                    y="124"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontWeight="900"
                    fontSize={normalizedSound.length > 1 ? '48' : '58'}
                    fontFamily="'Comfortaa', 'Plus Jakarta Sans', sans-serif"
                  >
                    {normalizedSound}
                  </text>

                  {/* Lower golden ribbon banner */}
                  <rect
                    x="28"
                    y="156"
                    width="164"
                    height="32"
                    rx="10"
                    fill="url(#nuRibbon)"
                    stroke="#fef9c3"
                    strokeWidth="2"
                  />
                  <text
                    x="110"
                    y="177"
                    textAnchor="middle"
                    fill="#451a03"
                    fontWeight="900"
                    fontSize="13.5"
                    letterSpacing="1.2"
                    fontFamily="'Plus Jakarta Sans', sans-serif"
                  >
                    NOTIQ USTASI
                  </text>
                </svg>

                {/* Glossy animated diagonal sheen sweep */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-mastery-sheen"
                />
              </div>
            </div>
          </div>

          {/* Primary Headline & Recipient Dedication */}
          <h2
            id="notiq-ustasi-modal-title"
            className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight text-balance"
          >
            Notiq Ustasi — «{normalizedSound}» tovushi
          </h2>

          <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
            Ofarin, <strong className="text-amber-300">{studentName}</strong>! Siz{' '}
            <strong className="text-white">{soundMeta.title}</strong> bo‘yicha 1-bosqichdan
            8-bosqichgacha barcha mashqlarni muvaffaqiyatli yakunladingiz.
          </p>

          {/* Gemini AI Sound-Specific Auto-Play Voice Congratulation Panel */}
          <div
            id="notiq-ustasi-ai-voice-panel"
            className="mt-4 rounded-2xl bg-slate-800/80 border border-amber-400/30 px-4 py-3.5 text-left shadow-inner"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-3">
              {/* Live Audio Waveform Indicator + Status Label */}
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  aria-hidden="true"
                  className="flex items-center gap-0.5 h-5 shrink-0"
                >
                  {[
                    { cls: 'animate-mastery-wave-1', h: 'h-3' },
                    { cls: 'animate-mastery-wave-2', h: 'h-5' },
                    { cls: 'animate-mastery-wave-3', h: 'h-4' },
                    { cls: 'animate-mastery-wave-4', h: 'h-5' },
                    { cls: 'animate-mastery-wave-5', h: 'h-3.5' },
                    { cls: 'animate-mastery-wave-6', h: 'h-4' },
                  ].map((bar, idx) => (
                    <span
                      key={idx}
                      className={`w-1 rounded-full origin-center transition-colors ${bar.h} ${
                        voiceStatus === 'playing'
                          ? `bg-amber-400 ${bar.cls}`
                          : voiceStatus === 'loading'
                          ? 'bg-amber-300/60 animate-pulse'
                          : voiceStatus === 'error'
                          ? 'bg-rose-400/70 scale-y-50'
                          : 'bg-amber-300/50 scale-y-50'
                      }`}
                    />
                  ))}
                </div>

                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-300 truncate">
                    {voiceStatus === 'loading' && 'AI ovozli tabrik tayyorlanmoqda...'}
                    {voiceStatus === 'playing' && `«${normalizedSound}» tovushi uchun AI tabrik ijro etilmoqda`}
                    {voiceStatus === 'autoplay_blocked' && 'Tabrik tayyor — tinglash uchun bosing'}
                    {voiceStatus === 'error' && 'Audio tabrikda uzilish yuz berdi'}
                    {(voiceStatus === 'ready' || voiceStatus === 'idle') &&
                      `«${normalizedSound}» tovushi · AI ovozli tabrik`}
                  </div>
                </div>
              </div>

              {/* Contextual Play / Stop / Replay / Retry + WAV Download Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                {voiceStatus === 'loading' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200/80 shrink-0">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Yuklanmoqda</span>
                  </span>
                ) : voiceStatus === 'error' ? (
                  <button
                    type="button"
                    id="notiq-ustasi-voice-retry-btn"
                    onClick={handleRetryGreeting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Qayta urinish</span>
                  </button>
                ) : voiceStatus === 'playing' ? (
                  <button
                    type="button"
                    id="notiq-ustasi-voice-stop-btn"
                    onClick={handleToggleVoicePlayback}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 font-bold text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    <span>To‘xtatish</span>
                  </button>
                ) : voiceStatus === 'autoplay_blocked' ? (
                  <button
                    type="button"
                    id="notiq-ustasi-voice-unlock-btn"
                    onClick={handleToggleVoicePlayback}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Tabrikni tinglash</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    id="notiq-ustasi-voice-replay-btn"
                    onClick={handleToggleVoicePlayback}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 border border-amber-300/40 font-bold text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    {greetingPayload ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Qayta eshitish</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Tinglash</span>
                      </>
                    )}
                  </button>
                )}

                {voiceStatus !== 'loading' && (greetingPayload?.messageText || currentHistoryRecord?.messageText) && (
                  <button
                    type="button"
                    id="notiq-ustasi-voice-download-btn"
                    disabled={downloadingSound === normalizedSound}
                    onClick={() =>
                      void handleDownloadAudioForEntry(
                        {
                          sound: normalizedSound,
                          soundTitle: soundMeta.title,
                          messageText:
                            greetingPayload?.messageText ||
                            currentHistoryRecord?.messageText ||
                            null,
                          dateIso:
                            currentHistoryRecord?.createdAt ||
                            badgeRecord.awardedAt,
                          badgeCode: badgeRecord.badgeCode,
                          isCurrentSound: true,
                          isFavorite: currentIsFavorite,
                          favoritedAt: currentHistoryRecord?.favoritedAt,
                        },
                        'badge'
                      )
                    }
                    title="Audio tabrikni WAV formatda yuklab olish"
                    aria-label={`«${normalizedSound}» tovushi audio tabrigini WAV formatda yuklab olish`}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-xl border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                      downloadedAudioSound === normalizedSound
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                        : downloadingSound === normalizedSound
                        ? 'bg-amber-400/20 text-amber-200 border-amber-300/40 cursor-wait'
                        : 'bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white border-white/15'
                    }`}
                  >
                    {downloadingSound === normalizedSound ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : downloadedAudioSound === normalizedSound ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}

                {voiceStatus !== 'loading' && onToggleFavoriteCongrats && (
                  <button
                    type="button"
                    id="notiq-ustasi-voice-favorite-btn"
                    aria-pressed={currentIsFavorite}
                    onClick={() =>
                      handleToggleFavorite({
                        sound: normalizedSound,
                        soundTitle: soundMeta.title,
                        messageText:
                          greetingPayload?.messageText ||
                          currentHistoryRecord?.messageText ||
                          null,
                        badgeCode: badgeRecord.badgeCode,
                        dateIso:
                          currentHistoryRecord?.createdAt ||
                          badgeRecord.awardedAt,
                      })
                    }
                    title={
                      currentIsFavorite
                        ? 'Sevimlilardan olib tashlash'
                        : 'Sevimlilarga qo‘shish'
                    }
                    aria-label={
                      currentIsFavorite
                        ? `«${normalizedSound}» tovushi tabrigini sevimlilardan olib tashlash`
                        : `«${normalizedSound}» tovushi tabrigini sevimlilarga qo‘shish`
                    }
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-xl border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                      currentIsFavorite
                        ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border-rose-400/45'
                        : 'bg-white/10 hover:bg-white/20 text-slate-200 hover:text-rose-300 border-white/15'
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 transition-transform ${
                        currentIsFavorite ? 'fill-rose-500 text-rose-400 scale-105' : ''
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Generated Congratulation Text Card Body */}
            <div className="mt-2.5 pt-2.5 border-t border-white/10">
              {voiceStatus === 'loading' && !greetingPayload ? (
                <div className="space-y-1.5">
                  <div className="h-3 w-11/12 rounded bg-white/10 animate-pulse" />
                  <div className="h-3 w-4/5 rounded bg-white/10 animate-pulse" />
                </div>
              ) : voiceStatus === 'error' ? (
                <div className="flex items-start gap-2 text-xs text-rose-200 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                  <span>{voiceError || 'Audio tabrikni yuklab bo‘lmadi. Qayta urinib ko‘ring.'}</span>
                </div>
              ) : greetingPayload?.messageText ? (
                <p
                  id="notiq-ustasi-ai-greeting-text"
                  className="text-sm text-slate-100 leading-relaxed"
                >
                  «{renderHighlightedGreeting(greetingPayload.messageText)}»
                </p>
              ) : (
                <p className="text-xs text-slate-300 leading-relaxed">
                  «<strong className="text-amber-300 font-bold">Tabriklaymiz, sen haqiqiy notiqsan!</strong>» — «{normalizedSound}» tovushi bo‘yicha shaxsiy audio tabrik tayyorlanmoqda.
                </p>
              )}

              {downloadedAudioSound === normalizedSound && (
                <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Notiq-Ustasi-{normalizedSound}-{formatDateForFilename(progress.masteryCongratsHistory?.[normalizedSound]?.createdAt || badgeRecord.awardedAt)}.wav saqlandi!
                  </span>
                </div>
              )}

              {voiceError && voiceStatus !== 'error' && (
                <div className="mt-2 flex items-start gap-1.5 text-xs text-rose-200 leading-relaxed">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                  <span>{voiceError}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Lower Details & Actions Panel */}
        <div className="bg-white text-slate-900 px-6 sm:px-8 py-6 space-y-5">
          {/* 3-Column Tabular Metrics Strip */}
          <div className="grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 rounded-2xl py-3.5 bg-slate-50/70">
            <div className="text-center px-2">
              <div className="font-display font-black text-lg sm:text-xl text-slate-900 tabular-nums">
                {TOTAL_PRONUNCIATION_LEVELS}/{TOTAL_PRONUNCIATION_LEVELS}
              </div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">Bosqich</div>
            </div>
            <div className="text-center px-2">
              <div className="font-display font-black text-lg sm:text-xl text-amber-600 tabular-nums inline-flex items-center justify-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                <span>
                  {Math.max(soundProg.totalEarnedStars, maxStars)}/{maxStars}
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">Yulduz</div>
            </div>
            <div className="text-center px-2">
              <div className="font-display font-black text-lg sm:text-xl text-emerald-700 tabular-nums">
                {accuracy}%
              </div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">Aniqlik</div>
            </div>
          </div>

          {/* Clean Digital Certificate Metadata Line */}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-500 font-medium">
            <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
              <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{grade}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              ID: {badgeRecord.badgeCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatUzbekDate(badgeRecord.awardedAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-indigo-700 font-semibold">
              {masteredCount}/{targetSoundsMeta.length} tovush ustasi
            </span>
          </div>

          {/* Download feedback message */}
          {downloadedNotice && (
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Raqamli nishon PNG formatda saqlandi!</span>
            </div>
          )}

          {/* Direct WhatsApp / Telegram / PNG Badge Sharing */}
          <div
            id="notiq-ustasi-share-section"
            className="rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <Share2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{shareCopy.sectionTitle}</span>
              </div>

              <div
                role="group"
                aria-label={shareCopy.recipientLabel}
                className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-0.5 shadow-2xs"
              >
                <button
                  type="button"
                  id="notiq-ustasi-audience-parent-btn"
                  aria-pressed={shareAudience === 'parent'}
                  onClick={() => setShareAudience('parent')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    shareAudience === 'parent'
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-3 h-3 shrink-0" />
                  <span>{shareCopy.audienceParent}</span>
                </button>
                <button
                  type="button"
                  id="notiq-ustasi-audience-teacher-btn"
                  aria-pressed={shareAudience === 'teacher'}
                  onClick={() => setShareAudience('teacher')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    shareAudience === 'teacher'
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3 h-3 shrink-0" />
                  <span>{shareCopy.audienceTeacher}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <a
                id="notiq-ustasi-share-telegram-link"
                href={currentBadgeShare.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  handleMessengerShareClick(
                    normalizedSound,
                    currentBadgeShare.pngParams,
                    'Telegram'
                  )
                }
                className="min-h-[40px] py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>{shareCopy.telegram}</span>
              </a>

              <a
                id="notiq-ustasi-share-whatsapp-link"
                href={currentBadgeShare.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  handleMessengerShareClick(
                    normalizedSound,
                    currentBadgeShare.pngParams,
                    'WhatsApp'
                  )
                }
                className="min-h-[40px] py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{shareCopy.whatsapp}</span>
              </a>

              <button
                type="button"
                id="notiq-ustasi-share-png-btn"
                disabled={isSharingSound === normalizedSound}
                onClick={() =>
                  void handleShareWithPng(
                    currentBadgeShare.payload,
                    currentBadgeShare.pngParams
                  )
                }
                className="min-h-[40px] py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 focus-visible:ring-offset-1"
              >
                {isSharingSound === normalizedSound ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>{shareCopy.preparingPng}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                    <span>{shareCopy.shareWithPng}</span>
                  </>
                )}
              </button>
            </div>

            <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                id="notiq-ustasi-auto-save-png-checkbox"
                checked={includePngOnMessenger}
                onChange={(e) => setIncludePngOnMessenger(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span>{shareCopy.autoSavePngLabel}</span>
            </label>

            {shareNotice?.sound === normalizedSound && (
              <div
                role="status"
                className="flex items-start gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{shareNotice.text}</span>
              </div>
            )}
          </div>

          {/* Primary & Secondary Action Controls */}
          <div className="space-y-2.5 pt-1">
            {nextUnmasteredMeta && onStartNextSound ? (
              <button
                type="button"
                id="notiq-ustasi-next-sound-btn"
                onClick={() => {
                  clearPendingAudioWork();
                  onStartNextSound(nextUnmasteredMeta.sound);
                }}
                className="w-full min-h-[44px] py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <span>Keyingi «{nextUnmasteredMeta.sound}» tovushini boshlash</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                id="notiq-ustasi-continue-btn"
                onClick={handleCloseModal}
                className="w-full min-h-[44px] py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <span>Ajoyib, davom ettiraman!</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                id="notiq-ustasi-download-btn"
                onClick={handleDownloadBadge}
                className="min-h-[40px] py-2.5 px-3.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Yuklab olish</span>
              </button>

              <button
                type="button"
                id="notiq-ustasi-celebrate-btn"
                onClick={handleCelebrateAgain}
                className="min-h-[40px] py-2.5 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <PartyPopper className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                <span>Qayta tabrik</span>
              </button>

              {onNavigate ? (
                <button
                  type="button"
                  id="notiq-ustasi-results-btn"
                  onClick={() => {
                    handleCloseModal();
                    onNavigate('natijalar');
                  }}
                  className="min-h-[40px] py-2.5 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <Award className="w-3.5 h-3.5 shrink-0 text-indigo-600" />
                  <span>Yutuqlarim</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="min-h-[40px] py-2.5 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  Yopish
                </button>
              )}
            </div>
          </div>
        </div>
          </div>
        ) : (() => {
          const isFavoritesTab = activeTab === 'favorites';
          const visibleEntries = isFavoritesTab ? favoriteEntries : historyEntries;
          const idPrefix = isFavoritesTab ? 'favorites' : 'history';

          const renderCongratsCard = (entry: HistoryDisplayItem) => {
            const isPlayingThis =
              historyAudioState?.sound === entry.sound &&
              historyAudioState.status === 'playing';
            const isLoadingThis =
              historyAudioState?.sound === entry.sound &&
              historyAudioState.status === 'loading';
            const rowError =
              historyError?.sound === entry.sound ? historyError.message : null;

            return (
              <article
                key={entry.sound}
                id={`congrats-${idPrefix}-item-${entry.sound}`}
                className={`rounded-2xl border p-4 transition-all ${
                  isPlayingThis
                    ? 'border-amber-400 bg-amber-50/60 shadow-sm'
                    : entry.isFavorite && isFavoritesTab
                    ? 'border-rose-200/80 bg-rose-50/30 hover:border-rose-300'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  {/* Sound Crest + Title + Date */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display font-black text-lg shrink-0 border-2 shadow-sm ${
                        isPlayingThis
                          ? 'bg-indigo-700 text-amber-300 border-amber-400'
                          : 'bg-slate-900 text-white border-amber-400/70'
                      }`}
                    >
                      {entry.sound}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-black text-sm text-slate-900 truncate">
                          «{entry.sound}» tovushi
                        </h3>
                        {entry.isCurrentSound && (
                          <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded-md">
                            Joriy
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 font-medium flex-wrap">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{formatUzbekDate(entry.dateIso)}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {entry.badgeCode}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Play / Stop + WAV Download + Favorite Heart Controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isPlayingThis && (
                      <div
                        aria-hidden="true"
                        className="flex items-center gap-0.5 h-4 mr-0.5"
                      >
                        <span className="w-1 h-2.5 rounded-full bg-amber-500 origin-center animate-mastery-wave-1" />
                        <span className="w-1 h-4 rounded-full bg-amber-500 origin-center animate-mastery-wave-2" />
                        <span className="w-1 h-3 rounded-full bg-amber-500 origin-center animate-mastery-wave-3" />
                        <span className="w-1 h-4 rounded-full bg-amber-500 origin-center animate-mastery-wave-4" />
                      </div>
                    )}

                    <button
                      type="button"
                      id={`congrats-${idPrefix}-play-btn-${entry.sound}`}
                      onClick={() => void handleToggleHistoryAudio(entry)}
                      aria-label={
                        isPlayingThis
                          ? `«${entry.sound}» tovushi tabrigini to‘xtatish`
                          : `«${entry.sound}» tovushi tabrigini tinglash`
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                        isPlayingThis
                          ? 'bg-rose-600 hover:bg-rose-700 text-white focus-visible:ring-rose-500'
                          : isLoadingThis
                          ? 'bg-amber-100 text-amber-900 border border-amber-300 focus-visible:ring-amber-400'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white focus-visible:ring-indigo-500'
                      }`}
                    >
                      {isLoadingThis ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                          <span>Yuklanmoqda</span>
                        </>
                      ) : isPlayingThis ? (
                        <>
                          <Square className="w-3 h-3 fill-current shrink-0" />
                          <span>To‘xtatish</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                          <span>Tinglash</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      id={`congrats-${idPrefix}-download-btn-${entry.sound}`}
                      disabled={downloadingSound === entry.sound}
                      onClick={() => void handleDownloadAudioForEntry(entry, 'history')}
                      title={`WAV yuklab olish (Notiq-Ustasi-${entry.sound}-${formatDateForFilename(entry.dateIso)}.wav)`}
                      aria-label={`«${entry.sound}» tovushi audio tabrigini WAV formatda yuklab olish`}
                      className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-xl border font-bold text-xs transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                        downloadedAudioSound === entry.sound
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 focus-visible:ring-emerald-400'
                          : downloadingSound === entry.sound
                          ? 'bg-amber-50 text-amber-800 border-amber-300 cursor-wait focus-visible:ring-amber-400'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300 focus-visible:ring-indigo-400'
                      }`}
                    >
                      {downloadingSound === entry.sound ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      ) : downloadedAudioSound === entry.sound ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Download className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </button>

                    {onToggleFavoriteCongrats && (
                      <button
                        type="button"
                        id={`congrats-${idPrefix}-favorite-btn-${entry.sound}`}
                        aria-pressed={entry.isFavorite}
                        onClick={() => handleToggleFavorite(entry)}
                        title={
                          entry.isFavorite
                            ? 'Sevimlilardan olib tashlash'
                            : 'Sevimlilarga qo‘shish'
                        }
                        aria-label={
                          entry.isFavorite
                            ? `«${entry.sound}» tovushi tabrigini sevimlilardan olib tashlash`
                            : `«${entry.sound}» tovushi tabrigini sevimlilarga qo‘shish`
                        }
                        className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${
                          entry.isFavorite
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
                            : 'bg-white hover:bg-rose-50/70 text-slate-400 hover:text-rose-500 border-slate-200 hover:border-rose-200'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                            entry.isFavorite ? 'fill-rose-500 text-rose-500 scale-105' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </div>

                {/* Greeting Text Body */}
                <div className="mt-3 pt-3 border-t border-slate-200/80">
                  {entry.messageText ? (
                    <p className="text-sm text-slate-700 leading-relaxed">
                      «{renderHighlightedGreeting(entry.messageText, 'light')}»
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Ushbu tovush 8/8 bosqichda muvaffaqiyatli yakunlangan. «Tinglash» tugmasini bosing — Gemini AI maxsus ovozli tabrik yaratib tarixga saqlaydi.
                    </p>
                  )}

                  {downloadedAudioSound === entry.sound && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Notiq-Ustasi-{entry.sound}-{formatDateForFilename(entry.dateIso)}.wav yuklab olindi!
                      </span>
                    </div>
                  )}

                  {rowError && (
                    <div className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{rowError}</span>
                    </div>
                  )}

                  {/* Per-Sound Direct Messenger & PNG Sharing Row */}
                  {(() => {
                    const entryShare = buildShareContextForSound({
                      sound: entry.sound,
                      soundTitle: entry.soundTitle,
                      badgeCode: entry.badgeCode,
                      dateIso: entry.dateIso,
                      messageText: entry.messageText,
                    });
                    const isSharingEntry = isSharingSound === entry.sound;
                    const entryNotice =
                      shareNotice?.sound === entry.sound ? shareNotice.text : null;

                    return (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                            <Share2 className="w-3 h-3 text-indigo-500 shrink-0" />
                            <span>{shareCopy.historyShareLabel}</span>
                          </span>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <a
                              id={`congrats-${idPrefix}-share-telegram-${entry.sound}`}
                              href={entryShare.telegramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                handleMessengerShareClick(
                                  entry.sound,
                                  entryShare.pngParams,
                                  'Telegram'
                                )
                              }
                              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                            >
                              <Send className="w-3 h-3 shrink-0" />
                              <span>{shareCopy.telegram}</span>
                            </a>

                            <a
                              id={`congrats-${idPrefix}-share-whatsapp-${entry.sound}`}
                              href={entryShare.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                handleMessengerShareClick(
                                  entry.sound,
                                  entryShare.pngParams,
                                  'WhatsApp'
                                )
                              }
                              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            >
                              <MessageCircle className="w-3 h-3 shrink-0" />
                              <span>{shareCopy.whatsapp}</span>
                            </a>

                            <button
                              type="button"
                              id={`congrats-${idPrefix}-share-png-${entry.sound}`}
                              disabled={isSharingEntry}
                              onClick={() =>
                                void handleShareWithPng(
                                  entryShare.payload,
                                  entryShare.pngParams
                                )
                              }
                              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600"
                            >
                              {isSharingEntry ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                                  <span>{shareCopy.preparingPng}</span>
                                </>
                              ) : (
                                <>
                                  <Share2 className="w-3 h-3 shrink-0 text-amber-300" />
                                  <span>{shareCopy.shareWithPngShort}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {entryNotice && (
                          <div
                            role="status"
                            className="flex items-start gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600" />
                            <span>{entryNotice}</span>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </article>
            );
          };

          return (
            <div
              id={isFavoritesTab ? 'notiq-ustasi-panel-favorites' : 'notiq-ustasi-panel-history'}
              role="tabpanel"
              aria-labelledby={
                isFavoritesTab ? 'notiq-ustasi-tab-favorites' : 'notiq-ustasi-tab-history'
              }
            >
              {/* Tab Dark Header */}
              <div className="relative pt-4 pb-5 px-6 sm:px-8">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2
                      id={
                        isFavoritesTab
                          ? 'notiq-ustasi-favorites-title'
                          : 'notiq-ustasi-history-title'
                      }
                      className="font-display font-black text-xl sm:text-2xl text-white tracking-tight flex items-center gap-2"
                    >
                      {isFavoritesTab && (
                        <Heart className="w-5 h-5 text-rose-400 fill-rose-500 shrink-0" />
                      )}
                      <span>
                        {isFavoritesTab ? 'Saralangan tabriklar' : 'Tabriklar tarixi'}
                      </span>
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {isFavoritesTab
                        ? 'Sevimli sifatida belgilangan audio tabriklaringiz'
                        : 'O‘zlashtirilgan tovushlar uchun saqlangan Gemini AI ovozli tabriklari'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-display font-black text-lg tabular-nums ${
                        isFavoritesTab ? 'text-rose-300' : 'text-amber-300'
                      }`}
                    >
                      {isFavoritesTab
                        ? favoriteEntries.length
                        : `${historyEntries.length}/${targetSoundsMeta.length}`}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400">
                      {isFavoritesTab ? 'saralangan' : 'tovush'}
                    </div>
                  </div>
                </div>
              </div>

              {/* White List Body */}
              <div className="bg-white text-slate-900 px-5 sm:px-7 py-5 space-y-4">
                {visibleEntries.length === 0 ? (
                  isFavoritesTab ? (
                    <div
                      id="notiq-ustasi-favorites-empty"
                      className="rounded-2xl border border-dashed border-rose-200 bg-rose-50/40 px-5 py-8 text-center"
                    >
                      <Heart className="w-8 h-8 text-rose-400 mx-auto mb-2.5" />
                      <p className="text-sm font-bold text-slate-800">
                        Hali saralangan tabriklar yo‘q
                      </p>
                      <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                        Yoqtirgan audio tabriklaringizni yurakcha tugmasi bilan belgilang — ular qayta tinglash va yuklab olish uchun shu yerda jamlanadi.
                      </p>
                      <button
                        type="button"
                        id="notiq-ustasi-go-to-history-btn"
                        onClick={() => setActiveTab('history')}
                        className="mt-4 inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        <History className="w-3.5 h-3.5 shrink-0" />
                        <span>Tabriklar tarixiga o‘tish</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
                      <History className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
                      <p className="text-sm font-bold text-slate-800">
                        Hali saqlangan tabriklar yo‘q
                      </p>
                      <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                        Har bir tovushning 8/8 bosqichini yakunlaganingizda olingan AI ovozli tabriklar shu yerda saqlanadi.
                      </p>
                    </div>
                  )
                ) : (
                  <>
                    {/* Shared Recipient Selector for History & Favorites Cards */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Share2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{shareCopy.recipientLabel}</span>
                      </span>

                      <div
                        role="group"
                        aria-label={shareCopy.recipientLabel}
                        className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 shadow-2xs"
                      >
                        <button
                          type="button"
                          id={`notiq-ustasi-${idPrefix}-audience-parent-btn`}
                          aria-pressed={shareAudience === 'parent'}
                          onClick={() => setShareAudience('parent')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            shareAudience === 'parent'
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Users className="w-3 h-3 shrink-0" />
                          <span>{shareCopy.audienceParent}</span>
                        </button>
                        <button
                          type="button"
                          id={`notiq-ustasi-${idPrefix}-audience-teacher-btn`}
                          aria-pressed={shareAudience === 'teacher'}
                          onClick={() => setShareAudience('teacher')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            shareAudience === 'teacher'
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <GraduationCap className="w-3 h-3 shrink-0" />
                          <span>{shareCopy.audienceTeacher}</span>
                        </button>
                      </div>
                    </div>

                    <div
                      id={
                        isFavoritesTab
                          ? 'notiq-ustasi-favorites-list'
                          : 'notiq-ustasi-history-list'
                      }
                      className="max-h-[390px] overflow-y-auto space-y-3 pr-1"
                    >
                      {visibleEntries.map(renderCongratsCard)}
                    </div>
                  </>
                )}

                {/* Footer Controls */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    id={`notiq-ustasi-${idPrefix}-back-to-badge-btn`}
                    onClick={() => setActiveTab('badge')}
                    className="min-h-[42px] py-2.5 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Joriy nishonga qaytish</span>
                  </button>

                  <button
                    type="button"
                    id={`notiq-ustasi-${idPrefix}-close-btn`}
                    onClick={handleCloseModal}
                    className="min-h-[42px] py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600"
                  >
                    Yopish
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
