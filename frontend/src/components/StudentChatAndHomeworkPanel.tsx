'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Send,
  Star,
  MessageSquare,
  ClipboardCheck,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Volume2,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import {
  Assignment,
  ChatAttachmentRecord,
  ChatMessageRecord,
  HomeworkSubmission,
  UserRole,
} from '../types';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import {
  fetchHomeworkSubmissionsApi,
  fetchStudentChatApi,
  getInMemoryAccessToken,
  reviewHomeworkSubmissionApi,
  sendStudentChatMessageApi,
  submitHomeworkAudioApi,
  uploadChatAttachmentApi,
} from '../services/authApi';
import { realtimeClient } from '../services/realtimeClient';
import {
  ChatAttachmentPicker,
  ChatImageLightbox,
  ChatMessageAttachments,
  PendingAttachmentBar,
  type PendingChatAttachment,
} from './ChatAttachmentPrimitives';
import {
  getAttachmentUiCopy,
  MAX_CHAT_ATTACHMENTS_PER_MESSAGE,
  validateClientAttachmentFile,
} from '../utils/chatAttachments';

interface StudentChatAndHomeworkPanelProps {
  studentId: string;
  studentName: string;
  viewerRole: UserRole;
  assignments: Assignment[];
  onRefreshData?: () => void;
  isBackendStudent?: boolean;
  defaultTab?: 'homework' | 'chat';
}

const MAX_RECORD_SECONDS = 45;

const COPY: Record<
  AppLanguage,
  {
    panelTitle: string;
    tabHomework: string;
    tabChat: string;
    refresh: string;
    demoNote: string;
    noAssignments: string;
    recordVoice: string;
    stopRecording: string;
    recordingSec: string;
    notePlaceholder: string;
    submitAudioBtn: string;
    submittedBadge: string;
    reviewedBadge: string;
    pendingBadge: string;
    studentVoiceLabel: string;
    teacherFeedbackLabel: string;
    teacherVoiceLabel: string;
    gradeTitle: string;
    commentPlaceholder: string;
    optionalVoiceReply: string;
    saveReviewBtn: string;
    reviewSaved: string;
    submittedSuccess: string;
    micDenied: string;
    chatEmpty: string;
    chatPlaceholder: string;
    sendBtn: string;
    voiceAttached: string;
    roleTeacher: string;
    roleParent: string;
    roleAdmin: string;
    roleStudent: string;
    duePrefix: string;
    resubmitBtn: string;
    deleteDraft: string;
  }
> = {
  uz: {
    panelTitle: 'Ovozli uyga vazifalar va Logoped chati',
    tabHomework: 'Ovozli uyga vazifalar',
    tabChat: 'Logoped ↔ Ota-ona chati',
    refresh: 'Yangilash',
    demoNote: 'Ovozli uyga vazifa va jonli chat faqat ro‘yxatdan o‘tgan haqiqiy o‘quvchi hisoblari uchun ishlaydi.',
    noAssignments: 'Hozircha biriktirilgan uyga vazifalar yo‘q.',
    recordVoice: 'Ovoz yozish',
    stopRecording: 'To‘xtatish',
    recordingSec: 'Yozilmoqda',
    notePlaceholder: 'Qisqa izoh (ixtiyoriy)...',
    submitAudioBtn: 'Ovozli vazifani yuborish',
    submittedBadge: 'Yuborilgan',
    reviewedBadge: 'Tekshirildi',
    pendingBadge: 'Kutilmoqda',
    studentVoiceLabel: 'O‘quvchi ovozli javobi',
    teacherFeedbackLabel: 'Logoped bahosi va izohi',
    teacherVoiceLabel: 'Logoped ovozli tavsiyasi',
    gradeTitle: 'Vazifani baholash (1–5 yulduz):',
    commentPlaceholder: 'Talaffuz bo‘yicha qisqa tavsiya yozing...',
    optionalVoiceReply: 'Ovozli javob qo‘shish (ixtiyoriy)',
    saveReviewBtn: 'Bahoni saqlash',
    reviewSaved: 'Baho va izoh saqlandi!',
    submittedSuccess: 'Ovozli javob logopedga yuborildi!',
    micDenied: 'Mikrofonga ruxsat berilmadi yoki brauzer qo‘llab-quvvatlamaydi.',
    chatEmpty: 'Hozircha xabarlar yo‘q. Logoped yoki ota-onaga birinchi xabarni yozing yoki ovozli xabar yuboring.',
    chatPlaceholder: 'Xabar yozing...',
    sendBtn: 'Yuborish',
    voiceAttached: 'Ovozli xabar tayyor',
    roleTeacher: 'Logoped',
    roleParent: 'Ota-ona',
    roleAdmin: 'Admin',
    roleStudent: 'O‘quvchi',
    duePrefix: 'Muddat',
    resubmitBtn: 'Qayta yozib yuborish',
    deleteDraft: 'O‘chirish',
  },
  ru: {
    panelTitle: 'Голосовые домашние задания и чат с логопедом',
    tabHomework: 'Голосовые задания',
    tabChat: 'Чат Логопед ↔ Родитель',
    refresh: 'Обновить',
    demoNote: 'Голосовые задания и живой чат доступны для зарегистрированных реальных учеников.',
    noAssignments: 'Назначенных домашних заданий пока нет.',
    recordVoice: 'Записать голос',
    stopRecording: 'Остановить',
    recordingSec: 'Запись',
    notePlaceholder: 'Короткий комментарий (необязательно)...',
    submitAudioBtn: 'Отправить голосовое задание',
    submittedBadge: 'Отправлено',
    reviewedBadge: 'Проверено',
    pendingBadge: 'Ожидается',
    studentVoiceLabel: 'Голосовой ответ ученика',
    teacherFeedbackLabel: 'Оценка и отзыв логопеда',
    teacherVoiceLabel: 'Голосовая рекомендация логопеда',
    gradeTitle: 'Оценить задание (1–5 звёзд):',
    commentPlaceholder: 'Напишите рекомендацию по произношению...',
    optionalVoiceReply: 'Добавить голосовой ответ (необязательно)',
    saveReviewBtn: 'Сохранить оценку',
    reviewSaved: 'Оценка и отзыв сохранены!',
    submittedSuccess: 'Голосовой ответ отправлен логопеду!',
    micDenied: 'Нет доступа к микрофону или браузер не поддерживает запись.',
    chatEmpty: 'Сообщений пока нет. Напишите первое сообщение или отправьте голосовую заметку.',
    chatPlaceholder: 'Введите сообщение...',
    sendBtn: 'Отправить',
    voiceAttached: 'Голосовое готово',
    roleTeacher: 'Логопед',
    roleParent: 'Родитель',
    roleAdmin: 'Админ',
    roleStudent: 'Ученик',
    duePrefix: 'Срок',
    resubmitBtn: 'Перезаписать и отправить',
    deleteDraft: 'Удалить',
  },
  en: {
    panelTitle: 'Voice Homework Review & Therapist Chat',
    tabHomework: 'Voice Homework',
    tabChat: 'Therapist ↔ Parent Chat',
    refresh: 'Refresh',
    demoNote: 'Voice homework submissions and live chat are enabled for registered student accounts.',
    noAssignments: 'No homework assignments have been assigned yet.',
    recordVoice: 'Record Voice',
    stopRecording: 'Stop',
    recordingSec: 'Recording',
    notePlaceholder: 'Short note (optional)...',
    submitAudioBtn: 'Submit Voice Homework',
    submittedBadge: 'Submitted',
    reviewedBadge: 'Reviewed',
    pendingBadge: 'Pending',
    studentVoiceLabel: 'Student Voice Recording',
    teacherFeedbackLabel: 'Therapist Rating & Feedback',
    teacherVoiceLabel: 'Therapist Voice Note',
    gradeTitle: 'Rate submission (1–5 stars):',
    commentPlaceholder: 'Write pronunciation feedback...',
    optionalVoiceReply: 'Add voice reply (optional)',
    saveReviewBtn: 'Save Review',
    reviewSaved: 'Review saved!',
    submittedSuccess: 'Voice homework sent to the therapist!',
    micDenied: 'Microphone permission was denied or is unsupported in this browser.',
    chatEmpty: 'No messages yet. Start the conversation with text or a short voice note.',
    chatPlaceholder: 'Write a message...',
    sendBtn: 'Send',
    voiceAttached: 'Voice note ready',
    roleTeacher: 'Therapist',
    roleParent: 'Parent',
    roleAdmin: 'Admin',
    roleStudent: 'Student',
    duePrefix: 'Due',
    resubmitBtn: 'Re-record & Submit',
    deleteDraft: 'Remove',
  },
  kaa: {
    panelTitle: 'Даўыслы үй тапсырмалары ҳәм Логопед чаты',
    tabHomework: 'Даўыслы тапсырмалар',
    tabChat: 'Логопед ↔ Ата-ана чаты',
    refresh: 'Жаңалаў',
    demoNote: 'Даўыслы үй тапсырмасы ҳәм жанлы чат тек дизимнен өткен ҳақыйқый оқыўшы есаплары ушын ислейди.',
    noAssignments: 'Ҳәзирше бириктирилген үй тапсырмалары жоқ.',
    recordVoice: 'Даўыс жазыў',
    stopRecording: 'Тоқтатыў',
    recordingSec: 'Жазылмақта',
    notePlaceholder: 'Қысқа түсиник (ықтыярый)...',
    submitAudioBtn: 'Даўыслы тапсырманы жибериў',
    submittedBadge: 'Жиберилген',
    reviewedBadge: 'Тексерилди',
    pendingBadge: 'Күтилмекте',
    studentVoiceLabel: 'Оқыўшы даўыслы жуўабы',
    teacherFeedbackLabel: 'Логопед баҳасы ҳәм пикири',
    teacherVoiceLabel: 'Логопед даўыслы усынысы',
    gradeTitle: 'Тапсырманы баҳалаў (1–5 жулдыз):',
    commentPlaceholder: 'Айтылыў бойынша қысқа усыныс жазың...',
    optionalVoiceReply: 'Даўыслы жуўап қосыў (ықтыярый)',
    saveReviewBtn: 'Баҳаны сақлаў',
    reviewSaved: 'Баҳа ҳәм пикир сақланды!',
    submittedSuccess: 'Даўыслы жуўап логопедке жиберилди!',
    micDenied: 'Микрофонға руқсат берилмеди ямаса браузер қоллап-қуўатламайды.',
    chatEmpty: 'Ҳәзирше хабарлар жоқ. Биринши хабарды жазың ямаса даўыслы хабар жибериң.',
    chatPlaceholder: 'Хабар жазың...',
    sendBtn: 'Жибериў',
    voiceAttached: 'Даўыслы хабар таяр',
    roleTeacher: 'Логопед',
    roleParent: 'Ата-ана',
    roleAdmin: 'Админ',
    roleStudent: 'Оқыўшы',
    duePrefix: 'Мүддет',
    resubmitBtn: 'Қайта жазып жибериў',
    deleteDraft: 'Өшириў',
  },
};

function formatTime(iso?: string | null): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const StudentChatAndHomeworkPanel: React.FC<StudentChatAndHomeworkPanelProps> = ({
  studentId,
  studentName,
  viewerRole,
  assignments,
  onRefreshData,
  isBackendStudent = true,
  defaultTab = 'homework',
}) => {
  const { lang } = useAppLanguage();
  const c = COPY[lang];
  const canUseChat = viewerRole === 'parent' || viewerRole === 'teacher' || viewerRole === 'superadmin';
  const isReviewer = viewerRole === 'teacher' || viewerRole === 'superadmin';

  const [activeTab, setActiveTab] = useState<'homework' | 'chat'>(
    defaultTab === 'chat' && canUseChat ? 'chat' : 'homework'
  );

  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([]);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Recorder state (shared cleanly: target identifies which assignment or chat is recording)
  const [recordTarget, setRecordTarget] = useState<string | null>(null);
  const [recordSec, setRecordSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const recordSecRef = useRef(0);

  // Per-assignment drafts (parent/student audio submission)
  const [draftAudioByAsg, setDraftAudioByAsg] = useState<
    Record<string, { dataUrl: string; durationSec: number }>
  >({});
  const [draftNoteByAsg, setDraftNoteByAsg] = useState<Record<string, string>>({});
  const [submittingAsgId, setSubmittingAsgId] = useState<string | null>(null);

  // Per-assignment teacher review state
  const [reviewScoreByAsg, setReviewScoreByAsg] = useState<Record<string, number>>({});
  const [reviewCommentByAsg, setReviewCommentByAsg] = useState<Record<string, string>>({});
  const [reviewAudioByAsg, setReviewAudioByAsg] = useState<Record<string, string>>({});
  const [reviewingAsgId, setReviewingAsgId] = useState<string | null>(null);

  // Chat composer state
  const [chatInput, setChatInput] = useState('');
  const [chatVoiceDraft, setChatVoiceDraft] = useState<{
    dataUrl: string;
    durationSec: number;
  } | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<PendingChatAttachment[]>([]);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    attachment: ChatAttachmentRecord;
  } | null>(null);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const pendingAttachmentsRef = useRef<PendingChatAttachment[]>([]);

  useEffect(() => {
    pendingAttachmentsRef.current = pendingAttachments;
  }, [pendingAttachments]);

  useEffect(() => {
    return () => {
      pendingAttachmentsRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const hasToken = Boolean(getInMemoryAccessToken());
  const isLiveEnabled = isBackendStudent && hasToken && Boolean(studentId);

  const submissionsByAssignment = useMemo(() => {
    const map = new Map<string, HomeworkSubmission>();
    submissions.forEach((sub) => map.set(sub.assignmentId, sub));
    return map;
  }, [submissions]);

  const stopAnyRecording = useCallback(() => {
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
    setRecordTarget(null);
  }, []);

  useEffect(() => {
    return () => {
      stopAnyRecording();
    };
  }, [stopAnyRecording]);

  const loadCollaborationData = useCallback(async () => {
    if (!isLiveEnabled) {
      setSubmissions([]);
      setMessages([]);
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [subs, chat] = await Promise.all([
        fetchHomeworkSubmissionsApi(studentId),
        canUseChat ? fetchStudentChatApi(studentId, 'teacher_parent') : Promise.resolve([]),
      ]);
      setSubmissions(subs);
      setMessages(chat);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Yuklashda xatolik');
    } finally {
      setIsLoading(false);
    }
  }, [isLiveEnabled, studentId, canUseChat]);

  useEffect(() => {
    loadCollaborationData();
  }, [loadCollaborationData]);

  // Listen to real-time WebSocket updates for chat & voice homework
  useEffect(() => {
    if (!isLiveEnabled) return;
    const unsub = realtimeClient.subscribe((event) => {
      if (
        event.type === 'student:chat_message' &&
        event.studentId === studentId &&
        event.channel === 'teacher_parent'
      ) {
        setMessages((prev) =>
          prev.some((m) => m.id === event.message.id) ? prev : [...prev, event.message]
        );
      } else if (
        (event.type === 'student:homework_submitted' ||
          event.type === 'student:homework_reviewed') &&
        event.studentId === studentId
      ) {
        setSubmissions((prev) => {
          const exists = prev.some((s) => s.assignmentId === event.submission.assignmentId);
          return exists
            ? prev.map((s) =>
                s.assignmentId === event.submission.assignmentId ? event.submission : s
              )
            : [event.submission, ...prev];
        });
      }
    });
    return unsub;
  }, [isLiveEnabled, studentId]);

  const startRecording = async (targetKey: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (recordTarget) {
      stopAnyRecording();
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
      setRecordTarget(targetKey);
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
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          if (!result) return;
          if (targetKey === 'chat') {
            setChatVoiceDraft({ dataUrl: result, durationSec: finalSec });
          } else if (targetKey.startsWith('review:')) {
            const asgId = targetKey.slice('review:'.length);
            setReviewAudioByAsg((prev) => ({ ...prev, [asgId]: result }));
          } else if (targetKey.startsWith('submit:')) {
            const asgId = targetKey.slice('submit:'.length);
            setDraftAudioByAsg((prev) => ({
              ...prev,
              [asgId]: { dataUrl: result, durationSec: finalSec },
            }));
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      timerRef.current = window.setInterval(() => {
        recordSecRef.current += 1;
        setRecordSec(recordSecRef.current);
        if (recordSecRef.current >= MAX_RECORD_SECONDS) {
          stopAnyRecording();
        }
      }, 1000);
    } catch {
      setErrorMsg(c.micDenied);
      stopAnyRecording();
    }
  };

  const handleSubmitVoiceHomework = async (assignmentId: string) => {
    const draft = draftAudioByAsg[assignmentId];
    if (!draft || !isLiveEnabled) return;
    setSubmittingAsgId(assignmentId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const sub = await submitHomeworkAudioApi(studentId, assignmentId, {
        audioDataUrl: draft.dataUrl,
        durationSec: draft.durationSec,
        studentNote: (draftNoteByAsg[assignmentId] || '').trim(),
      });
      setSubmissions((prev) => {
        const exists = prev.some((s) => s.assignmentId === sub.assignmentId);
        return exists
          ? prev.map((s) => (s.assignmentId === sub.assignmentId ? sub : s))
          : [sub, ...prev];
      });
      setDraftAudioByAsg((prev) => {
        const copy = { ...prev };
        delete copy[assignmentId];
        return copy;
      });
      setDraftNoteByAsg((prev) => ({ ...prev, [assignmentId]: '' }));
      setSuccessMsg(c.submittedSuccess);
      onRefreshData?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setSubmittingAsgId(null);
    }
  };

  const handleSaveReview = async (assignmentId: string) => {
    if (!isLiveEnabled) return;
    const score = reviewScoreByAsg[assignmentId] ?? 5;
    const comment = (reviewCommentByAsg[assignmentId] || '').trim();
    const audioUrl = reviewAudioByAsg[assignmentId] || undefined;
    setReviewingAsgId(assignmentId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await reviewHomeworkSubmissionApi(studentId, assignmentId, {
        teacherScore: score,
        teacherComment: comment,
        teacherAudioUrl: audioUrl,
      });
      setSubmissions((prev) => {
        const exists = prev.some((s) => s.assignmentId === res.submission.assignmentId);
        return exists
          ? prev.map((s) =>
              s.assignmentId === res.submission.assignmentId ? res.submission : s
            )
          : [res.submission, ...prev];
      });
      setReviewAudioByAsg((prev) => {
        const copy = { ...prev };
        delete copy[assignmentId];
        return copy;
      });
      setSuccessMsg(c.reviewSaved);
      onRefreshData?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setReviewingAsgId(null);
    }
  };

  const handleAttachFiles = async (rawFiles: FileList | File[]) => {
    if (!isLiveEnabled) return;
    const files = Array.from(rawFiles || []);
    if (files.length === 0) return;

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

      const localId = `panel-att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const previewUrl = check.kind === 'image' ? URL.createObjectURL(file) : undefined;
      setPendingAttachments((prev) => [
        ...prev,
        {
          localId,
          fileName: file.name,
          sizeBytes: file.size,
          mimeType: file.type || 'application/octet-stream',
          kind: check.kind,
          previewUrl,
          progress: 5,
          status: 'uploading',
        },
      ]);

      uploadChatAttachmentApi(
        file,
        { scope: 'direct', studentId, channel: 'teacher_parent' },
        (pct) => {
          setPendingAttachments((prev) =>
            prev.map((item) => (item.localId === localId ? { ...item, progress: pct } : item))
          );
        }
      )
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

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLiveEnabled || isUploadingAttachments) return;
    const trimmed = chatInput.trim();
    const attachmentIds = readyAttachmentIds.length > 0 ? readyAttachmentIds : undefined;
    if (!trimmed && !chatVoiceDraft && !attachmentIds) return;
    setIsSendingChat(true);
    setErrorMsg(null);
    try {
      const created = await sendStudentChatMessageApi(studentId, {
        channel: 'teacher_parent',
        text: trimmed || undefined,
        audioDataUrl: chatVoiceDraft?.dataUrl,
        durationSec: chatVoiceDraft?.durationSec,
        attachmentIds,
      });
      setMessages((prev) =>
        prev.some((m) => m.id === created.id) ? prev : [...prev, created]
      );
      setChatInput('');
      setChatVoiceDraft(null);
      setPendingAttachments((prev) => {
        prev.forEach((item) => {
          if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        });
        return [];
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xabar yuborilmadi');
    } finally {
      setIsSendingChat(false);
    }
  };

  const getRoleBadge = (role: UserRole) => {
    if (role === 'teacher') return { label: c.roleTeacher, cls: 'bg-emerald-100 text-emerald-800' };
    if (role === 'parent') return { label: c.roleParent, cls: 'bg-indigo-100 text-indigo-800' };
    if (role === 'superadmin') return { label: c.roleAdmin, cls: 'bg-rose-100 text-rose-800' };
    return { label: c.roleStudent, cls: 'bg-amber-100 text-amber-800' };
  };

  return (
    <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
              {c.panelTitle}
            </h3>
            <p className="text-xs text-slate-500 truncate">{studentName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('homework')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'homework'
                  ? 'bg-white text-indigo-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>{c.tabHomework}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-[10px] tabular-nums">
                {submissions.length}/{assignments.length}
              </span>
            </button>

            {canUseChat && (
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'chat'
                    ? 'bg-white text-emerald-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{c.tabChat}</span>
                {messages.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] tabular-nums">
                    {messages.length}
                  </span>
                )}
              </button>
            )}
          </div>

          {isLiveEnabled && (
            <button
              type="button"
              onClick={loadCollaborationData}
              disabled={isLoading}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold cursor-pointer disabled:opacity-50"
              title={c.refresh}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {!isLiveEnabled && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{c.demoNote}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TAB 1: VOICE HOMEWORK */}
      {activeTab === 'homework' && (
        <div className="space-y-3">
          {assignments.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
              {c.noAssignments}
            </div>
          ) : (
            assignments.map((asg) => {
              const sub = submissionsByAssignment.get(asg.id);
              const draft = draftAudioByAsg[asg.id];
              const isRecordingSubmit = recordTarget === `submit:${asg.id}`;
              const isRecordingReview = recordTarget === `review:${asg.id}`;
              const currentScore = reviewScoreByAsg[asg.id] ?? sub?.teacherScore ?? 5;
              const currentComment =
                reviewCommentByAsg[asg.id] ?? sub?.teacherComment ?? '';

              return (
                <div
                  key={asg.id}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    sub?.status === 'reviewed'
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : sub
                        ? 'bg-indigo-50/30 border-indigo-200'
                        : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-slate-900">{asg.title}</h4>
                        {asg.targetSound && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900">
                            {asg.targetSound}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {asg.description} · {c.duePrefix}: {asg.dueDate}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        sub?.status === 'reviewed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : sub
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {sub?.status === 'reviewed' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{c.reviewedBadge}</span>
                        </>
                      ) : sub ? (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{c.submittedBadge}</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5" />
                          <span>{c.pendingBadge}</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Existing Student Submission */}
                  {sub && (
                    <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                        <span>
                          🎙️ {c.studentVoiceLabel} ({sub.durationSec}s)
                        </span>
                        <span>{formatTime(sub.createdAt)}</span>
                      </div>
                      <audio controls src={sub.audioDataUrl} className="w-full h-9" />
                      {sub.studentNote && (
                        <p className="text-xs text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg">
                          «{sub.studentNote}»
                        </p>
                      )}
                    </div>
                  )}

                  {/* Existing Teacher Review Display */}
                  {sub?.status === 'reviewed' && (
                    <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-emerald-900">
                          {c.teacherFeedbackLabel}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                star <= (sub.teacherScore || 5)
                                  ? 'text-amber-500 fill-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {sub.teacherComment && (
                        <p className="text-xs text-emerald-950 font-medium">
                          {sub.teacherComment}
                        </p>
                      )}
                      {sub.teacherAudioUrl && (
                        <div className="pt-1 space-y-1">
                          <span className="text-[11px] font-semibold text-emerald-800 block">
                            🎧 {c.teacherVoiceLabel}:
                          </span>
                          <audio controls src={sub.teacherAudioUrl} className="w-full h-9" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Parent / Student Voice Recorder Controls */}
                  {!isReviewer && isLiveEnabled && (
                    <div className="pt-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startRecording(`submit:${asg.id}`)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            isRecordingSubmit
                              ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          }`}
                        >
                          {isRecordingSubmit ? (
                            <>
                              <Square className="w-3.5 h-3.5 fill-white" />
                              <span>
                                {c.stopRecording} ({recordSec}s)
                              </span>
                            </>
                          ) : (
                            <>
                              <Mic className="w-3.5 h-3.5" />
                              <span>{sub ? c.resubmitBtn : c.recordVoice}</span>
                            </>
                          )}
                        </button>

                        {draft && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftAudioByAsg((prev) => {
                                const copy = { ...prev };
                                delete copy[asg.id];
                                return copy;
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{c.deleteDraft}</span>
                          </button>
                        )}
                      </div>

                      {draft && (
                        <div className="bg-white border border-indigo-200 rounded-xl p-3 space-y-2.5">
                          <audio controls src={draft.dataUrl} className="w-full h-9" />
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={draftNoteByAsg[asg.id] || ''}
                              onChange={(e) =>
                                setDraftNoteByAsg((prev) => ({
                                  ...prev,
                                  [asg.id]: e.target.value,
                                }))
                              }
                              placeholder={c.notePlaceholder}
                              className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                            <button
                              type="button"
                              disabled={submittingAsgId === asg.id}
                              onClick={() => handleSubmitVoiceHomework(asg.id)}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              {submittingAsgId === asg.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Send className="w-3.5 h-3.5" />
                              )}
                              <span>{c.submitAudioBtn}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Teacher / Admin Review Form */}
                  {isReviewer && sub && isLiveEnabled && (
                    <div className="bg-white rounded-xl border border-emerald-200 p-3.5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800">{c.gradeTitle}</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setReviewScoreByAsg((prev) => ({ ...prev, [asg.id]: star }))
                              }
                              className="p-1 cursor-pointer hover:scale-110 transition-transform"
                              aria-label={`${star} stars`}
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  star <= currentScore
                                    ? 'text-amber-500 fill-amber-400'
                                    : 'text-slate-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={currentComment}
                        onChange={(e) =>
                          setReviewCommentByAsg((prev) => ({
                            ...prev,
                            [asg.id]: e.target.value,
                          }))
                        }
                        placeholder={c.commentPlaceholder}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startRecording(`review:${asg.id}`)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                              isRecordingReview
                                ? 'bg-rose-600 text-white animate-pulse'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            {isRecordingReview ? (
                              <>
                                <Square className="w-3.5 h-3.5 fill-white" />
                                <span>
                                  {c.stopRecording} ({recordSec}s)
                                </span>
                              </>
                            ) : (
                              <>
                                <Mic className="w-3.5 h-3.5" />
                                <span>{c.optionalVoiceReply}</span>
                              </>
                            )}
                          </button>

                          {reviewAudioByAsg[asg.id] && (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewAudioByAsg((prev) => {
                                  const copy = { ...prev };
                                  delete copy[asg.id];
                                  return copy;
                                })
                              }
                              className="text-xs text-rose-600 font-bold hover:underline cursor-pointer"
                            >
                              {c.deleteDraft}
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={reviewingAsgId === asg.id}
                          onClick={() => handleSaveReview(asg.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                        >
                          {reviewingAsgId === asg.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>{c.saveReviewBtn}</span>
                        </button>
                      </div>

                      {reviewAudioByAsg[asg.id] && (
                        <audio controls src={reviewAudioByAsg[asg.id]} className="w-full h-9" />
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: PARENT <-> LOGOPED LIVE CHAT */}
      {activeTab === 'chat' && canUseChat && (
        <div className="space-y-3">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 max-h-80 overflow-y-auto space-y-2.5">
            {messages.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">{c.chatEmpty}</p>
            ) : (
              messages.map((msg) => {
                const isOwn = msg.senderRole === viewerRole;
                const badge = getRoleBadge(msg.senderRole);
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 border space-y-1.5 ${
                        isOwn
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-800 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-[10px] font-bold">
                        <span className={isOwn ? 'text-indigo-100' : 'text-slate-700'}>
                          {msg.senderName}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md ${
                            isOwn ? 'bg-white/20 text-white' : badge.cls
                          }`}
                        >
                          {badge.label}
                        </span>
                        <span className={isOwn ? 'text-indigo-200' : 'text-slate-400'}>
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>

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
                        <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      )}

                      {msg.audioDataUrl && (
                        <audio controls src={msg.audioDataUrl} className="w-56 sm:w-64 h-8" />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {isLiveEnabled && (
            <form onSubmit={handleSendChat} className="space-y-2">
              <PendingAttachmentBar
                items={pendingAttachments}
                lang={lang}
                onRemove={handleRemovePendingAttachment}
              />

              {chatVoiceDraft && (
                <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-xl p-2">
                  <span className="text-[11px] font-bold text-indigo-800 shrink-0">
                    🎙️ {c.voiceAttached} ({chatVoiceDraft.durationSec}s)
                  </span>
                  <audio controls src={chatVoiceDraft.dataUrl} className="flex-1 h-8" />
                  <button
                    type="button"
                    onClick={() => setChatVoiceDraft(null)}
                    className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg cursor-pointer"
                    aria-label={c.deleteDraft}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <ChatAttachmentPicker
                  lang={lang}
                  disabled={isSendingChat}
                  onFilesSelected={handleAttachFiles}
                  compact
                />

                <button
                  type="button"
                  onClick={() => startRecording('chat')}
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-xl shrink-0 transition-colors cursor-pointer ${
                    recordTarget === 'chat'
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                  title={recordTarget === 'chat' ? c.stopRecording : c.recordVoice}
                >
                  {recordTarget === 'chat' ? (
                    <Square className="w-4 h-4 fill-white" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>

                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    recordTarget === 'chat'
                      ? `${c.recordingSec}... ${recordSec}s`
                      : c.chatPlaceholder
                  }
                  className="flex-1 min-w-0 h-11 px-3.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />

                <button
                  type="submit"
                  disabled={
                    isSendingChat ||
                    isUploadingAttachments ||
                    (!chatInput.trim() && !chatVoiceDraft && readyAttachmentIds.length === 0)
                  }
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  {isSendingChat || isUploadingAttachments ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">{c.sendBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <ChatImageLightbox
        image={lightboxImage}
        lang={lang}
        onClose={() => setLightboxImage(null)}
      />
    </section>
  );
};
