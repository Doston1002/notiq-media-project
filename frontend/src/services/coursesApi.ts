/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AppLanguage } from '../i18n/types';
import type { HomeworkSubmission, UserRole } from '../types';
import { resolveApiUrl } from '../utils/apiBase';
import { getInMemoryAccessToken } from './authApi';

export type CourseVisibility = 'open' | 'closed';
export type CourseStatus = 'draft' | 'published' | 'archived';
export type CourseLevel = 'boshlangich' | 'orta' | 'yuqori';
export type CourseCoverAccent = 'emerald' | 'indigo' | 'amber' | 'sky' | 'rose';
export type CourseJoinMethod = 'open' | 'teacher_added' | 'invite_code' | 'request_approved';
export type CourseJoinRequestStatus = 'pending' | 'approved' | 'rejected';
export type CourseSessionMode = 'online' | 'offline';
export type CourseAttendanceStatus = 'present' | 'absent' | 'late';

export type CourseLinkedExerciseView =
  | 'talaffuz'
  | 'tovush'
  | 'rasm'
  | 'soz'
  | 'gap'
  | 'hikoya'
  | 'hikoyachalar'
  | 'artikulyatsiya'
  | 'tez_aytish'
  | 'diagnostika';

export interface CourseLessonRecord {
  id: string;
  title: string;
  summary: string;
  contentText: string;
  videoUrl?: string;
  audioDataUrl?: string;
  audioDurationSec?: number;
  linkedExerciseView?: CourseLinkedExerciseView;
  targetSound?: string;
  targetAccuracyPct?: number;
  targetReps?: number;
  homeworkPrompt?: string;
  durationMin: number;
  order: number;
}

export interface CourseModuleRecord {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: CourseLessonRecord[];
}

export interface CourseAnnouncementRecord {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  pinned: boolean;
  broadcastToGroup: boolean;
  createdAt: string;
}

export interface CourseEnrollmentRecord {
  id: string;
  courseId: string;
  studentId: string;
  enrolledById: string;
  joinMethod: CourseJoinMethod;
  completedLessonIds: string[];
  progressPercent: number;
  averageScore?: number;
  certificateCode?: string;
  certificateIssuedAt?: string;
  enrolledAt: string;
  updatedAt: string;
}

export interface CourseEnrollmentMemberView extends CourseEnrollmentRecord {
  studentName: string;
  studentAvatar: string;
  studentEmail: string;
  parentCount: number;
}

export interface CourseJoinRequestRecord {
  id: string;
  courseId: string;
  requesterId: string;
  requesterRole: UserRole;
  requesterName: string;
  studentId: string;
  studentName: string;
  note: string;
  status: CourseJoinRequestStatus;
  reviewedById?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface CourseSessionRecord {
  id: string;
  courseId: string;
  teacherId: string;
  title: string;
  scheduledDate: string;
  startTime: string;
  durationMin: number;
  mode: CourseSessionMode;
  meetingUrl?: string;
  notes?: string;
  attendance: Record<string, CourseAttendanceStatus>;
  createdAt: string;
  updatedAt: string;
}

export interface CourseDetailView {
  id: string;
  teacherId: string;
  teacherName: string;
  title: string;
  description: string;
  visibility: CourseVisibility;
  status: CourseStatus;
  lang: AppLanguage;
  targetSound: string;
  level: CourseLevel;
  coverAccent: CourseCoverAccent;
  inviteCode?: string;
  linkedGroupId?: string;
  moduleCount: number;
  lessonCount: number;
  enrolledCount: number;
  pendingRequestsCount: number;
  isEnrolled: boolean;
  canManage: boolean;
  myEnrollment: CourseEnrollmentRecord | null;
  myEnrollments: CourseEnrollmentMemberView[];
  myPendingRequest: CourseJoinRequestRecord | null;
  modules: CourseModuleRecord[];
  announcements: CourseAnnouncementRecord[];
  sessions: CourseSessionRecord[];
  enrollments?: CourseEnrollmentMemberView[];
  joinRequests?: CourseJoinRequestRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface CourseTemplateDefinition {
  key: string;
  visibility: CourseVisibility;
  targetSound: string;
  level: CourseLevel;
  coverAccent: CourseCoverAccent;
  estimatedDays: number;
  title: string;
  description: string;
  modules: Array<{
    title: string;
    description: string;
    lessons: Array<{
      title: string;
      summary: string;
      contentText: string;
      linkedExerciseView?: CourseLinkedExerciseView;
      targetSound?: string;
      targetAccuracyPct?: number;
      targetReps?: number;
      homeworkPrompt?: string;
      durationMin: number;
    }>;
  }>;
}

export interface TeacherHomeworkInboxItem extends HomeworkSubmission {
  studentName: string;
  studentAvatar: string;
  assignmentTitle: string;
  assignmentType: string;
  targetSound?: string;
  dueDate: string;
}

export interface TeacherHomeworkInboxResponse {
  items: TeacherHomeworkInboxItem[];
  pendingCount: number;
  reviewedCount: number;
}

async function courseApiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: Record<string, unknown>;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  const token = getInMemoryAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(resolveApiUrl(path), {
    method: options.method || 'GET',
    headers,
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const rawMsg = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || data?.error || 'Server bilan bog‘lanishda xatolik yuz berdi';
    throw new Error(String(rawMsg));
  }
  return data as T;
}

export async function fetchCourseTemplatesApi(
  lang: AppLanguage
): Promise<CourseTemplateDefinition[]> {
  const res = await courseApiRequest<{ lang: AppLanguage; templates: CourseTemplateDefinition[] }>(
    `/api/courses/templates?lang=${encodeURIComponent(lang)}`
  );
  return Array.isArray(res.templates) ? res.templates : [];
}

export async function fetchCoursesApi(): Promise<{
  courses: CourseDetailView[];
  summary: {
    total: number;
    openCount: number;
    closedCount: number;
    enrolledCount: number;
    pendingRequestsCount: number;
    upcomingSessionsCount: number;
  };
}> {
  return courseApiRequest('/api/courses');
}

export async function fetchCourseDetailApi(courseId: string): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}`
  );
  return res.course;
}

export async function createCourseApi(payload: {
  title: string;
  description?: string;
  visibility?: CourseVisibility;
  status?: CourseStatus;
  lang?: AppLanguage;
  targetSound?: string;
  level?: CourseLevel;
  coverAccent?: CourseCoverAccent;
  modules?: CourseModuleRecord[];
  initialStudentIds?: string[];
  createLinkedGroup?: boolean;
}): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>('/api/courses', {
    method: 'POST',
    body: payload as unknown as Record<string, unknown>,
  });
  return res.course;
}

export async function createCourseFromTemplateApi(payload: {
  templateKey: string;
  lang: AppLanguage;
  visibility?: CourseVisibility;
  createLinkedGroup?: boolean;
}): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>('/api/courses/from-template', {
    method: 'POST',
    body: payload as unknown as Record<string, unknown>,
  });
  return res.course;
}

export async function updateCourseApi(
  courseId: string,
  payload: Partial<{
    title: string;
    description: string;
    visibility: CourseVisibility;
    status: CourseStatus;
    lang: AppLanguage;
    targetSound: string;
    level: CourseLevel;
    coverAccent: CourseCoverAccent;
    modules: CourseModuleRecord[];
  }>
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}`,
    {
      method: 'PATCH',
      body: payload as unknown as Record<string, unknown>,
    }
  );
  return res.course;
}

export async function deleteCourseApi(courseId: string): Promise<{ deleted: true; courseId: string }> {
  return courseApiRequest(`/api/courses/${encodeURIComponent(courseId)}`, {
    method: 'DELETE',
  });
}

export async function regenerateCourseInviteCodeApi(
  courseId: string
): Promise<{ courseId: string; inviteCode: string }> {
  return courseApiRequest(`/api/courses/${encodeURIComponent(courseId)}/invite-code/regenerate`, {
    method: 'POST',
  });
}

export async function enrollOpenCourseApi(
  courseId: string,
  studentId?: string
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/enroll-open`,
    {
      method: 'POST',
      body: studentId ? { studentId } : {},
    }
  );
  return res.course;
}

export async function joinCourseByCodeApi(
  inviteCode: string,
  studentId?: string
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>('/api/courses/join-by-code', {
    method: 'POST',
    body: { inviteCode, ...(studentId ? { studentId } : {}) },
  });
  return res.course;
}

export async function requestClosedCourseApi(
  courseId: string,
  payload: { studentId?: string; note?: string }
): Promise<{ request: CourseJoinRequestRecord; course: CourseDetailView }> {
  return courseApiRequest(`/api/courses/${encodeURIComponent(courseId)}/requests`, {
    method: 'POST',
    body: payload as unknown as Record<string, unknown>,
  });
}

export async function reviewCourseJoinRequestApi(
  courseId: string,
  requestId: string,
  decision: 'approved' | 'rejected'
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/requests/${encodeURIComponent(requestId)}`,
    {
      method: 'PATCH',
      body: { decision },
    }
  );
  return res.course;
}

export async function addCourseMembersApi(
  courseId: string,
  studentIds: string[]
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/members`,
    {
      method: 'POST',
      body: { studentIds },
    }
  );
  return res.course;
}

export async function removeCourseMemberApi(
  courseId: string,
  studentId: string
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/members/${encodeURIComponent(studentId)}`,
    { method: 'DELETE' }
  );
  return res.course;
}

export async function toggleCourseLessonApi(
  courseId: string,
  lessonId: string,
  payload: { studentId?: string; completed?: boolean } = {}
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}/complete`,
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
  return res.course;
}

export async function createCourseSessionApi(
  courseId: string,
  payload: {
    title: string;
    scheduledDate: string;
    startTime: string;
    durationMin?: number;
    mode?: CourseSessionMode;
    meetingUrl?: string;
    notes?: string;
  }
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/sessions`,
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
  return res.course;
}

export async function updateSessionAttendanceApi(
  courseId: string,
  sessionId: string,
  attendance: Record<string, CourseAttendanceStatus>
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/sessions/${encodeURIComponent(sessionId)}/attendance`,
    {
      method: 'PATCH',
      body: { attendance },
    }
  );
  return res.course;
}

export async function deleteCourseSessionApi(
  courseId: string,
  sessionId: string
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/sessions/${encodeURIComponent(sessionId)}`,
    { method: 'DELETE' }
  );
  return res.course;
}

export async function createCourseAnnouncementApi(
  courseId: string,
  payload: { text: string; pinned?: boolean; broadcastToGroup?: boolean }
): Promise<CourseDetailView> {
  const res = await courseApiRequest<{ course: CourseDetailView }>(
    `/api/courses/${encodeURIComponent(courseId)}/announcements`,
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
  return res.course;
}

export async function sendCourseProgressReportApi(
  courseId: string,
  studentId: string,
  teacherNote?: string
): Promise<{
  sent: true;
  messageId: string;
  reportText: string;
  summary: {
    progressPercent: number;
    completedCount: number;
    totalLessons: number;
    attendedCount: number;
    totalSessions: number;
    certificateCode: string | null;
  };
}> {
  return courseApiRequest(
    `/api/courses/${encodeURIComponent(courseId)}/progress-report/${encodeURIComponent(studentId)}`,
    {
      method: 'POST',
      body: { teacherNote: teacherNote || '' },
    }
  );
}

export async function fetchTeacherHomeworkInboxApi(): Promise<TeacherHomeworkInboxResponse> {
  return courseApiRequest<TeacherHomeworkInboxResponse>('/api/students/teacher-homework-inbox');
}
