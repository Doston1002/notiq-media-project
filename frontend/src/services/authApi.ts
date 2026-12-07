/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Assignment,
  ChatChannel,
  ChatMessageRecord,
  ChatRoomSummary,
  HomeworkSubmission,
  PersonalPlan14Day,
  StudentActivityEvent,
  StudentActivityType,
  User,
  UserProgress,
  UserRole,
} from '../types';
import { resolveApiUrl } from '../utils/apiBase';

export interface AuthStatusResponse {
  needsSuperAdminSetup: boolean;
  dbMode: 'mongodb' | 'local-fallback' | string;
  hasEnvSuperAdmin: boolean;
  smtpConfigured?: boolean;
}

export interface AuthCodeRequestResponse {
  success: boolean;
  deliveryMode: 'smtp' | 'preview';
  smtpConfigured: boolean;
  expiresInSeconds: number;
  cooldownSeconds: number;
  maskedEmail: string;
  previewCode?: string;
}

export interface RecoverEmailAccountHint {
  maskedEmail: string;
  role: UserRole;
  maskedName: string;
}

export interface CreateAccountPayload {
  name: string;
  role: UserRole;
  email: string;
  password: string;
  phone?: string;
  organization?: string;
  linkedStudentId?: string;
  linkedParentId?: string;
  assignedTeacherId?: string;
}

export interface TeacherDirectoryItem {
  id: string;
  name: string;
  email: string;
  avatar: string;
  organization?: string;
  phone?: string;
}

export interface ParentChildOverview {
  child: User;
  teacher: {
    id: string;
    name: string;
    organization?: string;
    phone?: string;
    avatar: string;
  } | null;
  progress: Partial<UserProgress> | null;
  progressUpdatedAt: string | null;
  assignments: Assignment[];
  activities: StudentActivityEvent[];
  isOnline?: boolean;
  lastSeenAt?: string | null;
}

export interface TeacherStudentOverview {
  student: User;
  parents: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  }[];
  progress: Partial<UserProgress> | null;
  progressUpdatedAt: string | null;
  assignments: Assignment[];
  activities: StudentActivityEvent[];
  isOnline?: boolean;
  lastSeenAt?: string | null;
}

export interface RecordStudentActivityPayload {
  type: StudentActivityType;
  moduleKey?: string;
  title: string;
  detail: string;
  isSuccess?: boolean;
  score?: number;
  starsEarned?: number;
  targetSound?: string;
  level?: number;
  progress?: UserProgress;
}

// Keep Bearer token & active user strictly in JavaScript memory (never in localStorage/sessionStorage).
// Cross-reload & back-navigation persistence is backed by the server-issued HttpOnly session cookie.
let inMemoryAccessToken: string | null = null;
let inMemoryAuthUser: User | null = null;

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function getInMemoryAuthUser(): User | null {
  return inMemoryAuthUser;
}

export function setInMemoryAuthSession(user: User | null, accessToken?: string | null): void {
  inMemoryAuthUser = user;
  if (accessToken !== undefined) {
    inMemoryAccessToken = accessToken;
  }
}

export function clearInMemoryAccessToken(): void {
  inMemoryAccessToken = null;
  inMemoryAuthUser = null;
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: Record<string, unknown>;
    auth?: boolean;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (options.auth !== false && inMemoryAccessToken) {
    headers.Authorization = `Bearer ${inMemoryAccessToken}`;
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

export async function restoreSessionApi(): Promise<User | null> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (inMemoryAccessToken) {
      headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }

    const res = await fetch(resolveApiUrl('/api/auth/me'), {
      method: 'GET',
      headers,
      credentials: 'include',
      cache: 'no-store',
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        inMemoryAccessToken = null;
        inMemoryAuthUser = null;
      }
      return null;
    }

    const data = (await res.json().catch(() => null)) as {
      user?: User;
      accessToken?: string;
    } | null;

    if (data?.user) {
      inMemoryAuthUser = data.user;
      if (typeof data.accessToken === 'string' && data.accessToken.trim()) {
        inMemoryAccessToken = data.accessToken;
      }
      return data.user;
    }
    return null;
  } catch {
    return inMemoryAuthUser;
  }
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  return apiRequest<AuthStatusResponse>('/api/auth/status', { auth: false });
}

export async function bootstrapSuperAdminApi(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<{ user: User }> {
  const res = await apiRequest<{ accessToken: string; user: User }>(
    '/api/auth/bootstrap-superadmin',
    {
      method: 'POST',
      body: payload,
      auth: false,
    }
  );
  inMemoryAccessToken = res.accessToken;
  inMemoryAuthUser = res.user;
  return { user: res.user };
}

export async function loginApi(
  email: string,
  password: string
): Promise<{ user: User }> {
  const res = await apiRequest<{ accessToken: string; user: User }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: { email, password },
      auth: false,
    }
  );
  inMemoryAccessToken = res.accessToken;
  inMemoryAuthUser = res.user;
  return { user: res.user };
}

export async function registerParentApi(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<{ user: User }> {
  const res = await apiRequest<{ accessToken: string; user: User }>(
    '/api/auth/register',
    {
      method: 'POST',
      body: {
        name: payload.name,
        email: payload.email,
        password: payload.password,
        phone: payload.phone || '',
      },
      auth: false,
    }
  );
  inMemoryAccessToken = res.accessToken;
  inMemoryAuthUser = res.user;
  return { user: res.user };
}

export async function requestEmailLoginCodeApi(
  email: string,
  lang?: string
): Promise<AuthCodeRequestResponse> {
  return apiRequest<AuthCodeRequestResponse>('/api/auth/email-code/request', {
    method: 'POST',
    body: { email, lang },
    auth: false,
  });
}

export async function verifyEmailLoginCodeApi(
  email: string,
  code: string
): Promise<{ user: User }> {
  const res = await apiRequest<{ accessToken: string; user: User }>(
    '/api/auth/email-code/verify',
    {
      method: 'POST',
      body: { email, code },
      auth: false,
    }
  );
  inMemoryAccessToken = res.accessToken;
  inMemoryAuthUser = res.user;
  return { user: res.user };
}

export async function requestPasswordResetApi(
  email: string,
  lang?: string
): Promise<AuthCodeRequestResponse> {
  return apiRequest<AuthCodeRequestResponse>('/api/auth/password-reset/request', {
    method: 'POST',
    body: { email, lang },
    auth: false,
  });
}

export async function confirmPasswordResetApi(
  email: string,
  code: string,
  newPassword: string
): Promise<{ success: boolean; email: string }> {
  return apiRequest<{ success: boolean; email: string }>(
    '/api/auth/password-reset/confirm',
    {
      method: 'POST',
      body: { email, code, newPassword },
      auth: false,
    }
  );
}

export async function recoverEmailByPhoneApi(
  phone: string
): Promise<{ found: boolean; accounts: RecoverEmailAccountHint[] }> {
  return apiRequest<{ found: boolean; accounts: RecoverEmailAccountHint[] }>(
    '/api/auth/recover-email',
    {
      method: 'POST',
      body: { phone },
      auth: false,
    }
  );
}

export async function logoutApi(): Promise<void> {
  try {
    await apiRequest<{ success: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  } catch {
    // Always clear client session even if token already expired
  } finally {
    inMemoryAccessToken = null;
    inMemoryAuthUser = null;
  }
}

export async function fetchVisibleUsersApi(): Promise<User[]> {
  const res = await apiRequest<{ users: User[] }>('/api/users', { method: 'GET' });
  return Array.isArray(res.users) ? res.users : [];
}

export async function fetchActiveTeachersApi(): Promise<TeacherDirectoryItem[]> {
  const res = await apiRequest<{ teachers: TeacherDirectoryItem[] }>('/api/users/teachers', {
    method: 'GET',
  });
  return Array.isArray(res.teachers) ? res.teachers : [];
}

export async function createUserAccountApi(
  payload: CreateAccountPayload
): Promise<User> {
  const res = await apiRequest<{ user: User }>('/api/users', {
    method: 'POST',
    body: {
      name: payload.name,
      role: payload.role,
      email: payload.email,
      password: payload.password,
      phone: payload.phone || '',
      organization: payload.organization || '',
      linkedStudentId: payload.linkedStudentId || '',
      linkedParentId: payload.linkedParentId || '',
      assignedTeacherId: payload.assignedTeacherId || '',
    },
  });
  return res.user;
}

export async function toggleUserStatusApi(userId: string): Promise<User> {
  const res = await apiRequest<{ user: User }>(
    `/api/users/${encodeURIComponent(userId)}/status`,
    { method: 'PATCH' }
  );
  return res.user;
}

export async function deleteUserApi(userId: string): Promise<{ deleted: boolean; id: string }> {
  return apiRequest<{ deleted: boolean; id: string }>(
    `/api/users/${encodeURIComponent(userId)}`,
    { method: 'DELETE' }
  );
}

export interface ProfileRelatedPerson {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone?: string;
  organization?: string;
  status?: 'active' | 'inactive';
}

export interface ProfileRoleDetails {
  role: UserRole;
  student?: {
    grade: string;
    stars: number;
    streakDays: number;
    todayExercisesDone: number;
    dailyGoal: number;
    totalExercisesDone: number;
    assignmentsCount: number;
    completedAssignmentsCount: number;
    assignedTeacher: ProfileRelatedPerson | null;
    parents: ProfileRelatedPerson[];
  };
  parent?: {
    childrenCount: number;
    children: ProfileRelatedPerson[];
    assignedTeacher: ProfileRelatedPerson | null;
  };
  teacher?: {
    organization: string;
    studentsCount: number;
    parentsCount: number;
    students: ProfileRelatedPerson[];
    parents: ProfileRelatedPerson[];
  };
  superadmin?: {
    totalUsers: number;
    studentsCount: number;
    parentsCount: number;
    teachersCount: number;
    superadminsCount: number;
    activeSuperadminsCount: number;
  };
}

export interface MyProfileResponse {
  user: User;
  roleDetails: ProfileRoleDetails;
  canDeleteAccount: boolean;
  deleteBlockedReason: string | null;
  passwordUpdated?: boolean;
}

export interface UpdateMyProfilePayload {
  name?: string;
  avatar?: string;
  phone?: string;
  organization?: string;
  currentPassword?: string;
  newPassword?: string;
}

export async function fetchMyProfileApi(): Promise<MyProfileResponse> {
  const res = await apiRequest<MyProfileResponse>('/api/users/me/profile', { method: 'GET' });
  if (res?.user) {
    inMemoryAuthUser = res.user;
  }
  return res;
}

export async function updateMyProfileApi(
  payload: UpdateMyProfilePayload
): Promise<MyProfileResponse> {
  const res = await apiRequest<MyProfileResponse>('/api/users/me/profile', {
    method: 'PATCH',
    body: payload as unknown as Record<string, unknown>,
  });
  if (res?.user) {
    inMemoryAuthUser = res.user;
  }
  return res;
}

export async function deleteMyAccountApi(
  password: string
): Promise<{ deleted: boolean; id: string }> {
  const res = await apiRequest<{ deleted: boolean; id: string }>('/api/users/me/profile', {
    method: 'DELETE',
    body: { password },
  });
  inMemoryAccessToken = null;
  inMemoryAuthUser = null;
  return res;
}

export async function linkStudentTeacherApi(
  studentId: string,
  teacherId: string
): Promise<{ student: User; teacher: User }> {
  return apiRequest<{ student: User; teacher: User }>(
    '/api/users/link-student-teacher',
    {
      method: 'POST',
      body: { studentId, teacherId },
    }
  );
}

export async function fetchMyStudentDataApi(): Promise<{
  progress: Partial<UserProgress> | null;
  updatedAt: string | null;
  assignments: Assignment[];
}> {
  return apiRequest<{
    progress: Partial<UserProgress> | null;
    updatedAt: string | null;
    assignments: Assignment[];
  }>('/api/students/me/progress', { method: 'GET' });
}

export async function saveMyStudentProgressApi(progress: UserProgress): Promise<{ updatedAt: string }> {
  return apiRequest<{ updatedAt: string }>('/api/students/me/progress', {
    method: 'PUT',
    body: { progress: progress as unknown as Record<string, unknown> },
  });
}

export async function recordStudentActivityApi(
  payload: RecordStudentActivityPayload
): Promise<{ activity: StudentActivityEvent; progressUpdatedAt: string | null }> {
  return apiRequest<{ activity: StudentActivityEvent; progressUpdatedAt: string | null }>(
    '/api/students/me/activity',
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
}

export async function fetchParentChildrenOverviewApi(): Promise<ParentChildOverview[]> {
  const res = await apiRequest<{ children: ParentChildOverview[] }>(
    '/api/students/parent-overview',
    { method: 'GET' }
  );
  return Array.isArray(res.children) ? res.children : [];
}

export async function fetchTeacherStudentsOverviewApi(): Promise<TeacherStudentOverview[]> {
  const res = await apiRequest<{ students: TeacherStudentOverview[] }>(
    '/api/students/teacher-overview',
    { method: 'GET' }
  );
  return Array.isArray(res.students) ? res.students : [];
}

export async function createStudentAssignmentApi(
  studentId: string,
  payload: {
    title: string;
    description: string;
    type: Assignment['type'];
    targetSound?: string;
    dueDate: string;
  }
): Promise<Assignment> {
  const res = await apiRequest<{ assignment: Assignment }>(
    `/api/students/${encodeURIComponent(studentId)}/assignments`,
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
  return res.assignment;
}

export async function toggleStudentAssignmentApi(
  studentId: string,
  assignmentId: string
): Promise<Assignment> {
  const res = await apiRequest<{ assignment: Assignment }>(
    `/api/students/${encodeURIComponent(studentId)}/assignments/${encodeURIComponent(assignmentId)}/toggle`,
    { method: 'PATCH' }
  );
  return res.assignment;
}

export async function fetchHomeworkSubmissionsApi(
  studentId: string
): Promise<HomeworkSubmission[]> {
  const res = await apiRequest<{ submissions: HomeworkSubmission[] }>(
    `/api/students/${encodeURIComponent(studentId)}/homework-submissions`,
    { method: 'GET' }
  );
  return Array.isArray(res.submissions) ? res.submissions : [];
}

export async function submitHomeworkAudioApi(
  studentId: string,
  assignmentId: string,
  payload: { audioDataUrl: string; durationSec: number; studentNote?: string }
): Promise<HomeworkSubmission> {
  const res = await apiRequest<{ submission: HomeworkSubmission }>(
    `/api/students/${encodeURIComponent(studentId)}/assignments/${encodeURIComponent(assignmentId)}/submit-audio`,
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
  return res.submission;
}

export async function reviewHomeworkSubmissionApi(
  studentId: string,
  assignmentId: string,
  payload: { teacherScore: number; teacherComment: string; teacherAudioUrl?: string }
): Promise<{ submission: HomeworkSubmission; assignment: Assignment | null }> {
  return apiRequest<{ submission: HomeworkSubmission; assignment: Assignment | null }>(
    `/api/students/${encodeURIComponent(studentId)}/assignments/${encodeURIComponent(assignmentId)}/review`,
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
}

export async function fetchChatRoomsApi(): Promise<{
  rooms: ChatRoomSummary[];
  totalUnread: number;
}> {
  const res = await apiRequest<{ rooms: ChatRoomSummary[]; totalUnread: number }>(
    '/api/students/chat/rooms',
    { method: 'GET' }
  );
  return {
    rooms: Array.isArray(res.rooms) ? res.rooms : [],
    totalUnread: typeof res.totalUnread === 'number' ? res.totalUnread : 0,
  };
}

export async function fetchStudentChatApi(
  studentId: string,
  channel: ChatChannel = 'teacher_parent'
): Promise<ChatMessageRecord[]> {
  const res = await apiRequest<{ messages: ChatMessageRecord[] }>(
    `/api/students/${encodeURIComponent(studentId)}/chat?channel=${encodeURIComponent(channel)}`,
    { method: 'GET' }
  );
  return Array.isArray(res.messages) ? res.messages : [];
}

export async function sendStudentChatMessageApi(
  studentId: string,
  payload: {
    channel?: ChatChannel;
    text?: string;
    stickerId?: string;
    audioDataUrl?: string;
    durationSec?: number;
  }
): Promise<ChatMessageRecord> {
  const res = await apiRequest<{ message: ChatMessageRecord }>(
    `/api/students/${encodeURIComponent(studentId)}/chat`,
    {
      method: 'POST',
      body: payload as unknown as Record<string, unknown>,
    }
  );
  return res.message;
}

export async function markChatRoomReadApi(
  studentId: string,
  channel: ChatChannel
): Promise<{ studentId: string; channel: ChatChannel; lastReadAt: string }> {
  return apiRequest<{ studentId: string; channel: ChatChannel; lastReadAt: string }>(
    `/api/students/${encodeURIComponent(studentId)}/chat/read`,
    {
      method: 'POST',
      body: { channel },
    }
  );
}

export async function generatePersonalPlan14DayApi(payload: {
  studentName: string;
  lang: 'uz' | 'ru' | 'en' | 'kaa';
  weakSounds: string[];
  diagnosticScore?: number | null;
}): Promise<PersonalPlan14Day> {
  const res = await apiRequest<{ plan: PersonalPlan14Day }>('/api/gemini/personal-plan', {
    method: 'POST',
    body: payload as unknown as Record<string, unknown>,
    auth: false,
  });
  return res.plan;
}

