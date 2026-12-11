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
import type { BackendUserLanguage, PublicUserRecord, StoredUserRecord } from '../database/user.schema.ts';
import { normalizeBackendLanguage } from '../database/user.schema.ts';
import type {
  CourseAnnouncementRecord,
  CourseAttendanceStatus,
  CourseCoverAccent,
  CourseJoinMethod,
  CourseLessonRecord,
  CourseLevel,
  CourseLinkedExerciseView,
  CourseModuleRecord,
  CourseSessionMode,
  CourseStatus,
  CourseVisibility,
  StoredCourseEnrollmentRecord,
  StoredCourseJoinRequestRecord,
  StoredCourseRecord,
  StoredCourseSessionRecord,
} from '../database/course.schema.ts';
import { findCourseTemplate, getCourseTemplates } from './course-templates.ts';
import { realtimeHub } from '../realtime/realtime-hub.ts';

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const AUDIO_DATA_URL_PATTERN =
  /^data:audio\/(webm|ogg|mp4|mpeg|wav|m4a|x-m4a|aac|3gpp)(;codecs=[a-zA-Z0-9._-]+)?;base64,[A-Za-z0-9+/=]+$/;
const MAX_AUDIO_DATA_URL_LENGTH = 1_800_000;

const ALLOWED_LINKED_VIEWS = new Set<string>([
  'talaffuz',
  'tovush',
  'rasm',
  'soz',
  'gap',
  'hikoya',
  'hikoyachalar',
  'artikulyatsiya',
  'tez_aytish',
  'diagnostika',
]);

const ALLOWED_ACCENTS = new Set<string>(['emerald', 'indigo', 'amber', 'sky', 'rose']);
const ALLOWED_LEVELS = new Set<string>(['boshlangich', 'orta', 'yuqori']);
const ALLOWED_SOUNDS = new Set<string>(['ALL', 'R', 'L', 'S', 'SH', 'CH', 'Q']);

function generateSecureCode(prefix: string, segments: number, len: number): string {
  const parts: string[] = [];
  for (let s = 0; s < segments; s++) {
    const bytes = crypto.randomBytes(len);
    let seg = '';
    for (let i = 0; i < len; i++) {
      seg += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
    }
    parts.push(seg);
  }
  return `${prefix}-${parts.join('-')}`;
}

function validateSafeHttpsUrl(raw: unknown, fieldName: string): string | undefined {
  if (raw === undefined || raw === null) return undefined;
  const clean = String(raw).trim();
  if (!clean) return undefined;
  if (clean.length > 500) {
    throw new BadRequestException(`${fieldName} juda uzun`);
  }
  let parsed: URL;
  try {
    parsed = new URL(clean);
  } catch {
    throw new BadRequestException(`${fieldName} noto‘g‘ri havola formatida`);
  }
  if (parsed.protocol !== 'https:') {
    throw new BadRequestException(`${fieldName} faqat xavfsiz https:// havola bo‘lishi kerak`);
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.startsWith('169.254.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.')
  ) {
    throw new BadRequestException(`${fieldName} ruxsat etilmagan manzil`);
  }
  return parsed.toString();
}

function validateAudioDataUrl(raw: unknown): string | undefined {
  if (raw === undefined || raw === null) return undefined;
  const clean = String(raw).trim();
  if (!clean) return undefined;
  if (clean.length > MAX_AUDIO_DATA_URL_LENGTH) {
    throw new BadRequestException('Audio fayl hajmi juda katta (maks. 1.5 MB)');
  }
  if (!AUDIO_DATA_URL_PATTERN.test(clean)) {
    throw new BadRequestException('Audio formati qo‘llab-quvvatlanmaydi');
  }
  return clean;
}

function sanitizeModules(rawModules: unknown): CourseModuleRecord[] {
  if (!Array.isArray(rawModules)) return [];
  return rawModules.slice(0, 20).map((m: any, mIdx: number) => {
    const modId =
      typeof m?.id === 'string' && m.id.trim()
        ? m.id.trim().slice(0, 64)
        : `mod-${crypto.randomBytes(4).toString('hex')}`;
    const title = String(m?.title || '').trim().slice(0, 140);
    if (!title) {
      throw new BadRequestException('Modul nomi kiritilishi shart');
    }
    const description = String(m?.description || '').trim().slice(0, 400);
    const rawLessons = Array.isArray(m?.lessons) ? m.lessons : [];
    const lessons: CourseLessonRecord[] = rawLessons.slice(0, 30).map((l: any, lIdx: number) => {
      const lesId =
        typeof l?.id === 'string' && l.id.trim()
          ? l.id.trim().slice(0, 64)
          : `les-${crypto.randomBytes(4).toString('hex')}`;
      const lesTitle = String(l?.title || '').trim().slice(0, 160);
      if (!lesTitle) {
        throw new BadRequestException('Dars nomi kiritilishi shart');
      }
      const linkedRaw = String(l?.linkedExerciseView || '').trim();
      const linkedExerciseView = ALLOWED_LINKED_VIEWS.has(linkedRaw)
        ? (linkedRaw as CourseLinkedExerciseView)
        : undefined;
      const soundRaw = String(l?.targetSound || '').trim().toUpperCase();
      const targetSound =
        soundRaw && ALLOWED_SOUNDS.has(soundRaw) && soundRaw !== 'ALL' ? soundRaw : undefined;
      const durationMin = Math.max(
        5,
        Math.min(180, Number.isFinite(Number(l?.durationMin)) ? Math.round(Number(l.durationMin)) : 15)
      );
      const audioDurationSec =
        Number.isFinite(Number(l?.audioDurationSec)) && Number(l.audioDurationSec) > 0
          ? Math.max(1, Math.min(600, Math.round(Number(l.audioDurationSec))))
          : undefined;
      const targetAccuracyPct =
        l?.targetAccuracyPct !== undefined &&
        l?.targetAccuracyPct !== null &&
        String(l.targetAccuracyPct).trim() !== '' &&
        Number.isFinite(Number(l.targetAccuracyPct))
          ? Math.max(50, Math.min(100, Math.round(Number(l.targetAccuracyPct))))
          : undefined;
      const targetReps =
        l?.targetReps !== undefined &&
        l?.targetReps !== null &&
        String(l.targetReps).trim() !== '' &&
        Number.isFinite(Number(l.targetReps))
          ? Math.max(1, Math.min(20, Math.round(Number(l.targetReps))))
          : undefined;
      return {
        id: lesId,
        title: lesTitle,
        summary: String(l?.summary || '').trim().slice(0, 320),
        contentText: String(l?.contentText || '').trim().slice(0, 4000),
        videoUrl: validateSafeHttpsUrl(l?.videoUrl, 'Video havola'),
        audioDataUrl: validateAudioDataUrl(l?.audioDataUrl),
        audioDurationSec,
        linkedExerciseView,
        targetSound,
        targetAccuracyPct,
        targetReps,
        homeworkPrompt: String(l?.homeworkPrompt || '').trim().slice(0, 500) || undefined,
        durationMin,
        order: lIdx,
      };
    });
    return {
      id: modId,
      title,
      description,
      order: mIdx,
      lessons,
    };
  });
}

function collectLessonIds(course: StoredCourseRecord): string[] {
  const ids: string[] = [];
  for (const mod of course.modules) {
    for (const les of mod.lessons) {
      ids.push(les.id);
    }
  }
  return ids;
}

export interface CourseEnrollmentMemberView extends StoredCourseEnrollmentRecord {
  studentName: string;
  studentAvatar: string;
  studentEmail: string;
  parentCount: number;
}

export interface CourseDetailView {
  id: string;
  teacherId: string;
  teacherName: string;
  title: string;
  description: string;
  visibility: CourseVisibility;
  status: CourseStatus;
  lang: BackendUserLanguage;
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
  myEnrollment: StoredCourseEnrollmentRecord | null;
  myEnrollments: CourseEnrollmentMemberView[];
  myPendingRequest: StoredCourseJoinRequestRecord | null;
  modules: CourseModuleRecord[];
  announcements: CourseAnnouncementRecord[];
  sessions: StoredCourseSessionRecord[];
  enrollments?: CourseEnrollmentMemberView[];
  joinRequests?: StoredCourseJoinRequestRecord[];
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class CoursesService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  getTemplates(langRaw?: string) {
    const lang = normalizeBackendLanguage(langRaw);
    return { lang, templates: getCourseTemplates(lang) };
  }

  private assertCanManage(actor: PublicUserRecord, course: StoredCourseRecord): void {
    if (actor.role === 'superadmin') return;
    if (actor.role === 'teacher' && course.teacherId === actor.id) return;
    throw new ForbiddenException('Faqat kurs egasi (logoped/ustoz) bu amalni bajara oladi');
  }

  private async resolveTargetStudentForActor(
    actor: PublicUserRecord,
    requestedStudentId?: unknown
  ): Promise<StoredUserRecord> {
    if (actor.role === 'student') {
      const me = await this.db.findById(actor.id);
      if (!me) throw new NotFoundException('O‘quvchi topilmadi');
      return me;
    }

    if (actor.role === 'parent') {
      const parentDoc = await this.db.findById(actor.id);
      const childrenIds = parentDoc?.childrenIds || [];
      if (childrenIds.length === 0) {
        throw new BadRequestException('Hisobingizga biriktirilgan farzand topilmadi');
      }
      const cleanRequested = String(requestedStudentId || '').trim();
      const targetId = cleanRequested || childrenIds[0];
      if (!childrenIds.includes(targetId)) {
        throw new ForbiddenException('Faqat o‘zingizga biriktirilgan farzandingizni yoza olasiz');
      }
      const child = await this.db.findById(targetId);
      if (!child || child.role !== 'student') {
        throw new NotFoundException('Farzand hisobi topilmadi');
      }
      return child;
    }

    throw new ForbiddenException('Bu amal faqat o‘quvchi yoki ota-ona uchun');
  }

  private async syncStudentToLinkedGroup(
    course: StoredCourseRecord,
    studentId: string
  ): Promise<void> {
    if (!course.linkedGroupId) return;
    const group = await this.db.findChatGroupById(course.linkedGroupId);
    if (!group) return;
    const student = await this.db.findById(studentId);
    if (!student) return;
    const toAdd = [student.id, ...(student.parentIds || [])];
    const merged = Array.from(new Set([...group.memberIds, ...toAdd]));
    if (merged.length !== group.memberIds.length) {
      await this.db.updateChatGroup(group.id, { memberIds: merged });
    }
  }

  private async createLinkedGroupForCourse(
    teacher: PublicUserRecord,
    courseTitle: string,
    courseDescription: string,
    coverAccent: CourseCoverAccent,
    initialStudentIds: string[]
  ): Promise<string> {
    const users = await this.db.findAll();
    const userById = new Map(users.map((u) => [u.id, u]));
    const memberSet = new Set<string>([teacher.id]);
    for (const sId of initialStudentIds) {
      const st = userById.get(sId);
      if (st) {
        memberSet.add(st.id);
        for (const pId of st.parentIds || []) {
          memberSet.add(pId);
        }
      }
    }

    const nowIso = new Date().toISOString();
    const groupId = `grp-course-${crypto.randomBytes(6).toString('hex')}`;
    const group = await this.db.createChatGroup({
      id: groupId,
      name: `${courseTitle}`.slice(0, 80),
      description: courseDescription.slice(0, 260),
      avatarEmoji: 'icon:graduation',
      avatarColor: coverAccent,
      audienceType: 'mixed',
      grade: 'mixed',
      isArchived: false,
      createdById: teacher.id,
      adminIds: [teacher.id],
      memberIds: Array.from(memberSet),
      inviteCode: generateSecureCode('GRP', 2, 4),
      onlyAdminsCanPost: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    await this.db.addGroupMessage({
      id: `gmsg-${crypto.randomBytes(6).toString('hex')}`,
      groupId: group.id,
      kind: 'system',
      senderId: teacher.id,
      senderRole: teacher.role,
      senderName: teacher.name,
      text: `«${courseTitle}» kursi uchun guruh chati ochildi.`,
      createdAt: nowIso,
    });

    return group.id;
  }

  private buildCourseView(
    course: StoredCourseRecord,
    actor: PublicUserRecord,
    allEnrollments: StoredCourseEnrollmentRecord[],
    allRequests: StoredCourseJoinRequestRecord[],
    allSessions: StoredCourseSessionRecord[],
    userMap: Map<string, StoredUserRecord>
  ): CourseDetailView {
    const canManage =
      actor.role === 'superadmin' || (actor.role === 'teacher' && course.teacherId === actor.id);
    const courseEnrollments = allEnrollments.filter((e) => e.courseId === course.id);
    const courseRequests = allRequests.filter((r) => r.courseId === course.id);
    const courseSessions = allSessions.filter((s) => s.courseId === course.id);

    const actorDoc = userMap.get(actor.id);
    const relevantStudentIds =
      actor.role === 'student'
        ? [actor.id]
        : actor.role === 'parent'
          ? actorDoc?.childrenIds || []
          : [];

    const enrichedEnrollments: CourseEnrollmentMemberView[] = courseEnrollments.map((e) => {
      const st = userMap.get(e.studentId);
      return {
        ...e,
        studentName: st?.name || 'O‘quvchi',
        studentAvatar: st?.avatar || '👦',
        studentEmail: st?.email || '',
        parentCount: st?.parentIds?.length || 0,
      };
    });

    const myEnrollments = enrichedEnrollments.filter((e) =>
      relevantStudentIds.includes(e.studentId)
    );
    const myEnrollment = myEnrollments[0] || null;
    const isEnrolled = myEnrollments.length > 0;
    const myPendingRequest =
      courseRequests.find(
        (r) =>
          r.status === 'pending' &&
          (r.requesterId === actor.id || relevantStudentIds.includes(r.studentId))
      ) || null;

    const lessonCount = collectLessonIds(course).length;
    const canSeeFullContent =
      canManage || isEnrolled || (course.visibility === 'open' && course.status === 'published');

    // Enforce closed-course content confidentiality: non-enrolled users cannot inspect private lessons, invite code, or sessions.
    return {
      id: course.id,
      teacherId: course.teacherId,
      teacherName: course.teacherName,
      title: course.title,
      description: course.description,
      visibility: course.visibility,
      status: course.status,
      lang: course.lang,
      targetSound: course.targetSound,
      level: course.level,
      coverAccent: course.coverAccent,
      inviteCode: canManage ? course.inviteCode : undefined,
      linkedGroupId: canManage || isEnrolled ? course.linkedGroupId : undefined,
      moduleCount: course.modules.length,
      lessonCount,
      enrolledCount: courseEnrollments.length,
      pendingRequestsCount: courseRequests.filter((r) => r.status === 'pending').length,
      isEnrolled,
      canManage,
      myEnrollment,
      myEnrollments,
      myPendingRequest,
      modules: canSeeFullContent ? course.modules : [],
      announcements: canManage || isEnrolled ? course.announcements : [],
      sessions: canManage
        ? courseSessions
        : isEnrolled
          ? courseSessions.map((s) => ({
              ...s,
              attendance: Object.fromEntries(
                Object.entries(s.attendance).filter(([sId]) => relevantStudentIds.includes(sId))
              ),
            }))
          : [],
      enrollments: canManage ? enrichedEnrollments : undefined,
      joinRequests: canManage ? courseRequests : undefined,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
    };
  }

  async listCoursesForUser(actor: PublicUserRecord): Promise<{
    courses: CourseDetailView[];
    pendingRequestsTotal: number;
    upcomingSessionsCount: number;
  }> {
    const [allCourses, allEnrollments, allRequests, allSessions, allUsers] = await Promise.all([
      this.db.listAllCourses(),
      this.db.listAllCourseEnrollments(),
      this.db.listAllCourseJoinRequests(),
      this.db.listAllCourseSessions(),
      this.db.findAll(),
    ]);
    const userMap = new Map(allUsers.map((u) => [u.id, u]));

    const visibleCourses = allCourses.filter((c) => {
      if (actor.role === 'superadmin') return true;
      if (actor.role === 'teacher') return c.teacherId === actor.id;
      // Student & parent see all published courses (open & closed catalog cards, with closed internals stripped if not enrolled)
      return c.status === 'published';
    });

    const views = visibleCourses.map((course) =>
      this.buildCourseView(course, actor, allEnrollments, allRequests, allSessions, userMap)
    );

    const todayStr = new Date().toISOString().slice(0, 10);
    const pendingRequestsTotal = views.reduce(
      (sum, v) => sum + (v.canManage ? v.pendingRequestsCount : 0),
      0
    );
    const upcomingSessionsCount = views.reduce(
      (sum, v) => sum + v.sessions.filter((s) => s.scheduledDate >= todayStr).length,
      0
    );

    return {
      courses: views,
      pendingRequestsTotal,
      upcomingSessionsCount,
    };
  }

  async getCourseDetail(actor: PublicUserRecord, courseId: string): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) {
      throw new NotFoundException('Kurs topilmadi');
    }
    if (
      course.status !== 'published' &&
      actor.role !== 'superadmin' &&
      !(actor.role === 'teacher' && course.teacherId === actor.id)
    ) {
      throw new ForbiddenException('Ushbu kurs hozircha nashr etilmagan');
    }

    const [allEnrollments, allRequests, allSessions, allUsers] = await Promise.all([
      this.db.listAllCourseEnrollments(),
      this.db.listAllCourseJoinRequests(),
      this.db.listAllCourseSessions(),
      this.db.findAll(),
    ]);
    const userMap = new Map(allUsers.map((u) => [u.id, u]));
    return this.buildCourseView(course, actor, allEnrollments, allRequests, allSessions, userMap);
  }

  async createCourse(
    actor: PublicUserRecord,
    body: {
      title?: unknown;
      description?: unknown;
      visibility?: unknown;
      status?: unknown;
      lang?: unknown;
      targetSound?: unknown;
      level?: unknown;
      coverAccent?: unknown;
      modules?: unknown;
      createLinkedGroup?: unknown;
      initialStudentIds?: unknown;
    }
  ): Promise<CourseDetailView> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat logoped/ustoz kurs yarata oladi');
    }

    const title = String(body?.title || '').trim().slice(0, 140);
    if (title.length < 3) {
      throw new BadRequestException('Kurs nomi kamida 3 ta belgidan iborat bo‘lishi kerak');
    }
    const description = String(body?.description || '').trim().slice(0, 800);
    const visibility: CourseVisibility = body?.visibility === 'closed' ? 'closed' : 'open';
    const status: CourseStatus =
      body?.status === 'draft' || body?.status === 'archived' ? body.status : 'published';
    const lang = normalizeBackendLanguage(body?.lang || actor.preferredLang);
    const soundRaw = String(body?.targetSound || 'ALL').trim().toUpperCase();
    const targetSound = ALLOWED_SOUNDS.has(soundRaw) ? soundRaw : 'ALL';
    const levelRaw = String(body?.level || 'boshlangich').trim();
    const level: CourseLevel = ALLOWED_LEVELS.has(levelRaw)
      ? (levelRaw as CourseLevel)
      : 'boshlangich';
    const accentRaw = String(body?.coverAccent || (visibility === 'open' ? 'emerald' : 'indigo')).trim();
    const coverAccent: CourseCoverAccent = ALLOWED_ACCENTS.has(accentRaw)
      ? (accentRaw as CourseCoverAccent)
      : 'emerald';

    const modules = sanitizeModules(body?.modules);
    const initialStudentIds = Array.isArray(body?.initialStudentIds)
      ? Array.from(new Set(body.initialStudentIds.map((id) => String(id || '').trim()).filter(Boolean)))
      : [];

    const createLinkedGroup = body?.createLinkedGroup !== false;
    let linkedGroupId: string | undefined;
    if (createLinkedGroup) {
      linkedGroupId = await this.createLinkedGroupForCourse(
        actor,
        title,
        description,
        coverAccent,
        initialStudentIds
      );
    }

    const nowIso = new Date().toISOString();
    const course = await this.db.createCourse({
      id: `crs-${crypto.randomBytes(6).toString('hex')}`,
      teacherId: actor.id,
      teacherName: actor.name,
      title,
      description,
      visibility,
      status,
      lang,
      targetSound,
      level,
      coverAccent,
      inviteCode: generateSecureCode('NK', 2, 4),
      linkedGroupId,
      modules,
      announcements: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    if (initialStudentIds.length > 0) {
      await this.enrollStudentsDirectly(actor, course.id, initialStudentIds);
    }

    return this.getCourseDetail(actor, course.id);
  }

  async createCourseFromTemplate(
    actor: PublicUserRecord,
    body: {
      templateKey?: unknown;
      lang?: unknown;
      visibility?: unknown;
      createLinkedGroup?: unknown;
    }
  ): Promise<CourseDetailView> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat logoped/ustoz shablondan kurs yarata oladi');
    }
    const lang = normalizeBackendLanguage(body?.lang || actor.preferredLang);
    const tpl = findCourseTemplate(String(body?.templateKey || ''), lang);
    if (!tpl) {
      throw new NotFoundException('Kurs shabloni topilmadi');
    }
    const visibility: CourseVisibility =
      body?.visibility === 'open' || body?.visibility === 'closed'
        ? body.visibility
        : tpl.visibility;

    return this.createCourse(actor, {
      title: tpl.title,
      description: tpl.description,
      visibility,
      status: 'published',
      lang,
      targetSound: tpl.targetSound,
      level: tpl.level,
      coverAccent: tpl.coverAccent,
      createLinkedGroup: body?.createLinkedGroup !== false,
      modules: tpl.modules.map((m, mIdx) => ({
        id: `mod-${crypto.randomBytes(4).toString('hex')}`,
        title: m.title,
        description: m.description,
        order: mIdx,
        lessons: m.lessons.map((l, lIdx) => ({
          id: `les-${crypto.randomBytes(4).toString('hex')}`,
          ...l,
          order: lIdx,
        })),
      })),
    });
  }

  async updateCourse(
    actor: PublicUserRecord,
    courseId: string,
    body: {
      title?: unknown;
      description?: unknown;
      visibility?: unknown;
      status?: unknown;
      lang?: unknown;
      targetSound?: unknown;
      level?: unknown;
      coverAccent?: unknown;
      modules?: unknown;
    }
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);

    const patch: Partial<StoredCourseRecord> = {};
    if (body?.title !== undefined) {
      const title = String(body.title).trim().slice(0, 140);
      if (title.length < 3) throw new BadRequestException('Kurs nomi kamida 3 belgi bo‘lsin');
      patch.title = title;
    }
    if (body?.description !== undefined) {
      patch.description = String(body.description).trim().slice(0, 800);
    }
    if (body?.visibility === 'open' || body?.visibility === 'closed') {
      patch.visibility = body.visibility;
    }
    if (body?.status === 'draft' || body?.status === 'published' || body?.status === 'archived') {
      patch.status = body.status;
    }
    if (body?.lang !== undefined) {
      patch.lang = normalizeBackendLanguage(body.lang);
    }
    if (body?.targetSound !== undefined) {
      const s = String(body.targetSound).trim().toUpperCase();
      if (ALLOWED_SOUNDS.has(s)) patch.targetSound = s;
    }
    if (body?.level !== undefined) {
      const lvl = String(body.level).trim();
      if (ALLOWED_LEVELS.has(lvl)) patch.level = lvl as CourseLevel;
    }
    if (body?.coverAccent !== undefined) {
      const acc = String(body.coverAccent).trim();
      if (ALLOWED_ACCENTS.has(acc)) patch.coverAccent = acc as CourseCoverAccent;
    }
    if (body?.modules !== undefined) {
      patch.modules = sanitizeModules(body.modules);
    }

    const updated = await this.db.updateCourse(course.id, patch);
    if (!updated) throw new NotFoundException('Kurs topilmadi');

    // Recalculate progress percentages if modules changed
    if (patch.modules) {
      const validLessonSet = new Set(collectLessonIds(updated));
      const enrollments = await this.db.listEnrollmentsByCourse(updated.id);
      for (const enr of enrollments) {
        const cleanedCompleted = enr.completedLessonIds.filter((id) => validLessonSet.has(id));
        const pct =
          validLessonSet.size > 0
            ? Math.round((cleanedCompleted.length / validLessonSet.size) * 100)
            : 0;
        await this.db.upsertCourseEnrollment({
          ...enr,
          completedLessonIds: cleanedCompleted,
          progressPercent: pct,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    return this.getCourseDetail(actor, course.id);
  }

  async deleteCourse(actor: PublicUserRecord, courseId: string): Promise<{ deleted: true }> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);
    await this.db.deleteCourse(course.id);
    return { deleted: true };
  }

  async regenerateInviteCode(
    actor: PublicUserRecord,
    courseId: string
  ): Promise<{ inviteCode: string }> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);
    const inviteCode = generateSecureCode('NK', 2, 4);
    await this.db.updateCourse(course.id, { inviteCode });
    return { inviteCode };
  }

  private async upsertEnrollmentInternal(
    course: StoredCourseRecord,
    studentId: string,
    enrolledById: string,
    joinMethod: CourseJoinMethod
  ): Promise<StoredCourseEnrollmentRecord> {
    const existing = await this.db.findCourseEnrollment(course.id, studentId);
    if (existing) {
      await this.syncStudentToLinkedGroup(course, studentId);
      return existing;
    }
    const nowIso = new Date().toISOString();
    const saved = await this.db.upsertCourseEnrollment({
      id: `cenr-${crypto.randomBytes(6).toString('hex')}`,
      courseId: course.id,
      studentId,
      enrolledById,
      joinMethod,
      completedLessonIds: [],
      progressPercent: 0,
      enrolledAt: nowIso,
      updatedAt: nowIso,
    });
    await this.syncStudentToLinkedGroup(course, studentId);
    return saved;
  }

  async enrollInOpenCourse(
    actor: PublicUserRecord,
    courseId: string,
    studentIdRaw?: unknown
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course || course.status !== 'published') {
      throw new NotFoundException('Kurs topilmadi');
    }
    if (course.visibility !== 'open') {
      throw new ForbiddenException('Bu yopiq kurs — taklif kodi yoki ariza orqali kiring');
    }
    const student = await this.resolveTargetStudentForActor(actor, studentIdRaw);
    await this.upsertEnrollmentInternal(course, student.id, actor.id, 'open');
    return this.getCourseDetail(actor, course.id);
  }

  async joinCourseByInviteCode(
    actor: PublicUserRecord,
    inviteCodeRaw: unknown,
    studentIdRaw?: unknown
  ): Promise<CourseDetailView> {
    const cleanCode = String(inviteCodeRaw || '').trim().toUpperCase();
    if (cleanCode.length < 4) {
      throw new BadRequestException('Taklif kodini to‘g‘ri kiriting');
    }
    const course = await this.db.findCourseByInviteCode(cleanCode);
    if (!course || course.status !== 'published') {
      throw new NotFoundException('Ushbu taklif kodi bo‘yicha faol kurs topilmadi');
    }
    const student = await this.resolveTargetStudentForActor(actor, studentIdRaw);
    await this.upsertEnrollmentInternal(course, student.id, actor.id, 'invite_code');
    return this.getCourseDetail(actor, course.id);
  }

  async requestClosedCourseJoin(
    actor: PublicUserRecord,
    courseId: string,
    body: { studentId?: unknown; note?: unknown }
  ): Promise<{ request: StoredCourseJoinRequestRecord }> {
    const course = await this.db.findCourseById(courseId);
    if (!course || course.status !== 'published') {
      throw new NotFoundException('Kurs topilmadi');
    }
    const student = await this.resolveTargetStudentForActor(actor, body?.studentId);
    const alreadyEnrolled = await this.db.findCourseEnrollment(course.id, student.id);
    if (alreadyEnrolled) {
      throw new BadRequestException('O‘quvchi ushbu kursga allaqachon a’zo');
    }

    const existingRequests = await this.db.listAllCourseJoinRequests();
    const duplicate = existingRequests.find(
      (r) => r.courseId === course.id && r.studentId === student.id && r.status === 'pending'
    );
    if (duplicate) {
      return { request: duplicate };
    }

    const note = String(body?.note || '').trim().slice(0, 400);
    const request = await this.db.createCourseJoinRequest({
      id: `creq-${crypto.randomBytes(6).toString('hex')}`,
      courseId: course.id,
      requesterId: actor.id,
      requesterRole: actor.role,
      requesterName: actor.name,
      studentId: student.id,
      studentName: student.name,
      note,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    realtimeHub.broadcastToUsers([course.teacherId], {
      type: 'course:join_request',
      courseId: course.id,
      courseTitle: course.title,
      request,
    });

    return { request };
  }

  async reviewJoinRequest(
    actor: PublicUserRecord,
    courseId: string,
    requestId: string,
    decisionRaw: unknown
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);

    const decision = decisionRaw === 'approved' ? 'approved' : decisionRaw === 'rejected' ? 'rejected' : null;
    if (!decision) {
      throw new BadRequestException('Qaror «approved» yoki «rejected» bo‘lishi kerak');
    }

    const allReqs = await this.db.listAllCourseJoinRequests();
    const reqDoc = allReqs.find((r) => r.id === requestId && r.courseId === course.id);
    if (!reqDoc) throw new NotFoundException('Ariza topilmadi');

    await this.db.updateCourseJoinRequest(reqDoc.id, {
      status: decision,
      reviewedById: actor.id,
      reviewedAt: new Date().toISOString(),
    });

    if (decision === 'approved') {
      await this.upsertEnrollmentInternal(course, reqDoc.studentId, actor.id, 'request_approved');
    }

    return this.getCourseDetail(actor, course.id);
  }

  async enrollStudentsDirectly(
    actor: PublicUserRecord,
    courseId: string,
    studentIdsRaw: unknown
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);

    const ids = Array.isArray(studentIdsRaw)
      ? Array.from(new Set(studentIdsRaw.map((id) => String(id || '').trim()).filter(Boolean)))
      : [];
    if (ids.length === 0) {
      throw new BadRequestException('Kamida bitta o‘quvchini tanlang');
    }

    for (const sId of ids) {
      const student = await this.db.findById(sId);
      if (!student || student.role !== 'student') continue;
      await this.upsertEnrollmentInternal(course, student.id, actor.id, 'teacher_added');
    }

    return this.getCourseDetail(actor, course.id);
  }

  async removeEnrolledStudent(
    actor: PublicUserRecord,
    courseId: string,
    studentId: string
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);
    await this.db.deleteCourseEnrollment(course.id, studentId);
    return this.getCourseDetail(actor, course.id);
  }

  async toggleLessonCompletion(
    actor: PublicUserRecord,
    courseId: string,
    lessonId: string,
    body?: { studentId?: unknown; completed?: unknown }
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');

    const allLessonIds = collectLessonIds(course);
    if (!allLessonIds.includes(lessonId)) {
      throw new NotFoundException('Dars topilmadi');
    }

    let targetStudentId: string;
    if (actor.role === 'teacher' || actor.role === 'superadmin') {
      this.assertCanManage(actor, course);
      targetStudentId = String(body?.studentId || '').trim();
      if (!targetStudentId) throw new BadRequestException('O‘quvchi tanlanmagan');
    } else {
      const student = await this.resolveTargetStudentForActor(actor, body?.studentId);
      targetStudentId = student.id;
    }

    const enrollment = await this.db.findCourseEnrollment(course.id, targetStudentId);
    if (!enrollment) {
      throw new ForbiddenException('Avval ushbu kursga a’zo bo‘ling');
    }

    const completedSet = new Set(enrollment.completedLessonIds);
    const shouldComplete =
      typeof body?.completed === 'boolean' ? body.completed : !completedSet.has(lessonId);
    if (shouldComplete) {
      completedSet.add(lessonId);
    } else {
      completedSet.delete(lessonId);
    }

    const completedLessonIds = Array.from(completedSet).filter((id) => allLessonIds.includes(id));
    const progressPercent =
      allLessonIds.length > 0
        ? Math.round((completedLessonIds.length / allLessonIds.length) * 100)
        : 0;

    let certificateCode = enrollment.certificateCode;
    let certificateIssuedAt = enrollment.certificateIssuedAt;
    if (progressPercent >= 100 && allLessonIds.length > 0 && !certificateCode) {
      const year = new Date().getFullYear();
      certificateCode = generateSecureCode(`NK-CERT-${year}`, 1, 6);
      certificateIssuedAt = new Date().toISOString();
    }

    await this.db.upsertCourseEnrollment({
      ...enrollment,
      completedLessonIds,
      progressPercent,
      certificateCode,
      certificateIssuedAt,
      updatedAt: new Date().toISOString(),
    });

    return this.getCourseDetail(actor, course.id);
  }

  async createSession(
    actor: PublicUserRecord,
    courseId: string,
    body: {
      title?: unknown;
      scheduledDate?: unknown;
      startTime?: unknown;
      durationMin?: unknown;
      mode?: unknown;
      meetingUrl?: unknown;
      notes?: unknown;
    }
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);

    const title = String(body?.title || '').trim().slice(0, 140);
    if (title.length < 2) {
      throw new BadRequestException('Mashg‘ulot nomini kiriting');
    }
    const scheduledDate = String(body?.scheduledDate || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate)) {
      throw new BadRequestException('Sana YYYY-MM-DD formatida bo‘lishi kerak');
    }
    const startTime = String(body?.startTime || '10:00').trim();
    if (!/^\d{2}:\d{2}$/.test(startTime)) {
      throw new BadRequestException('Vaqt HH:mm formatida bo‘lishi kerak');
    }
    const durationMin = Math.max(
      10,
      Math.min(180, Number.isFinite(Number(body?.durationMin)) ? Math.round(Number(body.durationMin)) : 30)
    );
    const mode: CourseSessionMode = body?.mode === 'offline' ? 'offline' : 'online';
    const meetingUrl = validateSafeHttpsUrl(body?.meetingUrl, 'Uchrashuv havolasi');
    const notes = String(body?.notes || '').trim().slice(0, 400) || undefined;

    const nowIso = new Date().toISOString();
    await this.db.createCourseSession({
      id: `cses-${crypto.randomBytes(6).toString('hex')}`,
      courseId: course.id,
      teacherId: course.teacherId,
      title,
      scheduledDate,
      startTime,
      durationMin,
      mode,
      meetingUrl,
      notes,
      attendance: {},
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    return this.getCourseDetail(actor, course.id);
  }

  async updateSessionAttendance(
    actor: PublicUserRecord,
    courseId: string,
    sessionId: string,
    attendanceRaw: unknown
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);

    const allSessions = await this.db.listAllCourseSessions();
    const session = allSessions.find((s) => s.id === sessionId && s.courseId === course.id);
    if (!session) throw new NotFoundException('Mashg‘ulot topilmadi');

    if (!attendanceRaw || typeof attendanceRaw !== 'object' || Array.isArray(attendanceRaw)) {
      throw new BadRequestException('Davomat ma’lumoti noto‘g‘ri');
    }

    const nextAttendance: Record<string, CourseAttendanceStatus> = { ...session.attendance };
    for (const [studentId, status] of Object.entries(attendanceRaw as Record<string, unknown>)) {
      const cleanSId = String(studentId || '').trim();
      if (!cleanSId) continue;
      if (status === 'present' || status === 'absent' || status === 'late') {
        nextAttendance[cleanSId] = status;
      }
    }

    await this.db.updateCourseSession(session.id, { attendance: nextAttendance });
    return this.getCourseDetail(actor, course.id);
  }

  async deleteSession(
    actor: PublicUserRecord,
    courseId: string,
    sessionId: string
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);
    await this.db.deleteCourseSession(sessionId);
    return this.getCourseDetail(actor, course.id);
  }

  async addAnnouncement(
    actor: PublicUserRecord,
    courseId: string,
    body: { text?: unknown; pinned?: unknown; broadcastToGroup?: unknown }
  ): Promise<CourseDetailView> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);

    const text = String(body?.text || '').trim().slice(0, 1000);
    if (text.length < 2) {
      throw new BadRequestException('E’lon matnini kiriting');
    }
    const pinned = Boolean(body?.pinned);
    const broadcastToGroup = body?.broadcastToGroup !== false;
    const nowIso = new Date().toISOString();

    const announcement: CourseAnnouncementRecord = {
      id: `cann-${crypto.randomBytes(6).toString('hex')}`,
      authorId: actor.id,
      authorName: actor.name,
      text,
      pinned,
      broadcastToGroup,
      createdAt: nowIso,
    };

    const nextAnnouncements = [announcement, ...course.announcements].slice(0, 50);
    await this.db.updateCourse(course.id, { announcements: nextAnnouncements });

    if (broadcastToGroup && course.linkedGroupId) {
      const group = await this.db.findChatGroupById(course.linkedGroupId);
      if (group) {
        const msg = await this.db.addGroupMessage({
          id: `gmsg-${crypto.randomBytes(6).toString('hex')}`,
          groupId: group.id,
          kind: 'user',
          senderId: actor.id,
          senderRole: actor.role,
          senderName: actor.name,
          text: `📢 [${course.title}] ${text}`,
          createdAt: nowIso,
        });
        realtimeHub.broadcastToUsers(group.memberIds, {
          type: 'group:message',
          groupId: group.id,
          message: msg,
        });
      }
    }

    return this.getCourseDetail(actor, course.id);
  }

  async sendParentProgressReport(
    actor: PublicUserRecord,
    courseId: string,
    studentId: string,
    teacherNoteRaw?: unknown
  ): Promise<{
    sent: boolean;
    reportText: string;
    studentName: string;
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
    attendanceSummary: { present: number; late: number; absent: number; total: number };
    certificateCode?: string;
  }> {
    const course = await this.db.findCourseById(courseId);
    if (!course) throw new NotFoundException('Kurs topilmadi');
    this.assertCanManage(actor, course);

    const student = await this.db.findById(studentId);
    if (!student || student.role !== 'student') {
      throw new NotFoundException('O‘quvchi topilmadi');
    }
    const enrollment = await this.db.findCourseEnrollment(course.id, student.id);
    if (!enrollment) {
      throw new BadRequestException('O‘quvchi ushbu kursga a’zo emas');
    }

    const totalLessons = collectLessonIds(course).length;
    const completedLessons = enrollment.completedLessonIds.length;
    const sessions = (await this.db.listAllCourseSessions()).filter((s) => s.courseId === course.id);
    let present = 0;
    let late = 0;
    let absent = 0;
    for (const ses of sessions) {
      const st = ses.attendance[student.id];
      if (st === 'present') present += 1;
      else if (st === 'late') late += 1;
      else if (st === 'absent') absent += 1;
    }

    const teacherNote = String(teacherNoteRaw || '').trim().slice(0, 500);
    const lines = [
      `📊 Kurs bo‘yicha progress hisoboti — ${course.title}`,
      `👤 O‘quvchi: ${student.name}`,
      `✅ Darslar bajarilishi: ${completedLessons}/${totalLessons} (${enrollment.progressPercent}%)`,
      `📅 Davomat: Keldi ${present} · Kechikdi ${late} · Kelmadi ${absent}`,
    ];
    if (enrollment.certificateCode) {
      lines.push(`🏆 Sertifikat berildi: ${enrollment.certificateCode}`);
    }
    if (teacherNote) {
      lines.push(`📝 Logoped izohi: ${teacherNote}`);
    }
    const reportText = lines.join('\n');

    const chatMsg = await this.db.addChatMessage({
      id: `cmsg-${crypto.randomBytes(6).toString('hex')}`,
      studentId: student.id,
      channel: 'teacher_parent',
      senderId: actor.id,
      senderRole: actor.role,
      senderName: actor.name,
      text: reportText,
      createdAt: new Date().toISOString(),
    });

    const recipients = await realtimeHub.resolveStudentStakeholderIds(student.id);
    realtimeHub.broadcastToUsers(recipients, {
      type: 'student:chat_message',
      studentId: student.id,
      channel: 'teacher_parent',
      message: chatMsg,
    });

    return {
      sent: true,
      reportText,
      studentName: student.name,
      progressPercent: enrollment.progressPercent,
      completedLessons,
      totalLessons,
      attendanceSummary: {
        present,
        late,
        absent,
        total: present + late + absent,
      },
      certificateCode: enrollment.certificateCode,
    };
  }
}
