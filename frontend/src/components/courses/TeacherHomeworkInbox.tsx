'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  RefreshCw,
  Search,
  Send,
  Square,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import {
  fetchTeacherHomeworkInboxApi,
  TeacherHomeworkInboxItem,
} from '../../services/coursesApi';
import { reviewHomeworkSubmissionApi } from '../../services/authApi';

interface TeacherHomeworkInboxProps {
  lang: AppLanguage;
  onReviewed?: () => void;
  onCountChange?: (pendingCount: number) => void;
}

const INBOX_COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    refresh: string;
    searchPlaceholder: string;
    filterPending: string;
    filterReviewed: string;
    filterAll: string;
    emptyTitle: string;
    emptyDesc: string;
    submittedBy: string;
    studentNote: string;
    scoreLabel: string;
    commentPlaceholder: string;
    recordVoice: string;
    stopVoice: string;
    voiceReady: string;
    submitReview: string;
    saving: string;
    reviewedBadge: string;
    pendingBadge: string;
    reviewedBy: string;
    savedToast: string;
    micError: string;
    commentRequired: string;
  }
> = {
  uz: {
    title: 'Vazifalar tekshiruvi oynasi',
    subtitle: 'Barcha biriktirilgan o‘quvchilarning ovozli uyga vazifalarini bir joyda tinglang va baholang.',
    refresh: 'Yangilash',
    searchPlaceholder: 'O‘quvchi yoki vazifa nomi bo‘yicha qidirish...',
    filterPending: 'Tekshirilmagan',
    filterReviewed: 'Tekshirilgan',
    filterAll: 'Barchasi',
    emptyTitle: 'Hozircha bu bo‘limda vazifalar yo‘q',
    emptyDesc: 'O‘quvchilar ovozli uyga vazifa yuborganda ular darhol shu ro‘yxatda paydo bo‘ladi.',
    submittedBy: 'Yubordi:',
    studentNote: 'Izoh:',
    scoreLabel: 'Yulduzli baho (1–5):',
    commentPlaceholder: 'O‘quvchi va ota-ona uchun logopedik tavsiya yoki maqtov yozing...',
    recordVoice: 'Ovozli javob yozish',
    stopVoice: 'Yozishni to‘xtatish',
    voiceReady: 'Ovozli javob tayyor',
    submitReview: 'Baholashni saqlash',
    saving: 'Saqlanmoqda...',
    reviewedBadge: 'Tekshirilgan',
    pendingBadge: 'Kutilmoqda',
    reviewedBy: 'Tekshirdi:',
    savedToast: 'Vazifa baholandi va ota-ona hamda o‘quvchiga yuborildi!',
    micError: 'Mikrofonga ruxsat berilmadi yoki brauzer qo‘llab-quvvatlamaydi.',
    commentRequired: 'Matnli sharh yozing yoki ovozli javob yozib qoldiring.',
  },
  ru: {
    title: 'Единая проверка домашних заданий',
    subtitle: 'Прослушивайте и оценивайте голосовые задания всех закреплённых учеников в одном окне.',
    refresh: 'Обновить',
    searchPlaceholder: 'Поиск по имени ученика или заданию...',
    filterPending: 'На проверке',
    filterReviewed: 'Проверенные',
    filterAll: 'Все',
    emptyTitle: 'В этом списке пока нет заданий',
    emptyDesc: 'Как только ученики отправят голосовые задания, они сразу появятся здесь.',
    submittedBy: 'Отправил:',
    studentNote: 'Заметка:',
    scoreLabel: 'Оценка (1–5 звёзд):',
    commentPlaceholder: 'Напишите комментарий и рекомендацию для ученика и родителя...',
    recordVoice: 'Записать голосовой ответ',
    stopVoice: 'Остановить запись',
    voiceReady: 'Голосовой ответ готов',
    submitReview: 'Сохранить оценку',
    saving: 'Сохранение...',
    reviewedBadge: 'Проверено',
    pendingBadge: 'Ожидает',
    reviewedBy: 'Проверил:',
    savedToast: 'Оценка сохранена и отправлена ученику и родителю!',
    micError: 'Нет доступа к микрофону или запись не поддерживается браузером.',
    commentRequired: 'Добавьте текстовый комментарий или запишите голосовой ответ.',
  },
  en: {
    title: 'Unified Homework Review Inbox',
    subtitle: 'Listen to and grade voice homework across all your assigned students in one place.',
    refresh: 'Refresh',
    searchPlaceholder: 'Search by student or assignment...',
    filterPending: 'Pending',
    filterReviewed: 'Reviewed',
    filterAll: 'All',
    emptyTitle: 'No submissions in this queue',
    emptyDesc: 'When students submit voice homework recordings, they appear here automatically.',
    submittedBy: 'Submitted by:',
    studentNote: 'Note:',
    scoreLabel: 'Star rating (1–5):',
    commentPlaceholder: 'Write encouraging speech-therapy feedback for the learner and parent...',
    recordVoice: 'Record voice reply',
    stopVoice: 'Stop recording',
    voiceReady: 'Voice reply attached',
    submitReview: 'Save review',
    saving: 'Saving...',
    reviewedBadge: 'Reviewed',
    pendingBadge: 'Pending',
    reviewedBy: 'Reviewed by:',
    savedToast: 'Review saved and delivered to student and parent!',
    micError: 'Microphone permission was denied or is unavailable.',
    commentRequired: 'Please enter a comment or attach a voice reply.',
  },
  kaa: {
    title: 'Ўазыйпаларды тексериў айнасы',
    subtitle: 'Барлық бириктирилген оқыўшылардың даўыслы үй тапсырмаларын бир жерде тыңлаң ҳәм баҳалаң.',
    refresh: 'Жаңалаў',
    searchPlaceholder: 'Оқыўшы ямаса тапсырма аты бойынша излеў...',
    filterPending: 'Тексерилмеген',
    filterReviewed: 'Тексерилген',
    filterAll: 'Барлығы',
    emptyTitle: 'Бул бөлимде ҳәзирше тапсырма жоқ',
    emptyDesc: 'Оқыўшылар даўыслы тапсырма жибергенде дәрҳәл усы жерде көринеди.',
    submittedBy: 'Жиберди:',
    studentNote: 'Изоҳ:',
    scoreLabel: 'Жулдызлы баҳа (1–5):',
    commentPlaceholder: 'Оқыўшы ҳәм ата-ана ушын логопедиялық усыныс жазың...',
    recordVoice: 'Даўыслы жуўап жазыў',
    stopVoice: 'Жазыўды тоқтатыў',
    voiceReady: 'Даўыслы жуўап таяр',
    submitReview: 'Баҳаны сақлаў',
    saving: 'Сақланбақта...',
    reviewedBadge: 'Тексерилген',
    pendingBadge: 'Күтилмекте',
    reviewedBy: 'Тексерди:',
    savedToast: 'Тапсырма баҳаланды ҳәм оқыўшыға жиберилди!',
    micError: 'Микрофонға руқсат берилмеди.',
    commentRequired: 'Мәтинли пикир ямаса даўыслы жуўап қосың.',
  },
};

export const TeacherHomeworkInbox: React.FC<TeacherHomeworkInboxProps> = ({
  lang,
  onReviewed,
  onCountChange,
}) => {
  const copy = INBOX_COPY[lang] || INBOX_COPY.uz;
  const [items, setItems] = useState<TeacherHomeworkInboxItem[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState<'pending' | 'reviewed' | 'all'>('pending');
  const [search, setSearch] = useState('');

  // Per-item draft state
  const [scores, setScores] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [audioReplies, setAudioReplies] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [recordingForId, setRecordingForId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const loadInbox = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchTeacherHomeworkInboxApi();
      setItems(res.items || []);
      setPendingCount(res.pendingCount || 0);
      setReviewedCount(res.reviewedCount || 0);
      onCountChange?.(res.pendingCount || 0);
    } catch (err: any) {
      setError(err?.message || 'Yuklashda xatolik');
    } finally {
      setIsLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    void loadInbox();
  }, [loadInbox]);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingForId(null);
  };

  const startRecording = async (itemId: string) => {
    setError(null);
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setError(copy.micError);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (dataUrl) {
            setAudioReplies((prev) => ({ ...prev, [itemId]: dataUrl }));
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingForId(itemId);
    } catch {
      setError(copy.micError);
    }
  };

  const handleSubmitReview = async (item: TeacherHomeworkInboxItem) => {
    const score = scores[item.id] ?? item.teacherScore ?? 5;
    const comment = (comments[item.id] ?? item.teacherComment ?? '').trim();
    const audioReply = audioReplies[item.id] ?? item.teacherAudioUrl;
    if (!comment && !audioReply) {
      setError(copy.commentRequired);
      return;
    }

    setSavingId(item.id);
    setError(null);
    setNotice(null);
    try {
      await reviewHomeworkSubmissionApi(item.studentId, item.assignmentId, {
        teacherScore: score,
        teacherComment: comment,
        teacherAudioUrl: audioReply || undefined,
      });
      setNotice(copy.savedToast);
      await loadInbox();
      onReviewed?.();
    } catch (err: any) {
      setError(err?.message || 'Saqlashda xatolik');
    } finally {
      setSavingId(null);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'pending' && item.status !== 'submitted') return false;
      if (filter === 'reviewed' && item.status !== 'reviewed') return false;
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.assignmentTitle.toLowerCase().includes(q) ||
        (item.targetSound || '').toLowerCase().includes(q)
      );
    });
  }, [items, filter, search]);

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-5 border border-slate-200">
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900">{copy.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{copy.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadInbox()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{copy.refresh}</span>
        </button>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start">
          {(
            [
              { id: 'pending', label: copy.filterPending, count: pendingCount },
              { id: 'reviewed', label: copy.filterReviewed, count: reviewedCount },
              { id: 'all', label: copy.filterAll, count: items.length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 flex items-center justify-center gap-2 text-xs text-slate-500 font-semibold">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>Notiq-Kids...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-dashed border-slate-300 text-center space-y-2">
          <Volume2 className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-bold text-sm text-slate-700">{copy.emptyTitle}</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">{copy.emptyDesc}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const currentScore = scores[item.id] ?? item.teacherScore ?? 5;
            const currentComment = comments[item.id] ?? item.teacherComment ?? '';
            const currentReplyAudio = audioReplies[item.id] ?? item.teacherAudioUrl;
            const isRecordingThis = recordingForId === item.id;
            const isSavingThis = savingId === item.id;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-4"
              >
                {/* Top Meta Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl shrink-0">{item.studentAvatar || '👦'}</span>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 truncate">
                        {item.assignmentTitle}
                      </h3>
                      <p className="text-xs text-slate-500 truncate tabular-nums">
                        {item.studentName}
                        {item.targetSound ? ` · ${item.targetSound}` : ''}
                        {item.dueDate ? ` · ${item.dueDate}` : ''}
                        {' · '}
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold self-start sm:self-auto shrink-0 ${
                      item.status === 'reviewed'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {item.status === 'reviewed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>{item.status === 'reviewed' ? copy.reviewedBadge : copy.pendingBadge}</span>
                  </span>
                </div>

                {/* Student Audio Submission */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold">
                    <span>
                      {copy.submittedBy} <strong className="text-slate-900">{item.submittedByName}</strong>
                    </span>
                    <span className="tabular-nums">{item.durationSec}s</span>
                  </div>
                  <audio controls src={item.audioDataUrl} className="w-full h-9" />
                  {item.studentNote && (
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">{copy.studentNote}</strong> {item.studentNote}
                    </p>
                  )}
                </div>

                {/* Grading & Feedback Form */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">{copy.scoreLabel}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setScores((prev) => ({ ...prev, [item.id]: star }))}
                          aria-label={`${star} star`}
                          className="p-1 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= currentScore
                                ? 'text-amber-400 fill-amber-400'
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
                      setComments((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder={copy.commentPlaceholder}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {!isRecordingThis ? (
                        <button
                          type="button"
                          onClick={() => void startRecording(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          <Mic className="w-3.5 h-3.5 text-rose-600" />
                          <span>{copy.recordVoice}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer animate-pulse"
                        >
                          <Square className="w-3.5 h-3.5 fill-white" />
                          <span>{copy.stopVoice}</span>
                        </button>
                      )}

                      {currentReplyAudio && (
                        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1">
                          <audio controls src={currentReplyAudio} className="h-7 w-40" />
                          <button
                            type="button"
                            onClick={() =>
                              setAudioReplies((prev) => {
                                const next = { ...prev };
                                delete next[item.id];
                                return next;
                              })
                            }
                            aria-label="Delete voice reply"
                            className="text-slate-500 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isSavingThis}
                      onClick={() => void handleSubmitReview(item)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                    >
                      {isSavingThis ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>{isSavingThis ? copy.saving : copy.submitReview}</span>
                    </button>
                  </div>

                  {item.status === 'reviewed' && item.reviewedByName && (
                    <p className="text-[11px] text-slate-500">
                      {copy.reviewedBy} <strong>{item.reviewedByName}</strong>
                      {item.reviewedAt ? ` · ${new Date(item.reviewedAt).toLocaleString()}` : ''}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
