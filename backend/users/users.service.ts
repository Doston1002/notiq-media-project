/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import crypto from 'crypto';
import { DatabaseService } from '../database/database.service.ts';
import {
  BackendUserLanguage,
  BackendUserRole,
  PublicUserRecord,
  StoredUserRecord,
  getDefaultAvatarForRole,
  normalizeBackendLanguage,
  parseBackendLanguage,
  sanitizeUser,
} from '../database/user.schema.ts';
import { hashPassword, verifyPassword } from '../auth/password.util.ts';
import { AuthTokenPayload, revokeAccessToken } from '../auth/jwt.util.ts';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES: BackendUserRole[] = ['superadmin', 'teacher', 'parent', 'student'];

const ALLOWED_CREATION_ROLES: Record<BackendUserRole, BackendUserRole[]> = {
  superadmin: ['teacher', 'student', 'superadmin'],
  teacher: ['parent', 'student'],
  parent: ['student'],
  student: [],
};

export interface TeacherDirectoryRecord {
  id: string;
  name: string;
  email: string;
  avatar: string;
  preferredLang: BackendUserLanguage;
  organization?: string;
  phone?: string;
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
  role: BackendUserRole;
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
  user: PublicUserRecord;
  roleDetails: ProfileRoleDetails;
  canDeleteAccount: boolean;
  deleteBlockedReason: string | null;
}

function toRelatedPerson(u: StoredUserRecord): ProfileRelatedPerson {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatar || getDefaultAvatarForRole(u.role),
    phone: u.phone || undefined,
    organization: u.organization || undefined,
    status: u.status,
  };
}

function validateOptionalPhone(rawInput: unknown): string {
  if (rawInput === undefined || rawInput === null) return '';
  if (typeof rawInput !== 'string') {
    throw new BadRequestException('Telefon raqami matn ko‘rinishida bo‘lishi kerak');
  }
  const trimmed = rawInput.trim().slice(0, 40);
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    throw new BadRequestException(
      'Telefon raqamini davlat kodi bilan to‘g‘ri kiriting (masalan: +998 90 123 45 67)'
    );
  }
  return trimmed.startsWith('+') ? trimmed.replace(/\s+/g, ' ') : `+${digits}`;
}

@Injectable()
export class UsersService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  async listActiveTeachers(actor: PublicUserRecord): Promise<TeacherDirectoryRecord[]> {
    const teachers = await this.db.findActiveTeachers();

    let allowedLang: BackendUserLanguage | null = null;
    if (actor.role !== 'superadmin') {
      const freshActor = await this.db.findById(actor.id);
      allowedLang = normalizeBackendLanguage(
        freshActor?.preferredLang ?? actor.preferredLang,
        'uz'
      );
    }

    return teachers
      .filter((t) => {
        if (!allowedLang) return true;
        return normalizeBackendLanguage(t.preferredLang, 'uz') === allowedLang;
      })
      .map((t) => ({
        id: t.id,
        name: t.name,
        email: t.email,
        avatar: t.avatar || '👩‍🏫',
        preferredLang: normalizeBackendLanguage(t.preferredLang, 'uz'),
        organization: t.organization || undefined,
        phone: t.phone || undefined,
      }));
  }

  private async buildProfileResponse(record: StoredUserRecord): Promise<MyProfileResponse> {
    const allUsers = await this.db.findAll();
    const userById = new Map<string, StoredUserRecord>();
    for (const u of allUsers) {
      userById.set(u.id, u);
    }

    const activeSuperadminsCount = allUsers.filter(
      (u) => u.role === 'superadmin' && u.status === 'active'
    ).length;

    const isLastActiveSuperadmin =
      record.role === 'superadmin' && activeSuperadminsCount <= 1;

    const roleDetails: ProfileRoleDetails = { role: record.role };

    if (record.role === 'student') {
      const [progressDoc, assignments] = await Promise.all([
        this.db.getStudentProgress(record.id),
        this.db.listAssignmentsByStudent(record.id),
      ]);
      const prog = (progressDoc?.progress || {}) as Record<string, unknown>;
      const assignedTeacherRecord = record.assignedTeacherId
        ? userById.get(record.assignedTeacherId) || null
        : null;

      const parentIdSet = new Set<string>(record.parentIds || []);
      for (const u of allUsers) {
        if (u.role === 'parent' && (u.childrenIds || []).includes(record.id)) {
          parentIdSet.add(u.id);
        }
      }
      const parents = Array.from(parentIdSet)
        .map((pid) => userById.get(pid))
        .filter((u): u is StoredUserRecord => Boolean(u && u.role === 'parent'))
        .map(toRelatedPerson);

      roleDetails.student = {
        grade:
          (typeof prog.grade === 'string' && prog.grade.trim()) ||
          record.organization ||
          '1-sinf',
        stars: typeof prog.stars === 'number' ? prog.stars : 0,
        streakDays: typeof prog.streakDays === 'number' ? prog.streakDays : 0,
        todayExercisesDone:
          typeof prog.todayExercisesDone === 'number' ? prog.todayExercisesDone : 0,
        dailyGoal: typeof prog.dailyGoal === 'number' ? prog.dailyGoal : 3,
        totalExercisesDone:
          typeof prog.totalExercisesDone === 'number' ? prog.totalExercisesDone : 0,
        assignmentsCount: assignments.length,
        completedAssignmentsCount: assignments.filter((a) => a.completed).length,
        assignedTeacher: assignedTeacherRecord
          ? toRelatedPerson(assignedTeacherRecord)
          : null,
        parents,
      };
    } else if (record.role === 'parent') {
      const childIdSet = new Set<string>(record.childrenIds || []);
      for (const u of allUsers) {
        if (
          u.role === 'student' &&
          (u.createdBy === record.id || (u.parentIds || []).includes(record.id))
        ) {
          childIdSet.add(u.id);
        }
      }
      const children = Array.from(childIdSet)
        .map((cid) => userById.get(cid))
        .filter((u): u is StoredUserRecord => Boolean(u && u.role === 'student'))
        .map(toRelatedPerson);

      let teacherRecord: StoredUserRecord | null = record.assignedTeacherId
        ? userById.get(record.assignedTeacherId) || null
        : null;
      if (!teacherRecord) {
        for (const childId of childIdSet) {
          const childDoc = userById.get(childId);
          if (childDoc?.assignedTeacherId) {
            teacherRecord = userById.get(childDoc.assignedTeacherId) || null;
            if (teacherRecord) break;
          }
        }
      }

      roleDetails.parent = {
        childrenCount: children.length,
        children,
        assignedTeacher: teacherRecord ? toRelatedPerson(teacherRecord) : null,
      };
    } else if (record.role === 'teacher') {
      const assignedSet = new Set<string>(record.assignedStudentIds || []);
      const studentRecords = allUsers.filter(
        (u) =>
          u.role === 'student' &&
          (u.assignedTeacherId === record.id ||
            u.createdBy === record.id ||
            assignedSet.has(u.id))
      );
      const studentIdSet = new Set(studentRecords.map((s) => s.id));
      const parentRecords = allUsers.filter(
        (u) =>
          u.role === 'parent' &&
          (u.createdBy === record.id ||
            u.assignedTeacherId === record.id ||
            (u.childrenIds || []).some((cid) => studentIdSet.has(cid)))
      );

      roleDetails.teacher = {
        organization: record.organization || '',
        studentsCount: studentRecords.length,
        parentsCount: parentRecords.length,
        students: studentRecords.slice(0, 12).map(toRelatedPerson),
        parents: parentRecords.slice(0, 12).map(toRelatedPerson),
      };
    } else if (record.role === 'superadmin') {
      roleDetails.superadmin = {
        totalUsers: allUsers.length,
        studentsCount: allUsers.filter((u) => u.role === 'student').length,
        parentsCount: allUsers.filter((u) => u.role === 'parent').length,
        teachersCount: allUsers.filter((u) => u.role === 'teacher').length,
        superadminsCount: allUsers.filter((u) => u.role === 'superadmin').length,
        activeSuperadminsCount,
      };
    }

    return {
      user: sanitizeUser(record),
      roleDetails,
      canDeleteAccount: !isLastActiveSuperadmin,
      deleteBlockedReason: isLastActiveSuperadmin
        ? 'Tizimda kamida bitta faol SuperAdmin bo‘lishi shart. Oxirgi SuperAdmin hisobini o‘chirib bo‘lmaydi.'
        : null,
    };
  }

  async getMyProfile(actor: PublicUserRecord): Promise<MyProfileResponse> {
    const existing = await this.db.findById(actor.id);
    if (!existing) {
      throw new NotFoundException('Foydalanuvchi profili topilmadi');
    }
    return this.buildProfileResponse(existing);
  }

  async updateMyProfile(
    actor: PublicUserRecord,
    input: {
      name?: unknown;
      avatar?: unknown;
      phone?: unknown;
      organization?: unknown;
      currentPassword?: unknown;
      newPassword?: unknown;
    }
  ): Promise<MyProfileResponse & { passwordUpdated: boolean }> {
    const existing = await this.db.findById(actor.id);
    if (!existing) {
      throw new NotFoundException('Foydalanuvchi profili topilmadi');
    }

    const patch: Partial<StoredUserRecord> = {};

    if (input.name !== undefined) {
      const rawName = typeof input.name === 'string' ? input.name.trim() : '';
      if (!rawName || rawName.length < 2 || rawName.length > 100) {
        throw new BadRequestException('To‘liq ism kamida 2 ta belgidan iborat bo‘lishi kerak');
      }
      patch.name = rawName;
    }

    if (input.avatar !== undefined) {
      const rawAvatar = typeof input.avatar === 'string' ? input.avatar.trim() : '';
      if (!rawAvatar || rawAvatar.length > 16) {
        throw new BadRequestException('Avatar belgisi noto‘g‘ri formatda');
      }
      patch.avatar = rawAvatar;
    }

    if (input.phone !== undefined) {
      patch.phone = validateOptionalPhone(input.phone);
    }

    if (input.organization !== undefined) {
      if (typeof input.organization !== 'string') {
        throw new BadRequestException('Sinf / muassasa nomi matn bo‘lishi kerak');
      }
      patch.organization = input.organization.trim().slice(0, 120);
    }

    let passwordUpdated = false;
    const rawNewPassword =
      typeof input.newPassword === 'string' ? input.newPassword : '';
    const rawCurrentPassword =
      typeof input.currentPassword === 'string' ? input.currentPassword : '';

    if (rawNewPassword.length > 0) {
      if (rawNewPassword.length < 6 || rawNewPassword.length > 128) {
        throw new BadRequestException('Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      }
      if (!rawCurrentPassword) {
        throw new BadRequestException('Parolni o‘zgartirish uchun joriy parolni kiriting');
      }
      const matches = await verifyPassword(rawCurrentPassword, existing.passwordHash);
      if (!matches) {
        throw new UnauthorizedException('Joriy parol noto‘g‘ri kiritildi');
      }
      patch.passwordHash = await hashPassword(rawNewPassword);
      passwordUpdated = true;
    }

    const updated =
      Object.keys(patch).length > 0
        ? await this.db.updateById(existing.id, patch)
        : existing;

    if (!updated) {
      throw new NotFoundException('Foydalanuvchi profili yangilanmadi');
    }

    // Keep student progress display name & grade synced if stored
    if (
      updated.role === 'student' &&
      (patch.name !== undefined || patch.organization !== undefined)
    ) {
      const existingProgress = await this.db.getStudentProgress(updated.id);
      if (existingProgress) {
        await this.db.upsertStudentProgress(updated.id, {
          ...existingProgress.progress,
          studentName: updated.name,
          ...(patch.organization !== undefined
            ? { grade: updated.organization || '1-sinf' }
            : {}),
        });
      }
    }

    const profile = await this.buildProfileResponse(updated);
    return {
      ...profile,
      passwordUpdated,
    };
  }

  async deleteMyAccount(
    actor: PublicUserRecord,
    input: { password?: unknown },
    authPayload?: AuthTokenPayload
  ): Promise<{ deleted: boolean; id: string }> {
    const existing = await this.db.findById(actor.id);
    if (!existing) {
      throw new NotFoundException('Foydalanuvchi profili topilmadi');
    }

    const rawPassword = typeof input?.password === 'string' ? input.password : '';
    if (!rawPassword) {
      throw new BadRequestException('Hisobni o‘chirish uchun parolni kiriting');
    }

    const passwordValid = await verifyPassword(rawPassword, existing.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Parol noto‘g‘ri. Hisob o‘chirilmadi');
    }

    const allUsers = await this.db.findAll();

    if (existing.role === 'superadmin') {
      const otherActiveSuperadmins = allUsers.filter(
        (u) => u.id !== existing.id && u.role === 'superadmin' && u.status === 'active'
      );
      if (otherActiveSuperadmins.length === 0) {
        throw new BadRequestException(
          'Tizimda kamida bitta faol SuperAdmin bo‘lishi shart. Oxirgi SuperAdmin hisobini o‘chirib bo‘lmaydi.'
        );
      }
    }

    // Clean up relational references pointing to the deleted user
    for (const other of allUsers) {
      if (other.id === existing.id) continue;
      const updates: Partial<StoredUserRecord> = {};
      if (other.assignedTeacherId === existing.id) {
        updates.assignedTeacherId = '';
      }
      if (Array.isArray(other.parentIds) && other.parentIds.includes(existing.id)) {
        updates.parentIds = other.parentIds.filter((pid) => pid !== existing.id);
      }
      if (Array.isArray(other.childrenIds) && other.childrenIds.includes(existing.id)) {
        updates.childrenIds = other.childrenIds.filter((cid) => cid !== existing.id);
      }
      if (
        Array.isArray(other.assignedStudentIds) &&
        other.assignedStudentIds.includes(existing.id)
      ) {
        updates.assignedStudentIds = other.assignedStudentIds.filter(
          (sid) => sid !== existing.id
        );
      }
      if (Object.keys(updates).length > 0) {
        await this.db.updateById(other.id, updates);
      }
    }

    await this.db.deleteUserRelatedData(existing.id);
    await this.db.deleteById(existing.id);

    if (authPayload?.jti) {
      revokeAccessToken(authPayload);
    }

    return { deleted: true, id: existing.id };
  }

  async listVisibleUsers(actor: PublicUserRecord): Promise<PublicUserRecord[]> {
    const all = await this.db.findAll();

    if (actor.role === 'superadmin') {
      return all.map(sanitizeUser);
    }

    if (actor.role === 'teacher') {
      const freshActor = all.find((u) => u.id === actor.id);
      const assignedIds = new Set([
        ...(actor.assignedStudentIds || []),
        ...(freshActor?.assignedStudentIds || []),
      ]);

      // Include all students assigned to this teacher
      const teacherStudentIds = new Set<string>();
      for (const u of all) {
        if (
          u.role === 'student' &&
          (u.assignedTeacherId === actor.id ||
            u.createdBy === actor.id ||
            assignedIds.has(u.id) ||
            (u.studentId ? assignedIds.has(u.studentId) : false))
        ) {
          teacherStudentIds.add(u.id);
        }
      }

      return all
        .filter((u) => {
          if (u.id === actor.id) return true;
          if (u.role === 'student') {
            return teacherStudentIds.has(u.id);
          }
          if (u.role === 'parent') {
            const hasAssignedChild = (u.childrenIds || []).some((cid) =>
              teacherStudentIds.has(cid)
            );
            return (
              u.createdBy === actor.id ||
              u.assignedTeacherId === actor.id ||
              hasAssignedChild
            );
          }
          return false;
        })
        .map(sanitizeUser);
    }

    if (actor.role === 'parent') {
      const freshParent = all.find((u) => u.id === actor.id);
      const childIds = new Set([
        ...(actor.childrenIds || []),
        ...(freshParent?.childrenIds || []),
      ]);
      return all
        .filter((u) => {
          if (u.id === actor.id) return true;
          if (u.role === 'student') {
            return (
              childIds.has(u.id) ||
              u.createdBy === actor.id ||
              (Array.isArray(u.parentIds) && u.parentIds.includes(actor.id))
            );
          }
          return false;
        })
        .map(sanitizeUser);
    }

    // Student sees only their own profile
    return all.filter((u) => u.id === actor.id).map(sanitizeUser);
  }

  async createUser(
    actor: PublicUserRecord,
    input: {
      name?: unknown;
      role?: unknown;
      email?: unknown;
      password?: unknown;
      phone?: unknown;
      organization?: unknown;
      preferredLang?: unknown;
      linkedStudentId?: unknown;
      linkedParentId?: unknown;
      assignedTeacherId?: unknown;
    }
  ): Promise<PublicUserRecord> {
    const allowedTargetRoles = ALLOWED_CREATION_ROLES[actor.role] || [];
    if (allowedTargetRoles.length === 0) {
      throw new ForbiddenException('Sizda yangi foydalanuvchi yaratish huquqi yo‘q');
    }

    const rawName = typeof input?.name === 'string' ? input.name.trim() : '';
    const rawRole = typeof input?.role === 'string' ? input.role.trim().toLowerCase() : '';
    const rawEmail = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const rawPassword = typeof input?.password === 'string' ? input.password : '';
    const rawPhone = typeof input?.phone === 'string' ? input.phone.trim().slice(0, 40) : '';
    const rawOrg =
      typeof input?.organization === 'string' ? input.organization.trim().slice(0, 120) : '';
    const rawLinkedStudentId =
      typeof input?.linkedStudentId === 'string' ? input.linkedStudentId.trim() : '';
    const rawLinkedParentId =
      typeof input?.linkedParentId === 'string' ? input.linkedParentId.trim() : '';
    const rawAssignedTeacherId =
      typeof input?.assignedTeacherId === 'string' ? input.assignedTeacherId.trim() : '';

    if (!rawName || rawName.length < 2 || rawName.length > 100) {
      throw new BadRequestException('To‘liq ism kamida 2 ta belgidan iborat bo‘lishi kerak');
    }

    if (!VALID_ROLES.includes(rawRole as BackendUserRole)) {
      throw new BadRequestException('Noto‘g‘ri rol tanlandi');
    }

    const targetRole = rawRole as BackendUserRole;
    if (!allowedTargetRoles.includes(targetRole)) {
      throw new ForbiddenException(
        `Sizning rolingiz (${actor.role}) «${targetRole}» rolini yaratish huquqiga ega emas`
      );
    }

    if (!rawEmail || !EMAIL_PATTERN.test(rawEmail) || rawEmail.length > 120) {
      throw new BadRequestException('To‘g‘ri email manzilini kiriting');
    }

    if (!rawPassword || rawPassword.length < 6 || rawPassword.length > 128) {
      throw new BadRequestException('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
    }

    if (rawPhone) {
      const phoneDigits = rawPhone.replace(/\D/g, '');
      if (phoneDigits.length < 8 || phoneDigits.length > 15) {
        throw new BadRequestException(
          'Telefon raqamini davlat kodi bilan to‘g‘ri kiriting (masalan: +998 90 123 45 67)'
        );
      }
    }

    const existing = await this.db.findByEmail(rawEmail);
    if (existing) {
      throw new ConflictException('Ushbu email manzili bilan foydalanuvchi allaqachon mavjud');
    }

    const freshActorRecord = await this.db.findById(actor.id);
    let targetPreferredLang: BackendUserLanguage;
    if (actor.role === 'superadmin') {
      if (
        input?.preferredLang !== undefined &&
        input?.preferredLang !== null &&
        input?.preferredLang !== '' &&
        !parseBackendLanguage(input.preferredLang)
      ) {
        throw new BadRequestException('Qo‘llab-quvvatlanadigan tilni tanlang (uz, ru, en, kaa)');
      }
      targetPreferredLang = normalizeBackendLanguage(input?.preferredLang, 'uz');
    } else {
      // Non-superadmin creators (teacher, parent) always pass their own bound speech language
      targetPreferredLang = normalizeBackendLanguage(
        freshActorRecord?.preferredLang ?? actor.preferredLang,
        'uz'
      );
    }

    const parentIds: string[] = [];
    const childrenIds: string[] = [];
    let assignedTeacherId = '';
    let targetParentForTeacher: StoredUserRecord | null = null;

    // 1) Teacher creates Parent -> link teacher to parent (+ optional existing student)
    if (actor.role === 'teacher' && targetRole === 'parent') {
      assignedTeacherId = actor.id;
      if (rawLinkedStudentId) {
        const studentDoc = await this.db.findById(rawLinkedStudentId);
        if (studentDoc && studentDoc.role === 'student') {
          childrenIds.push(studentDoc.id);
        }
      }
    }

    // 2) Teacher creates Child (Student) under a Parent they created/manage
    if (actor.role === 'teacher' && targetRole === 'student') {
      if (!rawLinkedParentId) {
        throw new BadRequestException(
          'Farzand yaratish uchun avval ota-ona profilini tanlang'
        );
      }
      const parentDoc = await this.db.findById(rawLinkedParentId);
      if (!parentDoc || parentDoc.role !== 'parent') {
        throw new NotFoundException('Tanlangan ota-ona topilmadi');
      }

      // Strict ownership check: teacher can add children only to parents they created/manage
      const teacherDoc = freshActorRecord;
      const teacherStudentSet = new Set(teacherDoc?.assignedStudentIds || []);
      const parentBelongsToTeacher =
        parentDoc.createdBy === actor.id ||
        parentDoc.assignedTeacherId === actor.id ||
        (parentDoc.childrenIds || []).some((cid) => teacherStudentSet.has(cid));

      if (!parentBelongsToTeacher) {
        throw new ForbiddenException(
          'Siz faqat o‘zingiz qo‘shgan yoki biriktirilgan ota-onaga farzand qo‘sha olasiz'
        );
      }

      targetParentForTeacher = parentDoc;
      parentIds.push(parentDoc.id);
      assignedTeacherId = actor.id;
    }

    // 3) Parent creates Child (Student) -> choose SuperAdmin-created active Logoped/Ustoz in same language
    if (actor.role === 'parent' && targetRole === 'student') {
      parentIds.push(actor.id);
      if (rawAssignedTeacherId) {
        const chosenTeacher = await this.db.findById(rawAssignedTeacherId);
        if (
          !chosenTeacher ||
          chosenTeacher.role !== 'teacher' ||
          chosenTeacher.status !== 'active'
        ) {
          throw new BadRequestException(
            'Tanlangan Logoped / Ustoz faol emas yoki topilmadi'
          );
        }
        const teacherLang = normalizeBackendLanguage(chosenTeacher.preferredLang, 'uz');
        if (teacherLang !== targetPreferredLang) {
          throw new BadRequestException(
            'Tanlangan Logoped / Ustoz hisobingizdagi nutq tiliga mos emas'
          );
        }
        assignedTeacherId = chosenTeacher.id;
      } else if (actor.assignedTeacherId) {
        const fallbackTeacher = await this.db.findById(actor.assignedTeacherId);
        if (
          fallbackTeacher &&
          fallbackTeacher.role === 'teacher' &&
          fallbackTeacher.status === 'active' &&
          normalizeBackendLanguage(fallbackTeacher.preferredLang, 'uz') === targetPreferredLang
        ) {
          assignedTeacherId = fallbackTeacher.id;
        }
      }
    }

    const passwordHash = await hashPassword(rawPassword);
    const newId = `user-${targetRole}-${crypto.randomBytes(6).toString('hex')}`;

    const newRecord: StoredUserRecord = {
      id: newId,
      email: rawEmail,
      name: rawName,
      passwordHash,
      role: targetRole,
      avatar: getDefaultAvatarForRole(targetRole),
      status: 'active',
      preferredLang: targetPreferredLang,
      phone: rawPhone,
      organization: rawOrg || actor.organization || '',
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: actor.id,
      studentId: targetRole === 'student' ? newId : '',
      assignedTeacherId,
      parentIds,
      childrenIds,
      assignedStudentIds: [],
    };

    const saved = await this.db.create(newRecord);

    // Update reverse relational pointers cleanly
    if (actor.role === 'parent' && targetRole === 'student') {
      const parentDoc = await this.db.findById(actor.id);
      if (parentDoc) {
        const updatedChildren = Array.from(new Set([...(parentDoc.childrenIds || []), saved.id]));
        await this.db.updateById(parentDoc.id, { childrenIds: updatedChildren });
      }
      if (assignedTeacherId) {
        const teacherDoc = await this.db.findById(assignedTeacherId);
        if (teacherDoc && teacherDoc.role === 'teacher') {
          const updatedAssigned = Array.from(
            new Set([...(teacherDoc.assignedStudentIds || []), saved.id])
          );
          await this.db.updateById(teacherDoc.id, { assignedStudentIds: updatedAssigned });
        }
      }
    }

    if (actor.role === 'teacher' && targetRole === 'student' && targetParentForTeacher) {
      const updatedParentChildren = Array.from(
        new Set([...(targetParentForTeacher.childrenIds || []), saved.id])
      );
      await this.db.updateById(targetParentForTeacher.id, {
        childrenIds: updatedParentChildren,
      });

      const teacherDoc = await this.db.findById(actor.id);
      if (teacherDoc) {
        const updatedAssigned = Array.from(
          new Set([...(teacherDoc.assignedStudentIds || []), saved.id])
        );
        await this.db.updateById(teacherDoc.id, { assignedStudentIds: updatedAssigned });
      }
    }

    if (actor.role === 'teacher' && targetRole === 'parent' && childrenIds.length > 0) {
      const linkedChildId = childrenIds[0];
      const studentDoc = await this.db.findById(linkedChildId);
      if (studentDoc && studentDoc.role === 'student') {
        const updatedParents = Array.from(new Set([...(studentDoc.parentIds || []), saved.id]));
        await this.db.updateById(studentDoc.id, { parentIds: updatedParents });
      }
    }

    return sanitizeUser(saved);
  }

  async toggleStatus(actor: PublicUserRecord, targetId: string): Promise<PublicUserRecord> {
    const cleanId = String(targetId || '').trim();
    if (!cleanId) {
      throw new BadRequestException('Foydalanuvchi ID si ko‘rsatilmadi');
    }
    if (cleanId === actor.id) {
      throw new BadRequestException('O‘z SuperAdmin hisobingizni bloklay olmaysiz');
    }

    const existing = await this.db.findById(cleanId);
    if (!existing) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const nextStatus = existing.status === 'active' ? 'inactive' : 'active';
    const updated = await this.db.updateById(cleanId, { status: nextStatus });
    if (!updated) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    return sanitizeUser(updated);
  }

  async deleteUser(actor: PublicUserRecord, targetId: string): Promise<{ deleted: boolean; id: string }> {
    const cleanId = String(targetId || '').trim();
    if (!cleanId) {
      throw new BadRequestException('Foydalanuvchi ID si ko‘rsatilmadi');
    }
    if (cleanId === actor.id) {
      throw new BadRequestException('O‘z SuperAdmin hisobingizni o‘chira olmaysiz');
    }

    const existing = await this.db.findById(cleanId);
    if (!existing) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    await this.db.deleteById(cleanId);
    return { deleted: true, id: cleanId };
  }

  async updateUserLanguage(
    targetId: string,
    preferredLangInput: unknown
  ): Promise<PublicUserRecord> {
    const cleanId = String(targetId || '').trim();
    if (!cleanId) {
      throw new BadRequestException('Foydalanuvchi ID si ko‘rsatilmadi');
    }

    const parsedLang = parseBackendLanguage(preferredLangInput);
    if (!parsedLang) {
      throw new BadRequestException(
        'Qo‘llab-quvvatlanadigan tilni tanlang (uz, ru, en, kaa)'
      );
    }

    const existing = await this.db.findById(cleanId);
    if (!existing) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const currentLang = normalizeBackendLanguage(existing.preferredLang, 'uz');
    if (currentLang === parsedLang && existing.preferredLang === parsedLang) {
      return sanitizeUser(existing);
    }

    // Protect language consistency: a teacher cannot switch language while students of another language are still assigned
    if (existing.role === 'teacher') {
      const allUsers = await this.db.findAll();
      const assignedSet = new Set(existing.assignedStudentIds || []);
      const assignedStudents = allUsers.filter(
        (u) =>
          u.role === 'student' &&
          (u.assignedTeacherId === existing.id || assignedSet.has(u.id))
      );
      const conflictingStudents = assignedStudents.filter(
        (s) => normalizeBackendLanguage(s.preferredLang, 'uz') !== parsedLang
      );
      if (conflictingStudents.length > 0) {
        throw new BadRequestException(
          `Bu logopedga boshqa tildagi ${conflictingStudents.length} ta o‘quvchi biriktirilgan. Tilni o‘zgartirishdan oldin o‘quvchilarni ajrating.`
        );
      }
    }

    const updated = await this.db.updateById(cleanId, { preferredLang: parsedLang });
    if (!updated) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }
    return sanitizeUser(updated);
  }

  async linkStudentToTeacher(input: {
    studentId?: unknown;
    teacherId?: unknown;
  }): Promise<{ student: PublicUserRecord; teacher: PublicUserRecord }> {
    const studentId = typeof input?.studentId === 'string' ? input.studentId.trim() : '';
    const teacherId = typeof input?.teacherId === 'string' ? input.teacherId.trim() : '';

    if (!studentId || !teacherId) {
      throw new BadRequestException('O‘quvchi va logoped tanlanishi shart');
    }

    const result = await this.linkStudentsToTeacher({
      studentIds: [studentId],
      teacherId,
    });

    return {
      student: result.students[0],
      teacher: result.teacher,
    };
  }

  async linkStudentsToTeacher(input: {
    studentIds?: unknown;
    teacherId?: unknown;
  }): Promise<{
    students: PublicUserRecord[];
    teacher: PublicUserRecord;
    linkedCount: number;
  }> {
    const teacherId = typeof input?.teacherId === 'string' ? input.teacherId.trim() : '';
    const rawStudentIds = Array.isArray(input?.studentIds) ? input.studentIds : [];
    const cleanStudentIds = Array.from(
      new Set(
        rawStudentIds
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim())
          .filter(Boolean)
      )
    );

    if (!teacherId) {
      throw new BadRequestException('Logoped / Ustoz tanlanishi shart');
    }
    if (cleanStudentIds.length === 0) {
      throw new BadRequestException('Kamida bitta o‘quvchini tanlang');
    }
    if (cleanStudentIds.length > 100) {
      throw new BadRequestException('Bir vaqtda ko‘pi bilan 100 ta o‘quvchini biriktirish mumkin');
    }

    const teacher = await this.db.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      throw new NotFoundException('Logoped / Ustoz topilmadi');
    }
    if (teacher.status !== 'active') {
      throw new BadRequestException('Faol bo‘lmagan logopedga o‘quvchi biriktirib bo‘lmaydi');
    }

    const teacherLang = normalizeBackendLanguage(teacher.preferredLang, 'uz');
    const targetStudents: StoredUserRecord[] = [];
    for (const sid of cleanStudentIds) {
      const student = await this.db.findById(sid);
      if (!student || student.role !== 'student') {
        throw new NotFoundException('Tanlangan o‘quvchilardan biri topilmadi');
      }
      const studentLang = normalizeBackendLanguage(student.preferredLang, 'uz');
      if (studentLang !== teacherLang) {
        throw new BadRequestException(
          `«${student.name}» ning nutq tili logoped tiliga mos emas`
        );
      }
      targetStudents.push(student);
    }

    // Detach reassigned students from any previous teachers cleanly
    const allUsers = await this.db.findAll();
    const targetStudentIdSet = new Set(targetStudents.map((s) => s.id));
    for (const other of allUsers) {
      if (other.role !== 'teacher' || other.id === teacher.id) continue;
      const existingList = Array.isArray(other.assignedStudentIds)
        ? other.assignedStudentIds
        : [];
      const filtered = existingList.filter((sid) => !targetStudentIdSet.has(sid));
      if (filtered.length !== existingList.length) {
        await this.db.updateById(other.id, { assignedStudentIds: filtered });
      }
    }

    const updatedTeacherStudents = Array.from(
      new Set([...(teacher.assignedStudentIds || []), ...targetStudents.map((s) => s.id)])
    );
    const updatedTeacher = await this.db.updateById(teacher.id, {
      assignedStudentIds: updatedTeacherStudents,
    });

    const updatedStudents: PublicUserRecord[] = [];
    for (const student of targetStudents) {
      const updated = await this.db.updateById(student.id, {
        assignedTeacherId: teacher.id,
      });
      updatedStudents.push(sanitizeUser(updated || student));
    }

    return {
      students: updatedStudents,
      teacher: sanitizeUser(updatedTeacher || teacher),
      linkedCount: updatedStudents.length,
    };
  }

  async unlinkStudentFromTeacher(input: {
    studentId?: unknown;
    teacherId?: unknown;
  }): Promise<{ student: PublicUserRecord; teacher: PublicUserRecord | null }> {
    const studentId = typeof input?.studentId === 'string' ? input.studentId.trim() : '';
    const requestedTeacherId =
      typeof input?.teacherId === 'string' ? input.teacherId.trim() : '';

    if (!studentId) {
      throw new BadRequestException('O‘quvchi ID si ko‘rsatilmadi');
    }

    const student = await this.db.findById(studentId);
    if (!student || student.role !== 'student') {
      throw new NotFoundException('O‘quvchi topilmadi');
    }

    const allUsers = await this.db.findAll();
    let updatedTeacherRecord: StoredUserRecord | null = null;
    for (const other of allUsers) {
      if (other.role !== 'teacher') continue;
      const existingList = Array.isArray(other.assignedStudentIds)
        ? other.assignedStudentIds
        : [];
      if (existingList.includes(student.id)) {
        const nextList = existingList.filter((sid) => sid !== student.id);
        const savedTeacher = await this.db.updateById(other.id, {
          assignedStudentIds: nextList,
        });
        if (
          other.id === requestedTeacherId ||
          other.id === student.assignedTeacherId ||
          !updatedTeacherRecord
        ) {
          updatedTeacherRecord = savedTeacher || other;
        }
      }
    }

    const updatedStudent = await this.db.updateById(student.id, {
      assignedTeacherId: '',
    });

    return {
      student: sanitizeUser(updatedStudent || student),
      teacher: updatedTeacherRecord ? sanitizeUser(updatedTeacherRecord) : null,
    };
  }
}
