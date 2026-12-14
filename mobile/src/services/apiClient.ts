import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  AppLanguage,
  AuthCodeRequestResponse,
  AuthUser,
  ChatAttachmentRecord,
  ChatChannel,
  ChatMessageRecord,
  ChatRoomSummary,
  FindEmailByPhoneResponse,
  HomeworkSubmission,
  MyProfileResponse,
  ParentChildOverview,
  PersonalPlan14Day,
  PronunciationEvaluationResult,
  StudentActivityEvent,
  StudentActivityType,
  StudentAssignment,
  TeacherOption,
  TeacherStudentOverview,
  UpdateMyProfilePayload,
  UserProgress,
  UserRole,
} from '../types';

const TOKEN_STORAGE_KEY = '@notiq_kids_mobile_token_v1';
const USER_STORAGE_KEY = '@notiq_kids_mobile_user_v1';
const API_URL_STORAGE_KEY = '@notiq_kids_mobile_api_url_v1';

const FALLBACK_SERVER_URL =
  'https://ais-dev-ixylwyqjavfgzw6bl4npzs-1024238668540.asia-east1.run.app';

function resolveDefaultBaseUrl(): string {
  const envUrl =
    typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL
      ? process.env.EXPO_PUBLIC_API_URL.trim()
      : '';
  if (envUrl) return envUrl.replace(/\/+$/, '');

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) {
    const origin = window.location.origin;
    if (!origin.includes(':8081') && !origin.includes(':19006')) {
      return origin.replace(/\/+$/, '');
    }
  }

  return FALLBACK_SERVER_URL;
}

class MobileApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'MobileApiError';
    this.status = status;
  }
}

class MobileApiClient {
  private baseUrl: string = resolveDefaultBaseUrl();
  private token: string | null = null;
  private initialized = false;

  async init(): Promise<{ token: string | null; user: AuthUser | null; baseUrl: string }> {
    if (this.initialized) {
      const cachedUser = await this.getCachedUser();
      return { token: this.token, user: cachedUser, baseUrl: this.baseUrl };
    }

    try {
      const [storedUrl, storedToken, storedUserRaw] = await Promise.all([
        AsyncStorage.getItem(API_URL_STORAGE_KEY),
        AsyncStorage.getItem(TOKEN_STORAGE_KEY),
        AsyncStorage.getItem(USER_STORAGE_KEY),
      ]);

      if (storedUrl && /^https?:\/\//i.test(storedUrl.trim())) {
        this.baseUrl = storedUrl.trim().replace(/\/+$/, '');
      }
      this.token = storedToken || null;
      this.initialized = true;

      const user = storedUserRaw ? (JSON.parse(storedUserRaw) as AuthUser) : null;
      return { token: this.token, user, baseUrl: this.baseUrl };
    } catch {
      this.initialized = true;
      return { token: null, user: null, baseUrl: this.baseUrl };
    }
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  getToken(): string | null {
    return this.token;
  }

  getAuthHeaders(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  resolveMediaUrl(url: string): string {
    const clean = String(url || '').trim();
    if (!clean) return '';
    if (/^https?:\/\//i.test(clean)) return clean;
    const normalizedPath = clean.startsWith('/') ? clean : `/${clean}`;
    return `${this.baseUrl}${normalizedPath}`;
  }

  async setBaseUrl(url: string): Promise<string> {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(cleaned)) {
      throw new Error('Server manzili http:// yoki https:// bilan boshlanishi kerak');
    }
    this.baseUrl = cleaned;
    await AsyncStorage.setItem(API_URL_STORAGE_KEY, cleaned);
    return cleaned;
  }

  async resetBaseUrl(): Promise<string> {
    this.baseUrl = resolveDefaultBaseUrl();
    await AsyncStorage.removeItem(API_URL_STORAGE_KEY);
    return this.baseUrl;
  }

  async saveSession(token: string, user: AuthUser): Promise<void> {
    this.token = token;
    await Promise.all([
      AsyncStorage.setItem(TOKEN_STORAGE_KEY, token),
      AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user)),
    ]);
  }

  async clearSession(): Promise<void> {
    this.token = null;
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
      AsyncStorage.removeItem(USER_STORAGE_KEY),
    ]);
  }

  async getCachedUser(): Promise<AuthUser | null> {
    try {
      const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }

  private async request<T>(
    path: string,
    options: {
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      body?: Record<string, unknown>;
      auth?: boolean;
    } = {}
  ): Promise<T> {
    const { method = 'GET', body, auth = true } = options;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
    if (auth && this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const url = `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new MobileApiError(
        'Serverga ulanib bo‘lmadi. Internet yoki server manzilini tekshiring.',
        0
      );
    }

    let data: any = null;
    try {
      const text = await res.text();
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      const msg =
        (Array.isArray(data?.message) ? data.message[0] : data?.message) ||
        data?.error ||
        `Server xatosi (${res.status})`;
      throw new MobileApiError(String(msg), res.status);
    }

    return data as T;
  }

  // ===== AUTH =====
  async getAuthStatus(): Promise<{
    needsSuperAdminSetup: boolean;
    needsBootstrap: boolean;
    dbMode?: string;
    smtpConfigured?: boolean;
  }> {
    const res = await this.request<{
      needsSuperAdminSetup?: boolean;
      needsBootstrap?: boolean;
      dbMode?: string;
      smtpConfigured?: boolean;
    }>('/api/auth/status', { auth: false });
    const needs = Boolean(res.needsSuperAdminSetup ?? res.needsBootstrap);
    return {
      needsSuperAdminSetup: needs,
      needsBootstrap: needs,
      dbMode: res.dbMode,
      smtpConfigured: res.smtpConfigured,
    };
  }

  async bootstrapSuperAdmin(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const data = await this.request<{ token: string; user: AuthUser }>(
      '/api/auth/bootstrap-superadmin',
      { method: 'POST', body: payload, auth: false }
    );
    await this.saveSession(data.token, data.user);
    return data;
  }

  async login(payload: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const data = await this.request<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    await this.saveSession(data.token, data.user);
    return data;
  }

  async registerParent(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const data = await this.request<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    await this.saveSession(data.token, data.user);
    return data;
  }

  async requestEmailLoginCode(email: string): Promise<AuthCodeRequestResponse> {
    return this.request<AuthCodeRequestResponse>('/api/auth/email-code/request', {
      method: 'POST',
      body: { email },
      auth: false,
    });
  }

  async verifyEmailLoginCode(payload: {
    email: string;
    code: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const data = await this.request<{ token: string; user: AuthUser }>(
      '/api/auth/email-code/verify',
      { method: 'POST', body: payload, auth: false }
    );
    await this.saveSession(data.token, data.user);
    return data;
  }

  async requestPasswordResetCode(email: string): Promise<AuthCodeRequestResponse> {
    return this.request<AuthCodeRequestResponse>('/api/auth/password-reset/request', {
      method: 'POST',
      body: { email },
      auth: false,
    });
  }

  async confirmPasswordReset(payload: {
    email: string;
    code: string;
    newPassword: string;
  }): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>('/api/auth/password-reset/confirm', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  }

  async recoverEmailByPhone(phone: string): Promise<FindEmailByPhoneResponse> {
    return this.request<FindEmailByPhoneResponse>('/api/auth/recover-email', {
      method: 'POST',
      body: { phone },
      auth: false,
    });
  }

  async getMe(): Promise<{ user: AuthUser }> {
    return this.request('/api/auth/me');
  }

  async logout(): Promise<void> {
    try {
      if (this.token) {
        await this.request('/api/auth/logout', { method: 'POST' });
      }
    } catch {
      // ignore network error on logout
    } finally {
      await this.clearSession();
    }
  }

  // ===== USERS & SELF PROFILE =====
  async getMyProfile(): Promise<MyProfileResponse> {
    const data = await this.request<MyProfileResponse>('/api/users/me/profile');
    if (data?.user && this.token) {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
    }
    return data;
  }

  async updateMyProfile(payload: UpdateMyProfilePayload): Promise<MyProfileResponse> {
    const data = await this.request<MyProfileResponse>('/api/users/me/profile', {
      method: 'PATCH',
      body: payload as unknown as Record<string, unknown>,
    });
    if (data?.user && this.token) {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
    }
    return data;
  }

  async deleteMyAccount(password: string): Promise<{ deleted: boolean; id: string }> {
    const data = await this.request<{ deleted: boolean; id: string }>('/api/users/me/profile', {
      method: 'DELETE',
      body: { password },
    });
    await this.clearSession();
    return data;
  }

  async listUsers(): Promise<AuthUser[]> {
    const data = await this.request<{ users: AuthUser[] }>('/api/users');
    return data.users || [];
  }

  async listActiveTeachers(): Promise<TeacherOption[]> {
    const data = await this.request<{ teachers: TeacherOption[] }>('/api/users/teachers');
    return data.teachers || [];
  }

  async createUser(payload: {
    name: string;
    role: UserRole;
    email: string;
    password: string;
    phone?: string;
    organization?: string;
    linkedStudentId?: string;
    linkedParentId?: string;
    assignedTeacherId?: string;
  }): Promise<AuthUser> {
    const data = await this.request<{ user: AuthUser }>('/api/users', {
      method: 'POST',
      body: payload,
    });
    return data.user;
  }

  async toggleUserStatus(userId: string): Promise<AuthUser> {
    const data = await this.request<{ user: AuthUser }>(
      `/api/users/${encodeURIComponent(userId)}/status`,
      { method: 'PATCH' }
    );
    return data.user;
  }

  async deleteUser(userId: string): Promise<{ deleted: boolean }> {
    return this.request(`/api/users/${encodeURIComponent(userId)}`, { method: 'DELETE' });
  }

  async linkStudentToTeacher(studentId: string, teacherId: string): Promise<void> {
    await this.request('/api/users/link-student-teacher', {
      method: 'POST',
      body: { studentId, teacherId },
    });
  }

  // ===== STUDENTS & REAL-TIME SYNC =====
  async getMyStudentData(): Promise<{
    progress: Record<string, unknown> | null;
    updatedAt: string | null;
    assignments: StudentAssignment[];
    activities: StudentActivityEvent[];
  }> {
    return this.request('/api/students/me/progress');
  }

  async saveMyStudentProgress(progress: UserProgress): Promise<{ updatedAt: string }> {
    return this.request('/api/students/me/progress', {
      method: 'PUT',
      body: { progress },
    });
  }

  async recordMyStudentActivity(payload: {
    type: StudentActivityType;
    moduleKey?: string;
    title: string;
    detail?: string;
    isSuccess?: boolean;
    score?: number;
    starsEarned?: number;
    targetSound?: string;
    level?: number;
    progress?: UserProgress;
  }): Promise<{ activity: StudentActivityEvent; progressUpdatedAt: string | null }> {
    return this.request('/api/students/me/activity', {
      method: 'POST',
      body: payload,
    });
  }

  async getParentOverview(): Promise<ParentChildOverview[]> {
    const data = await this.request<{ children: ParentChildOverview[] }>(
      '/api/students/parent-overview'
    );
    return data.children || [];
  }

  async getTeacherOverview(): Promise<TeacherStudentOverview[]> {
    const data = await this.request<{ students: TeacherStudentOverview[] }>(
      '/api/students/teacher-overview'
    );
    return data.students || [];
  }

  async createAssignment(
    studentId: string,
    payload: {
      title: string;
      description?: string;
      type: StudentAssignment['type'];
      targetSound?: string;
      dueDate?: string;
    }
  ): Promise<StudentAssignment> {
    const data = await this.request<{ assignment: StudentAssignment }>(
      `/api/students/${encodeURIComponent(studentId)}/assignments`,
      { method: 'POST', body: payload }
    );
    return data.assignment;
  }

  async toggleAssignment(studentId: string, assignmentId: string): Promise<StudentAssignment> {
    const data = await this.request<{ assignment: StudentAssignment }>(
      `/api/students/${encodeURIComponent(studentId)}/assignments/${encodeURIComponent(assignmentId)}/toggle`,
      { method: 'PATCH' }
    );
    return data.assignment;
  }

  // ===== VOICE HOMEWORK =====
  async fetchHomeworkSubmissions(studentId: string): Promise<HomeworkSubmission[]> {
    const data = await this.request<{ submissions: HomeworkSubmission[] }>(
      `/api/students/${encodeURIComponent(studentId)}/homework-submissions`
    );
    return Array.isArray(data.submissions) ? data.submissions : [];
  }

  async submitHomeworkAudio(
    studentId: string,
    assignmentId: string,
    payload: { audioDataUrl: string; durationSec: number; studentNote?: string }
  ): Promise<HomeworkSubmission> {
    const data = await this.request<{ submission: HomeworkSubmission }>(
      `/api/students/${encodeURIComponent(studentId)}/assignments/${encodeURIComponent(assignmentId)}/submit-audio`,
      { method: 'POST', body: payload }
    );
    return data.submission;
  }

  async reviewHomeworkSubmission(
    studentId: string,
    assignmentId: string,
    payload: { teacherScore: number; teacherComment: string; teacherAudioUrl?: string }
  ): Promise<{ submission: HomeworkSubmission; assignment: StudentAssignment | null }> {
    return this.request(
      `/api/students/${encodeURIComponent(studentId)}/assignments/${encodeURIComponent(assignmentId)}/review`,
      { method: 'POST', body: payload }
    );
  }

  // ===== DUAL-CHANNEL LIVE CHAT =====
  async fetchChatRooms(): Promise<{ rooms: ChatRoomSummary[]; totalUnread: number }> {
    const data = await this.request<{ rooms: ChatRoomSummary[]; totalUnread: number }>(
      '/api/students/chat/rooms'
    );
    return {
      rooms: Array.isArray(data.rooms) ? data.rooms : [],
      totalUnread: typeof data.totalUnread === 'number' ? data.totalUnread : 0,
    };
  }

  async fetchStudentChat(
    studentId: string,
    channel: ChatChannel = 'teacher_parent'
  ): Promise<ChatMessageRecord[]> {
    const data = await this.request<{ messages: ChatMessageRecord[] }>(
      `/api/students/${encodeURIComponent(studentId)}/chat?channel=${encodeURIComponent(channel)}`
    );
    return Array.isArray(data.messages) ? data.messages : [];
  }

  async sendStudentChatMessage(
    studentId: string,
    payload: {
      channel: ChatChannel;
      text?: string;
      stickerId?: string;
      audioDataUrl?: string;
      durationSec?: number;
      attachmentIds?: string[];
    }
  ): Promise<ChatMessageRecord> {
    const data = await this.request<{ message: ChatMessageRecord }>(
      `/api/students/${encodeURIComponent(studentId)}/chat`,
      { method: 'POST', body: payload }
    );
    return data.message;
  }

  async uploadChatAttachment(
    file: { uri: string; name: string; mimeType: string; webFile?: File },
    target:
      | { scope: 'direct'; studentId: string; channel: ChatChannel }
      | { scope: 'group'; groupId: string }
  ): Promise<ChatAttachmentRecord> {
    const formData = new FormData();
    if (Platform.OS === 'web') {
      if (file.webFile) {
        formData.append('file', file.webFile, file.name);
      } else {
        const fetched = await fetch(file.uri);
        const blob = await fetched.blob();
        formData.append('file', blob, file.name);
      }
    } else {
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream',
      } as unknown as Blob);
    }

    formData.append('scope', target.scope);
    if (target.scope === 'direct') {
      formData.append('studentId', target.studentId);
      formData.append('channel', target.channel);
    } else {
      formData.append('groupId', target.groupId);
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const res = await fetch(`${this.baseUrl}/api/chat-media/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.attachment) {
      const msg =
        (Array.isArray(data?.message) ? data.message[0] : data?.message) ||
        data?.error ||
        `Yuklashda xatolik (${res.status})`;
      throw new MobileApiError(String(msg), res.status);
    }

    return data.attachment as ChatAttachmentRecord;
  }

  async signChatAttachmentUrl(
    attachmentId: string
  ): Promise<{ url: string; attachment: ChatAttachmentRecord }> {
    return this.request<{ url: string; attachment: ChatAttachmentRecord }>(
      `/api/chat-media/${encodeURIComponent(attachmentId)}/sign`,
      { method: 'POST' }
    );
  }

  async markChatRoomRead(
    studentId: string,
    channel: ChatChannel
  ): Promise<{ studentId: string; channel: ChatChannel; lastReadAt: string }> {
    return this.request(`/api/students/${encodeURIComponent(studentId)}/chat/read`, {
      method: 'POST',
      body: { channel },
    });
  }

  // ===== GEMINI SERVER-PROXY AI ROUTES =====
  async evaluatePronunciation(payload: {
    audioBase64: string;
    mimeType: string;
    targetPhrase: string;
    targetSound: string;
    levelTitle?: string;
    includeAudioFeedback?: boolean;
  }): Promise<PronunciationEvaluationResult> {
    return this.request<PronunciationEvaluationResult>('/api/gemini/evaluate-pronunciation', {
      method: 'POST',
      body: { ...payload, includeAudioFeedback: false },
      auth: true,
    });
  }

  async generatePersonalPlan14Day(payload: {
    studentName: string;
    lang: AppLanguage;
    weakSounds: string[];
    diagnosticScore?: number | null;
  }): Promise<PersonalPlan14Day> {
    const res = await this.request<{ plan: PersonalPlan14Day }>('/api/gemini/personal-plan', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    return res.plan;
  }

  async sendAiTutorChat(payload: {
    message: string;
    history?: { role: 'user' | 'model'; text: string }[];
    lang?: AppLanguage;
  }): Promise<{ reply: string }> {
    const res = await this.request<{ reply?: string; text?: string }>('/api/gemini/chat', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    return { reply: res.reply || res.text || '' };
  }

  async transcribeAudio(payload: {
    audioBase64: string;
    mimeType: string;
    lang?: AppLanguage;
  }): Promise<{ transcript: string; analysis?: string }> {
    const res = await this.request<{ transcript?: string; text?: string; analysis?: string }>(
      '/api/gemini/transcribe',
      { method: 'POST', body: payload, auth: false }
    );
    return {
      transcript: res.transcript || res.text || '',
      analysis: res.analysis,
    };
  }
}

export const mobileApi = new MobileApiClient();
export { MobileApiError };
