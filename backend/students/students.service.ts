/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import crypto from 'crypto';
import { DatabaseService } from '../database/database.service.ts';
import {
  BackendUserRole,
  PublicUserRecord,
  StoredUserRecord,
  sanitizeUser,
} from '../database/user.schema.ts';
import {
  StoredAssignmentRecord,
  StoredStudentActivityRecord,
  StudentActivityType,
} from '../database/student-data.schema.ts';
import {
  ChatChannel,
  StoredChatMessageRecord,
  StoredHomeworkSubmissionRecord,
} from '../database/collaboration.schema.ts';
import { realtimeHub } from '../realtime/realtime-hub.ts';
import { ChatMediaService } from '../chat-media/chat-media.service.ts';
import { buildAttachmentPreviewText } from '../chat-media/chat-attachment.util.ts';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const AUDIO_DATA_URL_PATTERN =
  /^data:audio\/(webm|ogg|mp4|mpeg|wav|m4a|x-m4a|aac|3gpp)(;codecs=[a-zA-Z0-9._-]+)?;base64,[A-Za-z0-9+/=]+$/;
const MAX_AUDIO_DATA_URL_LENGTH = 1_500_000; // ~1.1MB binary audio cap

function pickLatestIso(...candidates: Array<string | null | undefined>): string | null {
  let latestMs = -Infinity;
  let latestIso: string | null = null;
  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms) && ms > latestMs) {
      latestMs = ms;
      latestIso = raw;
    }
  }
  return latestIso;
}

function validateAudioDataUrl(raw: unknown, required: boolean): string {
  if (raw === undefined || raw === null || raw === '') {
    if (required) {
      throw new BadRequestException('Ovozli yozuv kiritilmadi');
    }
    return '';
  }
  if (typeof raw !== 'string') {
    throw new BadRequestException('Ovozli yozuv formati noto‘g‘ri');
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    if (required) throw new BadRequestException('Ovozli yozuv kiritilmadi');
    return '';
  }
  if (trimmed.length > MAX_AUDIO_DATA_URL_LENGTH) {
    throw new BadRequestException('Ovozli yozuv hajmi juda katta (maksimal 60 soniya yozing)');
  }
  if (!AUDIO_DATA_URL_PATTERN.test(trimmed)) {
    throw new BadRequestException('Faqat xavfsiz audio format (MP4/M4A/AAC/WebM/WAV/OGG) ruxsat etiladi');
  }
  return trimmed;
}
const VALID_ASSIGNMENT_TYPES = ['pronunciation', 'story', 'diagnostic', 'exercise'] as const;
const VALID_ACTIVITY_TYPES: StudentActivityType[] = [
  'exercise',
  'pronunciation',
  'diagnostic',
  'warmup',
  'story',
  'assignment',
  'mastery',
  'ai_practice',
];

function sanitizePlainValue(value: unknown, depth: number = 0): unknown {
  if (depth > 11) return null;
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.slice(0, 4000);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    return value.slice(0, 200).map((item) => sanitizePlainValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    const entries = Object.entries(value as Record<string, unknown>).slice(0, 120);
    for (const [key, val] of entries) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      out[key] = sanitizePlainValue(val, depth + 1);
    }
    return out;
  }
  return null;
}

export interface ParentChildOverviewItem {
  child: PublicUserRecord;
  teacher: {
    id: string;
    name: string;
    organization?: string;
    phone?: string;
    avatar: string;
  } | null;
  progress: Record<string, unknown> | null;
  progressUpdatedAt: string | null;
  assignments: StoredAssignmentRecord[];
  activities: StoredStudentActivityRecord[];
  isOnline: boolean;
  lastSeenAt: string | null;
}

export interface TeacherStudentOverviewItem {
  student: PublicUserRecord;
  parents: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  }[];
  progress: Record<string, unknown> | null;
  progressUpdatedAt: string | null;
  assignments: StoredAssignmentRecord[];
  activities: StoredStudentActivityRecord[];
  isOnline: boolean;
  lastSeenAt: string | null;
}

@Injectable()
export class StudentsService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(ChatMediaService) private readonly chatMediaService: ChatMediaService
  ) {}

  async getMyStudentData(actor: PublicUserRecord): Promise<{
    progress: Record<string, unknown> | null;
    updatedAt: string | null;
    assignments: StoredAssignmentRecord[];
    activities: StoredStudentActivityRecord[];
  }> {
    if (actor.role !== 'student') {
      throw new ForbiddenException('Faqat o‘quvchi hisobi o‘z progressini yuklay oladi');
    }

    const [progressRecord, assignments, activities] = await Promise.all([
      this.db.getStudentProgress(actor.id),
      this.db.listAssignmentsByStudent(actor.id),
      this.db.listActivitiesByStudent(actor.id, 30),
    ]);

    return {
      progress: progressRecord?.progress || null,
      updatedAt: progressRecord?.updatedAt || null,
      assignments,
      activities,
    };
  }

  async saveMyStudentProgress(
    actor: PublicUserRecord,
    rawProgress: unknown
  ): Promise<{ updatedAt: string }> {
    if (actor.role !== 'student') {
      throw new ForbiddenException('Faqat o‘quvchi o‘z progressini saqlay oladi');
    }

    if (!rawProgress || typeof rawProgress !== 'object' || Array.isArray(rawProgress)) {
      throw new BadRequestException('Progress ma’lumoti noto‘g‘ri formatda');
    }

    const sanitized = sanitizePlainValue(rawProgress) as Record<string, unknown>;
    const mergedProgress = {
      ...sanitized,
      studentName: actor.name,
      grade:
        typeof sanitized.grade === 'string' && sanitized.grade.trim()
          ? sanitized.grade.trim()
          : actor.organization || '1-sinf',
    };

    const saved = await this.db.upsertStudentProgress(actor.id, mergedProgress);
    realtimeHub.touchUserActivity(actor.id, saved.updatedAt);

    // Broadcast real-time progress snapshot to linked parents & assigned teacher
    const recipients = await realtimeHub.resolveStudentStakeholderIds(actor.id);
    realtimeHub.broadcastToUsers(
      recipients.filter((id) => id !== actor.id),
      {
        type: 'student:progress_updated',
        studentId: actor.id,
        studentName: actor.name,
        progress: saved.progress,
        updatedAt: saved.updatedAt,
      }
    );

    return { updatedAt: saved.updatedAt };
  }

  async recordMyStudentActivity(
    actor: PublicUserRecord,
    input: {
      type?: unknown;
      moduleKey?: unknown;
      title?: unknown;
      detail?: unknown;
      isSuccess?: unknown;
      score?: unknown;
      starsEarned?: unknown;
      targetSound?: unknown;
      level?: unknown;
      progress?: unknown;
    }
  ): Promise<{ activity: StoredStudentActivityRecord; progressUpdatedAt: string | null }> {
    if (actor.role !== 'student') {
      throw new ForbiddenException('Faqat o‘quvchi faollik qayd eta oladi');
    }

    const title = typeof input?.title === 'string' ? input.title.trim().slice(0, 140) : '';
    if (!title) {
      throw new BadRequestException('Faollik sarlavhasi ko‘rsatilmadi');
    }

    const rawType = typeof input?.type === 'string' ? input.type.trim() : 'exercise';
    const type: StudentActivityType = VALID_ACTIVITY_TYPES.includes(rawType as StudentActivityType)
      ? (rawType as StudentActivityType)
      : 'exercise';

    const activityRecord: StoredStudentActivityRecord = {
      id: `act-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      studentId: actor.id,
      studentName: actor.name,
      type,
      moduleKey:
        typeof input?.moduleKey === 'string' && input.moduleKey.trim()
          ? input.moduleKey.trim().slice(0, 40)
          : undefined,
      title,
      detail:
        typeof input?.detail === 'string' ? input.detail.trim().slice(0, 320) : '',
      isSuccess: typeof input?.isSuccess === 'boolean' ? input.isSuccess : undefined,
      score:
        typeof input?.score === 'number' && !Number.isNaN(input.score)
          ? Math.max(0, Math.min(100, Math.round(input.score)))
          : undefined,
      starsEarned:
        typeof input?.starsEarned === 'number' && !Number.isNaN(input.starsEarned)
          ? Math.max(0, Math.min(500, Math.round(input.starsEarned)))
          : undefined,
      targetSound:
        typeof input?.targetSound === 'string' && input.targetSound.trim()
          ? input.targetSound.trim().toUpperCase().slice(0, 8)
          : undefined,
      level:
        typeof input?.level === 'number' && !Number.isNaN(input.level)
          ? Math.max(1, Math.min(20, Math.round(input.level)))
          : undefined,
      createdAt: new Date().toISOString(),
    };

    const savedActivity = await this.db.addStudentActivity(activityRecord);

    // If the latest progress snapshot accompanied the activity, persist atomically for zero-lag dashboards
    let savedProgress: Record<string, unknown> | null = null;
    let progressUpdatedAt: string | null = null;
    if (input?.progress && typeof input.progress === 'object' && !Array.isArray(input.progress)) {
      const sanitized = sanitizePlainValue(input.progress) as Record<string, unknown>;
      const mergedProgress = {
        ...sanitized,
        studentName: actor.name,
        grade:
          typeof sanitized.grade === 'string' && sanitized.grade.trim()
            ? sanitized.grade.trim()
            : actor.organization || '1-sinf',
      };
      const upserted = await this.db.upsertStudentProgress(actor.id, mergedProgress);
      savedProgress = upserted.progress;
      progressUpdatedAt = upserted.updatedAt;
    }

    realtimeHub.touchUserActivity(actor.id, savedActivity.createdAt);

    // Immediately broadcast to linked parents, assigned teacher, and superadmins
    const recipients = await realtimeHub.resolveStudentStakeholderIds(actor.id);
    realtimeHub.broadcastToUsers(recipients, {
      type: 'student:activity',
      studentId: actor.id,
      studentName: actor.name,
      activity: savedActivity,
      progress: savedProgress,
      progressUpdatedAt,
    });

    return { activity: savedActivity, progressUpdatedAt };
  }

  async getParentChildrenOverview(
    actor: PublicUserRecord
  ): Promise<ParentChildOverviewItem[]> {
    if (actor.role !== 'parent') {
      throw new ForbiddenException('Faqat ota-ona o‘z farzandlari ma’lumotlarini ko‘ra oladi');
    }

    const allUsers = await this.db.findAll();
    const freshParent = allUsers.find((u) => u.id === actor.id);
    const parentChildIds = new Set([
      ...(actor.childrenIds || []),
      ...(freshParent?.childrenIds || []),
    ]);

    const linkedChildren = allUsers.filter(
      (u) =>
        u.role === 'student' &&
        (parentChildIds.has(u.id) ||
          u.createdBy === actor.id ||
          (Array.isArray(u.parentIds) && u.parentIds.includes(actor.id)))
    );

    const userById = new Map(allUsers.map((u) => [u.id, u]));

    const overview = await Promise.all(
      linkedChildren.map(async (child) => {
        const [progressRec, assignments, activities] = await Promise.all([
          this.db.getStudentProgress(child.id),
          this.db.listAssignmentsByStudent(child.id),
          this.db.listActivitiesByStudent(child.id, 40),
        ]);

        const teacherDoc = child.assignedTeacherId
          ? userById.get(child.assignedTeacherId)
          : undefined;

        const isOnline = realtimeHub.isUserOnline(child.id);
        const lastSeenAt = pickLatestIso(
          realtimeHub.getLastSeenAt(child.id),
          activities[0]?.createdAt,
          progressRec?.updatedAt
        );

        return {
          child: sanitizeUser(child),
          teacher:
            teacherDoc && teacherDoc.role === 'teacher'
              ? {
                  id: teacherDoc.id,
                  name: teacherDoc.name,
                  organization: teacherDoc.organization || undefined,
                  phone: teacherDoc.phone || undefined,
                  avatar: teacherDoc.avatar || '👩‍🏫',
                }
              : null,
          progress: progressRec?.progress || null,
          progressUpdatedAt: progressRec?.updatedAt || null,
          assignments,
          activities,
          isOnline,
          lastSeenAt,
        };
      })
    );

    return overview;
  }

  async getTeacherStudentsOverview(
    actor: PublicUserRecord
  ): Promise<TeacherStudentOverviewItem[]> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat logoped/ustoz yoki SuperAdmin o‘quvchilar monitoringini ko‘ra oladi');
    }

    const allUsers = await this.db.findAll();
    const freshTeacher = allUsers.find((u) => u.id === actor.id);
    const assignedSet = new Set([
      ...(actor.assignedStudentIds || []),
      ...(freshTeacher?.assignedStudentIds || []),
    ]);

    const managedStudents = allUsers.filter((u) => {
      if (u.role !== 'student') return false;
      if (actor.role === 'superadmin') return true;
      return (
        u.assignedTeacherId === actor.id ||
        u.createdBy === actor.id ||
        assignedSet.has(u.id)
      );
    });

    const overview = await Promise.all(
      managedStudents.map(async (student) => {
        const [progressRec, assignments, activities] = await Promise.all([
          this.db.getStudentProgress(student.id),
          this.db.listAssignmentsByStudent(student.id),
          this.db.listActivitiesByStudent(student.id, 40),
        ]);

        const parentIdSet = new Set(student.parentIds || []);
        const parents = allUsers
          .filter(
            (u) =>
              u.role === 'parent' &&
              (parentIdSet.has(u.id) || (u.childrenIds || []).includes(student.id))
          )
          .map((p) => ({
            id: p.id,
            name: p.name,
            email: p.email,
            phone: p.phone || undefined,
          }));

        const isOnline = realtimeHub.isUserOnline(student.id);
        const lastSeenAt = pickLatestIso(
          realtimeHub.getLastSeenAt(student.id),
          activities[0]?.createdAt,
          progressRec?.updatedAt
        );

        return {
          student: sanitizeUser(student),
          parents,
          progress: progressRec?.progress || null,
          progressUpdatedAt: progressRec?.updatedAt || null,
          assignments,
          activities,
          isOnline,
          lastSeenAt,
        };
      })
    );

    return overview;
  }

  async createAssignmentForStudent(
    actor: PublicUserRecord,
    studentId: string,
    input: {
      title?: unknown;
      description?: unknown;
      type?: unknown;
      targetSound?: unknown;
      dueDate?: unknown;
    }
  ): Promise<StoredAssignmentRecord> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat logoped/ustoz yoki SuperAdmin topshiriq bera oladi');
    }

    const cleanStudentId = String(studentId || '').trim();
    const studentDoc = await this.db.findById(cleanStudentId);
    if (!studentDoc || studentDoc.role !== 'student') {
      throw new NotFoundException('O‘quvchi topilmadi');
    }

    if (actor.role === 'teacher') {
      const teacherDoc = await this.db.findById(actor.id);
      const assignedSet = new Set(teacherDoc?.assignedStudentIds || []);
      const managesStudent =
        studentDoc.assignedTeacherId === actor.id ||
        studentDoc.createdBy === actor.id ||
        assignedSet.has(studentDoc.id);
      if (!managesStudent) {
        throw new ForbiddenException('Siz faqat o‘zingizga biriktirilgan o‘quvchiga vazifa bera olasiz');
      }
    }

    const title = typeof input?.title === 'string' ? input.title.trim().slice(0, 140) : '';
    if (!title || title.length < 2) {
      throw new BadRequestException('Topshiriq nomini kiriting');
    }

    const rawType = typeof input?.type === 'string' ? input.type.trim() : 'pronunciation';
    const type = VALID_ASSIGNMENT_TYPES.includes(rawType as any)
      ? (rawType as StoredAssignmentRecord['type'])
      : 'pronunciation';

    const description =
      typeof input?.description === 'string' && input.description.trim()
        ? input.description.trim().slice(0, 500)
        : 'Topshiriqni ilova orqali bajaring.';

    const targetSound =
      typeof input?.targetSound === 'string' ? input.targetSound.trim().slice(0, 12) : undefined;
    const dueDate =
      typeof input?.dueDate === 'string' && input.dueDate.trim()
        ? input.dueDate.trim().slice(0, 60)
        : 'Ertaga, 18:00';

    const record: StoredAssignmentRecord = {
      id: `asg-${crypto.randomBytes(6).toString('hex')}`,
      studentId: studentDoc.id,
      teacherId: actor.id,
      title,
      description,
      type,
      targetSound: type === 'pronunciation' ? targetSound : undefined,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const created = await this.db.createAssignment(record);

    const recipients = await realtimeHub.resolveStudentStakeholderIds(studentDoc.id);
    realtimeHub.broadcastToUsers(recipients, {
      type: 'student:assignment_updated',
      action: 'created',
      studentId: studentDoc.id,
      studentName: studentDoc.name,
      assignment: created,
    });

    return created;
  }

  async toggleAssignment(
    actor: PublicUserRecord,
    studentId: string,
    assignmentId: string
  ): Promise<StoredAssignmentRecord> {
    const cleanStudentId = String(studentId || '').trim();
    const cleanAssignmentId = String(assignmentId || '').trim();

    const studentDoc = await this.db.findById(cleanStudentId);
    if (!studentDoc || studentDoc.role !== 'student') {
      throw new NotFoundException('O‘quvchi topilmadi');
    }

    // Strict ownership verification per role
    if (actor.role === 'student') {
      if (actor.id !== studentDoc.id) {
        throw new ForbiddenException('Faqat o‘z topshirig‘ingizni belgilashingiz mumkin');
      }
    } else if (actor.role === 'parent') {
      const parentDoc = await this.db.findById(actor.id);
      const childSet = new Set(parentDoc?.childrenIds || []);
      const isOwnChild =
        childSet.has(studentDoc.id) ||
        studentDoc.createdBy === actor.id ||
        (studentDoc.parentIds || []).includes(actor.id);
      if (!isOwnChild) {
        throw new ForbiddenException('Faqat o‘z farzandingiz topshirig‘ini belgilashingiz mumkin');
      }
    } else if (actor.role === 'teacher') {
      const teacherDoc = await this.db.findById(actor.id);
      const assignedSet = new Set(teacherDoc?.assignedStudentIds || []);
      const managesStudent =
        studentDoc.assignedTeacherId === actor.id || assignedSet.has(studentDoc.id);
      if (!managesStudent) {
        throw new ForbiddenException('Faqat o‘z o‘quvchingiz topshirig‘ini o‘zgartira olasiz');
      }
    }

    const updated = await this.db.toggleAssignmentCompletion(cleanStudentId, cleanAssignmentId);
    if (!updated) {
      throw new NotFoundException('Topshiriq topilmadi');
    }

    const recipients = await realtimeHub.resolveStudentStakeholderIds(studentDoc.id);
    realtimeHub.broadcastToUsers(recipients, {
      type: 'student:assignment_updated',
      action: 'toggled',
      studentId: studentDoc.id,
      studentName: studentDoc.name,
      assignment: updated,
    });

    // If marked completed, also record in live activity feed & broadcast
    if (updated.completed) {
      const actRecord = await this.db.addStudentActivity({
        id: `act-asg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        studentId: studentDoc.id,
        studentName: studentDoc.name,
        type: 'assignment',
        moduleKey: updated.type,
        title: `Uyga vazifa bajarildi: ${updated.title}`,
        detail: updated.targetSound
          ? `«${updated.targetSound}» tovushi bo‘yicha logoped vazifasi yakunlandi.`
          : 'Logoped tomonidan biriktirilgan topshiriq bajarildi deb belgilandi.',
        isSuccess: true,
        targetSound: updated.targetSound,
        createdAt: new Date().toISOString(),
      });

      realtimeHub.broadcastToUsers(recipients, {
        type: 'student:activity',
        studentId: studentDoc.id,
        studentName: studentDoc.name,
        activity: actRecord,
        progress: null,
        progressUpdatedAt: null,
      });
    }

    return updated;
  }

  private async assertStudentAccess(
    actor: PublicUserRecord,
    studentId: string
  ) {
    const cleanStudentId = String(studentId || '').trim();
    const studentDoc = await this.db.findById(cleanStudentId);
    if (!studentDoc || studentDoc.role !== 'student') {
      throw new NotFoundException('O‘quvchi topilmadi');
    }

    if (actor.role === 'superadmin') {
      return studentDoc;
    }

    if (actor.role === 'student') {
      if (actor.id !== studentDoc.id) {
        throw new ForbiddenException('Siz faqat o‘z ma’lumotlaringizga kira olasiz');
      }
      return studentDoc;
    }

    if (actor.role === 'parent') {
      const parentDoc = await this.db.findById(actor.id);
      const childSet = new Set(parentDoc?.childrenIds || []);
      const isOwnChild =
        childSet.has(studentDoc.id) ||
        studentDoc.createdBy === actor.id ||
        (studentDoc.parentIds || []).includes(actor.id);
      if (!isOwnChild) {
        throw new ForbiddenException('Siz faqat o‘z farzandingiz ma’lumotlariga kira olasiz');
      }
      return studentDoc;
    }

    if (actor.role === 'teacher') {
      const teacherDoc = await this.db.findById(actor.id);
      const assignedSet = new Set(teacherDoc?.assignedStudentIds || []);
      const managesStudent =
        studentDoc.assignedTeacherId === actor.id ||
        studentDoc.createdBy === actor.id ||
        assignedSet.has(studentDoc.id);
      if (!managesStudent) {
        throw new ForbiddenException('Siz faqat o‘zingizga biriktirilgan o‘quvchiga kira olasiz');
      }
      return studentDoc;
    }

    throw new ForbiddenException('Ruxsat etilmagan');
  }

  async listHomeworkSubmissions(
    actor: PublicUserRecord,
    studentId: string
  ): Promise<StoredHomeworkSubmissionRecord[]> {
    const studentDoc = await this.assertStudentAccess(actor, studentId);
    return this.db.listHomeworkSubmissionsByStudent(studentDoc.id);
  }

  async getTeacherHomeworkInbox(actor: PublicUserRecord): Promise<{
    items: Array<
      StoredHomeworkSubmissionRecord & {
        studentName: string;
        studentAvatar: string;
        assignmentTitle: string;
        assignmentType: string;
        targetSound?: string;
        dueDate: string;
      }
    >;
    pendingCount: number;
    reviewedCount: number;
  }> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat logoped/ustoz yoki SuperAdmin kirishi mumkin');
    }

    const allUsers = await this.db.findAll();
    const myStudents = allUsers.filter((u) => {
      if (u.role !== 'student') return false;
      if (actor.role === 'superadmin') return true;
      return (
        u.assignedTeacherId === actor.id ||
        (actor.assignedStudentIds || []).includes(u.id)
      );
    });
    const studentMap = new Map(myStudents.map((s) => [s.id, s]));
    const studentIds = myStudents.map((s) => s.id);
    if (studentIds.length === 0) {
      return { items: [], pendingCount: 0, reviewedCount: 0 };
    }

    const [submissions, assignments] = await Promise.all([
      this.db.listHomeworkSubmissionsByStudents(studentIds),
      this.db.listAssignmentsByStudents(studentIds),
    ]);
    const assignmentMap = new Map(assignments.map((a) => [a.id, a]));

    const items = submissions
      .map((sub) => {
        const st = studentMap.get(sub.studentId);
        const asg = assignmentMap.get(sub.assignmentId);
        return {
          ...sub,
          studentName: st?.name || sub.submittedByName || 'O‘quvchi',
          studentAvatar: st?.avatar || '👦',
          assignmentTitle: asg?.title || 'Uyga vazifa',
          assignmentType: asg?.type || 'pronunciation',
          targetSound: asg?.targetSound,
          dueDate: asg?.dueDate || '',
        };
      })
      .sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === 'submitted' ? -1 : 1;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });

    const pendingCount = items.filter((i) => i.status === 'submitted').length;
    const reviewedCount = items.length - pendingCount;
    return { items, pendingCount, reviewedCount };
  }

  async submitHomeworkAudio(
    actor: PublicUserRecord,
    studentId: string,
    assignmentId: string,
    input: {
      audioDataUrl?: unknown;
      durationSec?: unknown;
      studentNote?: unknown;
    }
  ): Promise<StoredHomeworkSubmissionRecord> {
    if (actor.role !== 'student' && actor.role !== 'parent') {
      throw new ForbiddenException('Faqat o‘quvchi yoki ota-ona ovozli vazifa topshira oladi');
    }

    const studentDoc = await this.assertStudentAccess(actor, studentId);
    const cleanAssignmentId = String(assignmentId || '').trim();
    const assignments = await this.db.listAssignmentsByStudent(studentDoc.id);
    const assignment = assignments.find((a) => a.id === cleanAssignmentId);
    if (!assignment) {
      throw new NotFoundException('Uyga vazifa topilmadi');
    }

    const audioDataUrl = validateAudioDataUrl(input?.audioDataUrl, true);
    const durationSec =
      typeof input?.durationSec === 'number' && Number.isFinite(input.durationSec)
        ? Math.max(1, Math.min(180, Math.round(input.durationSec)))
        : 5;
    const studentNote =
      typeof input?.studentNote === 'string' ? input.studentNote.trim().slice(0, 300) : '';

    const record: StoredHomeworkSubmissionRecord = {
      id: `hsub-${crypto.randomBytes(6).toString('hex')}`,
      assignmentId: assignment.id,
      studentId: studentDoc.id,
      teacherId: assignment.teacherId || studentDoc.assignedTeacherId || '',
      submittedById: actor.id,
      submittedByName: actor.name,
      audioDataUrl,
      durationSec,
      studentNote: studentNote || undefined,
      status: 'submitted',
      createdAt: new Date().toISOString(),
    };

    const saved = await this.db.upsertHomeworkSubmission(record);

    const recipients = await realtimeHub.resolveStudentStakeholderIds(studentDoc.id);
    realtimeHub.broadcastToUsers(recipients, {
      type: 'student:homework_submitted',
      studentId: studentDoc.id,
      studentName: studentDoc.name,
      submission: saved,
    });

    await this.db.addStudentActivity({
      id: `act-hsub-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      studentId: studentDoc.id,
      studentName: studentDoc.name,
      type: 'assignment',
      moduleKey: 'homework_audio',
      title: `Ovozli uyga vazifa yuborildi: ${assignment.title}`,
      detail: `${durationSec} soniyalik audio yozuv logoped tekshiruviga yuborildi.`,
      isSuccess: true,
      targetSound: assignment.targetSound,
      createdAt: new Date().toISOString(),
    });

    return saved;
  }

  async reviewHomeworkSubmission(
    actor: PublicUserRecord,
    studentId: string,
    assignmentId: string,
    input: {
      teacherScore?: unknown;
      teacherComment?: unknown;
      teacherAudioUrl?: unknown;
    }
  ): Promise<{
    submission: StoredHomeworkSubmissionRecord;
    assignment: StoredAssignmentRecord | null;
  }> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat logoped/ustoz yoki SuperAdmin uyga vazifani baholay oladi');
    }

    const studentDoc = await this.assertStudentAccess(actor, studentId);
    const cleanAssignmentId = String(assignmentId || '').trim();
    const existing = await this.db.findHomeworkSubmissionByAssignment(
      studentDoc.id,
      cleanAssignmentId
    );
    if (!existing) {
      throw new NotFoundException('Ovozli yozuv topilmadi');
    }

    const rawScore = Number(input?.teacherScore);
    const teacherScore =
      Number.isFinite(rawScore) ? Math.max(1, Math.min(5, Math.round(rawScore))) : 5;
    const teacherComment =
      typeof input?.teacherComment === 'string'
        ? input.teacherComment.trim().slice(0, 600)
        : '';
    const teacherAudioUrl = validateAudioDataUrl(input?.teacherAudioUrl, false);

    if (!teacherComment && !teacherAudioUrl) {
      throw new BadRequestException('Matnli yoki ovozli sharh qoldiring');
    }

    const updatedSub = await this.db.updateHomeworkSubmission(
      studentDoc.id,
      cleanAssignmentId,
      {
        status: 'reviewed',
        teacherScore,
        teacherComment: teacherComment || undefined,
        teacherAudioUrl: teacherAudioUrl || undefined,
        reviewedByName: actor.name,
        reviewedAt: new Date().toISOString(),
      }
    );

    if (!updatedSub) {
      throw new NotFoundException('Ovozli yozuv topilmadi');
    }

    const updatedAssignment = await this.db.markAssignmentCompletedWithScore(
      studentDoc.id,
      cleanAssignmentId,
      teacherScore * 20,
      teacherComment || undefined
    );

    const recipients = await realtimeHub.resolveStudentStakeholderIds(studentDoc.id);
    realtimeHub.broadcastToUsers(recipients, {
      type: 'student:homework_reviewed',
      studentId: studentDoc.id,
      studentName: studentDoc.name,
      submission: updatedSub,
      assignment: updatedAssignment,
    });

    return { submission: updatedSub, assignment: updatedAssignment };
  }

  private normalizeChatChannel(
    input: unknown,
    actorRole: BackendUserRole
  ): ChatChannel {
    if (input === 'teacher_student') return 'teacher_student';
    if (input === 'teacher_parent') return 'teacher_parent';
    return actorRole === 'student' ? 'teacher_student' : 'teacher_parent';
  }

  private assertChannelReadAccess(actor: PublicUserRecord, channel: ChatChannel): void {
    if (actor.role === 'student' && channel === 'teacher_parent') {
      throw new ForbiddenException('O‘quvchi ustoz va ota-ona chatiga kira olmaydi');
    }
  }

  private assertChannelWriteAccess(actor: PublicUserRecord, channel: ChatChannel): void {
    if (channel === 'teacher_parent') {
      if (actor.role !== 'parent' && actor.role !== 'teacher' && actor.role !== 'superadmin') {
        throw new ForbiddenException('Ustoz va ota-ona chatida faqat ustoz va ota-ona yozisha oladi');
      }
      return;
    }
    // teacher_student channel: Parent has strictly read-only child-safety oversight
    if (actor.role === 'parent') {
      throw new ForbiddenException(
        'Ota-ona ustoz va farzand suhbatini faqat nazorat (o‘qish) rejimida ko‘ra oladi'
      );
    }
    if (actor.role !== 'student' && actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Ushbu kanalda yozishga ruxsat yo‘q');
    }
  }

  async listChatRooms(actor: PublicUserRecord): Promise<{
    rooms: Array<{
      studentId: string;
      studentName: string;
      studentAvatar: string;
      studentGrade?: string;
      channel: ChatChannel;
      canSend: boolean;
      isReadOnlyOversight: boolean;
      counterpartName: string;
      counterpartRole: BackendUserRole;
      counterpartAvatar: string;
      counterpartOnline: boolean;
      unreadCount: number;
      lastMessageText: string;
      lastMessageAt: string | null;
      lastMessageSenderName?: string;
    }>;
    totalUnread: number;
  }> {
    const allUsers = await this.db.findAll();
    const userById = new Map<string, StoredUserRecord>();
    allUsers.forEach((u) => userById.set(u.id, u));

    let targetStudents: StoredUserRecord[] = [];

    if (actor.role === 'student') {
      const self = userById.get(actor.id);
      if (self) targetStudents = [self];
    } else if (actor.role === 'parent') {
      const parentDoc = userById.get(actor.id);
      const childIds = new Set(parentDoc?.childrenIds || []);
      targetStudents = allUsers.filter(
        (u) =>
          u.role === 'student' &&
          (childIds.has(u.id) || u.createdBy === actor.id || (u.parentIds || []).includes(actor.id))
      );
    } else if (actor.role === 'teacher') {
      const teacherDoc = userById.get(actor.id);
      const assignedIds = new Set(teacherDoc?.assignedStudentIds || []);
      targetStudents = allUsers.filter(
        (u) =>
          u.role === 'student' &&
          (u.assignedTeacherId === actor.id || u.createdBy === actor.id || assignedIds.has(u.id))
      );
    } else if (actor.role === 'superadmin') {
      targetStudents = allUsers.filter((u) => u.role === 'student');
    }

    if (targetStudents.length === 0) {
      return { rooms: [], totalUnread: 0 };
    }

    const [allMessages, readStates] = await Promise.all([
      this.db.listChatMessagesForStudents(targetStudents.map((s) => s.id)),
      this.db.listChatReadStatesForUser(actor.id),
    ]);

    const readMap = new Map<string, string>();
    readStates.forEach((rs) => {
      readMap.set(`${rs.studentId}::${rs.channel}`, rs.lastReadAt);
    });

    const msgMap = new Map<string, StoredChatMessageRecord[]>();
    allMessages.forEach((m) => {
      const ch: ChatChannel = m.channel === 'teacher_student' ? 'teacher_student' : 'teacher_parent';
      const key = `${m.studentId}::${ch}`;
      const list = msgMap.get(key) || [];
      list.push(m);
      msgMap.set(key, list);
    });

    const resolveTeacherForStudent = (st: StoredUserRecord): StoredUserRecord | null => {
      if (st.assignedTeacherId && userById.has(st.assignedTeacherId)) {
        return userById.get(st.assignedTeacherId) || null;
      }
      return (
        allUsers.find(
          (u) => u.role === 'teacher' && (u.assignedStudentIds || []).includes(st.id)
        ) || null
      );
    };

    const resolveParentForStudent = (st: StoredUserRecord): StoredUserRecord | null => {
      for (const pid of st.parentIds || []) {
        const p = userById.get(pid);
        if (p && p.role === 'parent') return p;
      }
      if (st.createdBy) {
        const creator = userById.get(st.createdBy);
        if (creator && creator.role === 'parent') return creator;
      }
      return (
        allUsers.find((u) => u.role === 'parent' && (u.childrenIds || []).includes(st.id)) || null
      );
    };

    const rooms: Array<{
      studentId: string;
      studentName: string;
      studentAvatar: string;
      studentGrade?: string;
      channel: ChatChannel;
      canSend: boolean;
      isReadOnlyOversight: boolean;
      counterpartName: string;
      counterpartRole: BackendUserRole;
      counterpartAvatar: string;
      counterpartOnline: boolean;
      unreadCount: number;
      lastMessageText: string;
      lastMessageAt: string | null;
      lastMessageSenderName?: string;
    }> = [];

    for (const st of targetStudents) {
      const teacher = resolveTeacherForStudent(st);
      const parent = resolveParentForStudent(st);
      const channelsForActor: ChatChannel[] =
        actor.role === 'student'
          ? ['teacher_student']
          : ['teacher_parent', 'teacher_student'];

      for (const channel of channelsForActor) {
        const key = `${st.id}::${channel}`;
        const msgs = msgMap.get(key) || [];
        const lastReadAt = readMap.get(key) || '';
        const unreadCount = msgs.filter(
          (m) => m.senderId !== actor.id && (!lastReadAt || m.createdAt > lastReadAt)
        ).length;
        const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;

        let counterpartName = teacher?.name || 'Logoped';
        let counterpartRole: BackendUserRole = 'teacher';
        let counterpartAvatar = teacher?.avatar || '👩‍🏫';
        let counterpartId = teacher?.id || '';

        if (actor.role === 'teacher' || actor.role === 'superadmin') {
          if (channel === 'teacher_parent') {
            counterpartName = parent?.name || `${st.name} (Ota-ona)`;
            counterpartRole = 'parent';
            counterpartAvatar = parent?.avatar || '👨‍👩‍👧';
            counterpartId = parent?.id || '';
          } else {
            counterpartName = st.name;
            counterpartRole = 'student';
            counterpartAvatar = st.avatar || '🧒';
            counterpartId = st.id;
          }
        } else if (actor.role === 'parent') {
          counterpartName = teacher?.name || 'Logoped';
          counterpartRole = 'teacher';
          counterpartAvatar = teacher?.avatar || '👩‍🏫';
          counterpartId = teacher?.id || '';
        } else if (actor.role === 'student') {
          counterpartName = teacher?.name || 'Logoped ustoz';
          counterpartRole = 'teacher';
          counterpartAvatar = teacher?.avatar || '👩‍🏫';
          counterpartId = teacher?.id || '';
        }

        const isReadOnlyOversight = actor.role === 'parent' && channel === 'teacher_student';
        const canSend = !isReadOnlyOversight;

        const lastPreview = lastMsg
          ? lastMsg.text
            ? lastMsg.text
            : lastMsg.attachments && lastMsg.attachments.length > 0
              ? buildAttachmentPreviewText(lastMsg.attachments)
              : lastMsg.stickerEmoji
                ? `${lastMsg.stickerEmoji}`
                : lastMsg.audioDataUrl
                  ? `🎙️ ${lastMsg.durationSec || 1}s`
                  : ''
          : '';

        rooms.push({
          studentId: st.id,
          studentName: st.name,
          studentAvatar: st.avatar || '🧒',
          studentGrade: st.organization || undefined,
          channel,
          canSend,
          isReadOnlyOversight,
          counterpartName,
          counterpartRole,
          counterpartAvatar,
          counterpartOnline: counterpartId ? realtimeHub.isUserOnline(counterpartId) : false,
          unreadCount,
          lastMessageText: lastPreview,
          lastMessageAt: lastMsg?.createdAt || null,
          lastMessageSenderName: lastMsg?.senderName,
        });
      }
    }

    rooms.sort((a, b) => {
      if (a.unreadCount !== b.unreadCount) return b.unreadCount - a.unreadCount;
      if (a.lastMessageAt && b.lastMessageAt) {
        return b.lastMessageAt.localeCompare(a.lastMessageAt);
      }
      if (a.lastMessageAt) return -1;
      if (b.lastMessageAt) return 1;
      return a.studentName.localeCompare(b.studentName);
    });

    const totalUnread = rooms.reduce((sum, r) => sum + r.unreadCount, 0);
    return { rooms, totalUnread };
  }

  async listStudentChat(
    actor: PublicUserRecord,
    studentId: string,
    rawChannel?: unknown
  ): Promise<StoredChatMessageRecord[]> {
    const channel = this.normalizeChatChannel(rawChannel, actor.role);
    this.assertChannelReadAccess(actor, channel);
    const studentDoc = await this.assertStudentAccess(actor, studentId);
    const messages = await this.db.listChatMessagesByStudent(studentDoc.id, channel, 120);
    return messages.map((m) =>
      m.attachments && m.attachments.length > 0
        ? {
            ...m,
            attachments: this.chatMediaService.decorateSummariesForViewer(m.attachments, actor.id),
          }
        : m
    );
  }

  async markChatRoomRead(
    actor: PublicUserRecord,
    studentId: string,
    rawChannel?: unknown
  ): Promise<{ studentId: string; channel: ChatChannel; lastReadAt: string }> {
    const channel = this.normalizeChatChannel(rawChannel, actor.role);
    this.assertChannelReadAccess(actor, channel);
    const studentDoc = await this.assertStudentAccess(actor, studentId);
    const saved = await this.db.upsertChatReadState(
      actor.id,
      studentDoc.id,
      channel,
      new Date().toISOString()
    );
    return {
      studentId: studentDoc.id,
      channel,
      lastReadAt: saved.lastReadAt,
    };
  }

  async sendStudentChatMessage(
    actor: PublicUserRecord,
    studentId: string,
    input: {
      channel?: unknown;
      text?: unknown;
      stickerId?: unknown;
      audioDataUrl?: unknown;
      durationSec?: unknown;
      attachmentIds?: unknown;
    }
  ): Promise<StoredChatMessageRecord> {
    const ALLOWED_STICKERS: Record<string, string> = {
      hello: '👋',
      done: '⭐',
      help: '🙋',
      thanks: '🙏',
      happy: '😄',
      love_practice: '🎯',
      bravo: '🏆',
      keep_going: '💪',
      great_voice: '👏',
      star_gift: '🌟',
    };

    const channel = this.normalizeChatChannel(input?.channel, actor.role);
    this.assertChannelWriteAccess(actor, channel);

    const studentDoc = await this.assertStudentAccess(actor, studentId);
    const text = typeof input?.text === 'string' ? input.text.trim().slice(0, 1000) : '';
    const rawStickerId = typeof input?.stickerId === 'string' ? input.stickerId.trim() : '';
    let stickerId: string | undefined;
    let stickerEmoji: string | undefined;
    if (rawStickerId) {
      if (!Object.prototype.hasOwnProperty.call(ALLOWED_STICKERS, rawStickerId)) {
        throw new BadRequestException('Noto‘g‘ri stiker tanlandi');
      }
      stickerId = rawStickerId;
      stickerEmoji = ALLOWED_STICKERS[rawStickerId];
    }

    const audioDataUrl = validateAudioDataUrl(input?.audioDataUrl, false);
    const durationSec =
      typeof input?.durationSec === 'number' && Number.isFinite(input.durationSec)
        ? Math.max(1, Math.min(120, Math.round(input.durationSec)))
        : undefined;

    const attachments = await this.chatMediaService.resolveAttachmentsForMessage(
      actor,
      { scope: 'direct', studentId: studentDoc.id, channel },
      input?.attachmentIds
    );

    if (!text && !audioDataUrl && !stickerId && attachments.length === 0) {
      throw new BadRequestException('Xabar matni, rasm, video, fayl, stiker yoki ovozli xabar kiriting');
    }

    const nowIso = new Date().toISOString();
    const record: StoredChatMessageRecord = {
      id: `chat-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      studentId: studentDoc.id,
      channel,
      senderId: actor.id,
      senderRole: actor.role,
      senderName: actor.name,
      text,
      stickerId,
      stickerEmoji,
      audioDataUrl: audioDataUrl || undefined,
      durationSec,
      ...(attachments.length > 0 ? { attachments } : {}),
      createdAt: nowIso,
    };

    const saved = await this.db.addChatMessage(record);
    await this.db.upsertChatReadState(actor.id, studentDoc.id, channel, nowIso);
    realtimeHub.touchUserActivity(actor.id, nowIso);

    const recipients = await realtimeHub.resolveChatChannelRecipientIds(studentDoc.id, channel);
    realtimeHub.broadcastToUsers(recipients, {
      type: 'student:chat_message',
      studentId: studentDoc.id,
      studentName: studentDoc.name,
      channel,
      message: saved,
    });

    return saved.attachments && saved.attachments.length > 0
      ? {
          ...saved,
          attachments: this.chatMediaService.decorateSummariesForViewer(
            saved.attachments,
            actor.id
          ),
        }
      : saved;
  }
}

