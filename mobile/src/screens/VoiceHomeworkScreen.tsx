import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import {
  CheckCircle2,
  Mic,
  Pause,
  Play,
  Send,
  Square,
  Star,
} from 'lucide-react-native';
import {
  AuthUser,
  HomeworkSubmission,
  StudentAssignment,
} from '../types';
import { mobileApi } from '../services/apiClient';
import { mobileAudioService } from '../services/audioService';
import { mobileRealtime } from '../services/realtimeClient';
import { DashboardSkeleton } from '../components/ShimmerSkeleton';
import { NotiqVoiceWaveLoader } from '../components/VoiceWaveLoader';

interface VoiceHomeworkScreenProps {
  user: AuthUser;
  studentId: string;
  studentName: string;
  assignments: StudentAssignment[];
  onAssignmentUpdated?: () => void;
}

export const VoiceHomeworkScreen: React.FC<VoiceHomeworkScreenProps> = ({
  user,
  studentId,
  studentName,
  assignments,
  onAssignmentUpdated,
}) => {
  const isReviewer = user.role === 'teacher' || user.role === 'superadmin';

  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Student / Parent submission state
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [draftAudio, setDraftAudio] = useState<{ dataUrl: string; durationSec: number } | null>(
    null
  );
  const [studentNote, setStudentNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Teacher review state
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewScore, setReviewScore] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('');
  const [teacherAudio, setTeacherAudio] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadSubmissions = useCallback(async () => {
    if (!studentId) return;
    setLoading(true);
    setError(null);
    try {
      const list = await mobileApi.fetchHomeworkSubmissions(studentId);
      setSubmissions(list);
    } catch (err: any) {
      setError(err?.message || 'Ovozli vazifalarni yuklab bo‘lmadi');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  useEffect(() => {
    const unsub = mobileRealtime.subscribe((evt) => {
      if (
        (evt.type === 'student:homework_submitted' || evt.type === 'student:homework_reviewed') &&
        evt.studentId === studentId
      ) {
        loadSubmissions();
        onAssignmentUpdated?.();
      }
    });
    return () => {
      unsub();
      if (timerRef.current) clearInterval(timerRef.current);
      mobileAudioService.stopAudio();
    };
  }, [studentId, loadSubmissions, onAssignmentUpdated]);

  const togglePlayback = async (key: string, uri?: string) => {
    if (!uri) return;
    if (playingKey === key) {
      await mobileAudioService.stopAudio();
      setPlayingKey(null);
      return;
    }
    setPlayingKey(key);
    await mobileAudioService.playAudio(uri, () => setPlayingKey(null));
  };

  const toggleRecording = async (forTeacher = false) => {
    setError(null);
    if (isRecording) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      const dur = Math.max(1, recordSec);
      setIsRecording(false);
      setRecordSec(0);
      const uri = await mobileAudioService.stopRecording();
      if (!uri) return;
      const encoded = await mobileAudioService.readRecordingAsBase64(uri);
      if (!encoded) {
        setError('Ovozni kodlashda xatolik');
        return;
      }
      if (forTeacher) {
        setTeacherAudio(encoded.dataUrl);
      } else {
        setDraftAudio({ dataUrl: encoded.dataUrl, durationSec: dur });
      }
    } else {
      const ok = await mobileAudioService.startRecording();
      if (!ok) {
        setError('Mikrofon ruxsati berilmadi');
        return;
      }
      setIsRecording(true);
      setRecordSec(0);
      timerRef.current = setInterval(() => {
        setRecordSec((s) => (s >= 60 ? 60 : s + 1));
      }, 1000);
    }
  };

  const handleSubmitAudio = async (assignmentId: string) => {
    if (!draftAudio) {
      setError('Avval ovozli javobni yozib oling');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await mobileApi.submitHomeworkAudio(studentId, assignmentId, {
        audioDataUrl: draftAudio.dataUrl,
        durationSec: draftAudio.durationSec,
        studentNote: studentNote.trim() || undefined,
      });
      setDraftAudio(null);
      setStudentNote('');
      setActiveAssignmentId(null);
      setNotice('Ovozli uyga vazifa ustozga yuborildi!');
      await loadSubmissions();
      onAssignmentUpdated?.();
    } catch (err: any) {
      setError(err?.message || 'Yuborishda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (assignmentId: string) => {
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await mobileApi.reviewHomeworkSubmission(studentId, assignmentId, {
        teacherScore: reviewScore,
        teacherComment: reviewComment.trim() || 'Barakalla! Juda yaxshi harakat.',
        teacherAudioUrl: teacherAudio || undefined,
      });
      setReviewingId(null);
      setReviewComment('');
      setTeacherAudio(null);
      setNotice('Baho va izoh saqlandi!');
      await loadSubmissions();
      onAssignmentUpdated?.();
    } catch (err: any) {
      setError(err?.message || 'Baholashda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="bg-white rounded-3xl p-4 border border-amber-200/80">
        <Text className="text-base font-extrabold text-slate-900">
          Ovozli uyga vazifalar · {studentName}
        </Text>
        <Text className="text-xs text-slate-500 mt-0.5">
          {isReviewer
            ? 'O‘quvchi yuborgan ovozli javoblarni tinglang va 1–5 yulduz bilan baholang'
            : 'Har bir topshiriq bo‘yicha ovoz yozib logoped tekshiruviga yuboring'}
        </Text>
      </View>

      {error ? (
        <View className="bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2.5">
          <Text className="text-xs font-bold text-rose-700">{error}</Text>
        </View>
      ) : null}

      {notice ? (
        <View className="bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-2.5 flex-row items-center gap-2">
          <CheckCircle2 size={16} color="#059669" />
          <Text className="text-xs font-bold text-emerald-800 flex-1">{notice}</Text>
        </View>
      ) : null}

      {assignments.length === 0 ? (
        <View className="bg-white rounded-3xl p-6 border border-slate-200 items-center">
          <Text className="text-3xl mb-2">🎧</Text>
          <Text className="text-xs font-semibold text-slate-500 text-center">
            Hozircha biriktirilgan uyga vazifalar yo‘q
          </Text>
        </View>
      ) : (
        assignments.map((asg) => {
          const latest = submissions.find((s) => s.assignmentId === asg.id);
          const isOpenSubmit = activeAssignmentId === asg.id;
          const isOpenReview = reviewingId === asg.id;

          return (
            <View
              key={asg.id}
              className="bg-white rounded-3xl p-4 border border-slate-200/90 gap-3"
            >
              <View className="flex-row items-start justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-sm font-extrabold text-slate-900">{asg.title}</Text>
                  {asg.description ? (
                    <Text className="text-xs text-slate-500 mt-0.5">{asg.description}</Text>
                  ) : null}
                </View>
                <View
                  className={`px-2.5 py-1 rounded-xl ${
                    latest?.status === 'reviewed'
                      ? 'bg-emerald-100'
                      : latest
                        ? 'bg-amber-100'
                        : 'bg-slate-100'
                  }`}
                >
                  <Text
                    className={`text-[10px] font-extrabold ${
                      latest?.status === 'reviewed'
                        ? 'text-emerald-800'
                        : latest
                          ? 'text-amber-800'
                          : 'text-slate-600'
                    }`}
                  >
                    {latest?.status === 'reviewed'
                      ? 'Tekshirildi'
                      : latest
                        ? 'Yuborilgan'
                        : 'Kutilmoqda'}
                  </Text>
                </View>
              </View>

              {/* Latest submission playback & review display */}
              {latest ? (
                <View className="bg-slate-50 border border-slate-200 rounded-2xl p-3 gap-2">
                  <View className="flex-row items-center justify-between">
                    <Pressable
                      onPress={() => togglePlayback(`sub:${latest.id}`, latest.audioDataUrl)}
                      className="h-10 px-3 rounded-xl bg-amber-100 border border-amber-300 flex-row items-center gap-2"
                    >
                      {playingKey === `sub:${latest.id}` ? (
                        <Pause size={15} color="#b45309" />
                      ) : (
                        <Play size={15} color="#b45309" />
                      )}
                      <Text className="text-xs font-extrabold text-amber-900">
                        O‘quvchi ovozi ({latest.durationSec}s)
                      </Text>
                    </Pressable>
                    {typeof latest.teacherScore === 'number' ? (
                      <View className="flex-row items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={14}
                            color={n <= (latest.teacherScore || 0) ? '#f59e0b' : '#cbd5e1'}
                            fill={n <= (latest.teacherScore || 0) ? '#f59e0b' : 'none'}
                          />
                        ))}
                      </View>
                    ) : null}
                  </View>

                  {latest.studentNote ? (
                    <Text className="text-xs text-slate-600">Izoh: {latest.studentNote}</Text>
                  ) : null}

                  {latest.teacherComment ? (
                    <View className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 gap-1.5">
                      <Text className="text-[11px] font-extrabold text-emerald-900">
                        Logoped bahosi ({latest.reviewedByName || 'Ustoz'}):
                      </Text>
                      <Text className="text-xs text-emerald-800">{latest.teacherComment}</Text>
                      {latest.teacherAudioUrl ? (
                        <Pressable
                          onPress={() =>
                            togglePlayback(`rev:${latest.id}`, latest.teacherAudioUrl)
                          }
                          className="self-start h-9 px-3 rounded-lg bg-emerald-600 flex-row items-center gap-1.5"
                        >
                          {playingKey === `rev:${latest.id}` ? (
                            <Pause size={13} color="#ffffff" />
                          ) : (
                            <Play size={13} color="#ffffff" />
                          )}
                          <Text className="text-[11px] font-extrabold text-white">
                            Ustoz ovozli javobi
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              ) : null}

              {/* Student / Parent Action */}
              {!isReviewer ? (
                isOpenSubmit ? (
                  <View className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3 gap-2.5">
                    <View className="flex-row items-center gap-2">
                      <Pressable
                        onPress={() => toggleRecording(false)}
                        className={`flex-1 h-11 rounded-xl flex-row items-center justify-center gap-2 ${
                          isRecording ? 'bg-rose-600' : 'bg-orange-600'
                        }`}
                      >
                        {isRecording ? (
                          <>
                            <Square size={15} color="#ffffff" />
                            <Text className="text-xs font-extrabold text-white">
                              To‘xtatish ({recordSec}s)
                            </Text>
                          </>
                        ) : (
                          <>
                            <Mic size={15} color="#ffffff" />
                            <Text className="text-xs font-extrabold text-white">
                              {draftAudio ? 'Qayta yozish' : 'Ovoz yozish'}
                            </Text>
                          </>
                        )}
                      </Pressable>

                      {draftAudio ? (
                        <Pressable
                          onPress={() => togglePlayback('draft', draftAudio.dataUrl)}
                          className="h-11 px-3.5 rounded-xl bg-white border border-amber-300 flex-row items-center gap-1.5"
                        >
                          {playingKey === 'draft' ? (
                            <Pause size={15} color="#b45309" />
                          ) : (
                            <Play size={15} color="#b45309" />
                          )}
                          <Text className="text-xs font-extrabold text-amber-900">
                            {draftAudio.durationSec}s
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>

                    <TextInput
                      value={studentNote}
                      onChangeText={setStudentNote}
                      placeholder="Qisqa izoh (ixtiyoriy)..."
                      placeholderTextColor="#94a3b8"
                      className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                    />

                    <View className="flex-row gap-2">
                      <Pressable
                        onPress={() => {
                          setActiveAssignmentId(null);
                          setDraftAudio(null);
                        }}
                        className="h-10 px-4 rounded-xl bg-slate-200 items-center justify-center"
                      >
                        <Text className="text-xs font-bold text-slate-700">Bekor</Text>
                      </Pressable>
                      <Pressable
                        disabled={submitting || !draftAudio}
                        onPress={() => handleSubmitAudio(asg.id)}
                        className={`flex-1 h-10 rounded-xl flex-row items-center justify-center gap-1.5 ${
                          draftAudio ? 'bg-emerald-600' : 'bg-slate-300'
                        }`}
                      >
                        {submitting ? (
                          <NotiqVoiceWaveLoader variant="inline" accent="emerald" />
                        ) : (
                          <>
                            <Send size={14} color="#ffffff" />
                            <Text className="text-xs font-extrabold text-white">
                              Ustozga yuborish
                            </Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => {
                      setActiveAssignmentId(asg.id);
                      setDraftAudio(null);
                      setStudentNote('');
                    }}
                    className="h-11 rounded-2xl bg-amber-100 border border-amber-300 flex-row items-center justify-center gap-2"
                  >
                    <Mic size={16} color="#b45309" />
                    <Text className="text-xs font-extrabold text-amber-900">
                      {latest ? 'Yangi ovozli javob yuborish' : 'Ovozli javob yozish'}
                    </Text>
                  </Pressable>
                )
              ) : latest ? (
                /* Teacher Review Action */
                isOpenReview ? (
                  <View className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 gap-2.5">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-xs font-extrabold text-emerald-900">Baho (1–5):</Text>
                      <View className="flex-row gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Pressable
                            key={n}
                            onPress={() => setReviewScore(n)}
                            className="w-9 h-9 rounded-xl bg-white border border-emerald-200 items-center justify-center"
                          >
                            <Star
                              size={18}
                              color={n <= reviewScore ? '#f59e0b' : '#cbd5e1'}
                              fill={n <= reviewScore ? '#f59e0b' : 'none'}
                            />
                          </Pressable>
                        ))}
                      </View>
                    </View>

                    <TextInput
                      value={reviewComment}
                      onChangeText={setReviewComment}
                      placeholder="Logoped tavsiyasi va maqtov..."
                      placeholderTextColor="#94a3b8"
                      multiline
                      className="min-h-[60px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                    />

                    <Pressable
                      onPress={() => toggleRecording(true)}
                      className={`h-10 rounded-xl flex-row items-center justify-center gap-2 ${
                        isRecording ? 'bg-rose-600' : 'bg-white border border-emerald-300'
                      }`}
                    >
                      <Mic size={14} color={isRecording ? '#ffffff' : '#059669'} />
                      <Text
                        className={`text-xs font-extrabold ${
                          isRecording ? 'text-white' : 'text-emerald-800'
                        }`}
                      >
                        {isRecording
                          ? `To‘xtatish (${recordSec}s)`
                          : teacherAudio
                            ? 'Ovozli javob tayyor (qayta yozish)'
                            : 'Ovozli tavsiya qo‘shish (ixtiyoriy)'}
                      </Text>
                    </Pressable>

                    <View className="flex-row gap-2">
                      <Pressable
                        onPress={() => setReviewingId(null)}
                        className="h-10 px-4 rounded-xl bg-slate-200 items-center justify-center"
                      >
                        <Text className="text-xs font-bold text-slate-700">Bekor</Text>
                      </Pressable>
                      <Pressable
                        disabled={submitting}
                        onPress={() => handleReviewSubmit(asg.id)}
                        className="flex-1 h-10 rounded-xl bg-emerald-600 items-center justify-center"
                      >
                        {submitting ? (
                          <NotiqVoiceWaveLoader variant="inline" accent="emerald" />
                        ) : (
                          <Text className="text-xs font-extrabold text-white">
                            Bahoni saqlash
                          </Text>
                        )}
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => {
                      setReviewingId(asg.id);
                      setReviewScore(latest.teacherScore || 5);
                      setReviewComment(latest.teacherComment || '');
                      setTeacherAudio(null);
                    }}
                    className="h-11 rounded-2xl bg-emerald-600 items-center justify-center"
                  >
                    <Text className="text-xs font-extrabold text-white">
                      {latest.status === 'reviewed' ? 'Bahoni tahrirlash' : 'Tekshirish va baholash'}
                    </Text>
                  </Pressable>
                )
              ) : null}
            </View>
          );
        })
      )}
    </ScrollView>
  );
};
