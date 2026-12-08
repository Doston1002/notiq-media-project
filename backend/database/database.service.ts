/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import mongoose, { Model } from 'mongoose';
import fs from 'fs';
import path from 'path';
import {
  BackendUserRole,
  StoredUserRecord,
  getUserMongooseModel,
  parseBackendLanguage,
} from './user.schema.ts';
import {
  StoredAssignmentRecord,
  StoredStudentActivityRecord,
  StoredStudentProgressRecord,
  getStudentActivityMongooseModel,
  getStudentAssignmentMongooseModel,
  getStudentProgressMongooseModel,
} from './student-data.schema.ts';
import {
  AuthCodePurpose,
  StoredAuthCodeRecord,
  getAuthCodeMongooseModel,
} from './auth-code.schema.ts';
import {
  ChatChannel,
  StoredChatMessageRecord,
  StoredChatReadStateRecord,
  StoredHomeworkSubmissionRecord,
  getChatMessageMongooseModel,
  getChatReadStateMongooseModel,
  getHomeworkSubmissionMongooseModel,
} from './collaboration.schema.ts';
import {
  GroupAudienceType,
  GroupAvatarColor,
  GroupGradeLevel,
  StoredChatGroupRecord,
  StoredGroupChatMessageRecord,
  StoredGroupChatReadStateRecord,
  getChatGroupMongooseModel,
  getGroupChatMessageMongooseModel,
  getGroupChatReadStateMongooseModel,
} from './group-chat.schema.ts';

export type DatabaseMode = 'mongodb' | 'local-fallback';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private mode: DatabaseMode = 'local-fallback';
  private userModel: Model<any> | null = null;
  private progressModel: Model<any> | null = null;
  private assignmentModel: Model<any> | null = null;
  private activityModel: Model<any> | null = null;
  private authCodeModel: Model<any> | null = null;
  private homeworkSubModel: Model<any> | null = null;
  private chatMsgModel: Model<any> | null = null;
  private chatReadStateModel: Model<any> | null = null;
  private chatGroupModel: Model<any> | null = null;
  private groupMsgModel: Model<any> | null = null;
  private groupReadStateModel: Model<any> | null = null;

  private localUsers: StoredUserRecord[] = [];
  private localProgressMap: Record<string, StoredStudentProgressRecord> = {};
  private localAssignments: StoredAssignmentRecord[] = [];
  private localActivities: StoredStudentActivityRecord[] = [];
  private localAuthCodes: StoredAuthCodeRecord[] = [];
  private localHomeworkSubs: StoredHomeworkSubmissionRecord[] = [];
  private localChatMsgs: StoredChatMessageRecord[] = [];
  private localChatReadStates: Record<string, StoredChatReadStateRecord> = {};
  private localChatGroups: StoredChatGroupRecord[] = [];
  private localGroupMsgs: StoredGroupChatMessageRecord[] = [];
  private localGroupReadStates: Record<string, StoredGroupChatReadStateRecord> = {};

  private readonly dataDir: string;
  private readonly fallbackFilePath: string;
  private readonly progressFallbackFilePath: string;
  private readonly assignmentsFallbackFilePath: string;
  private readonly activitiesFallbackFilePath: string;
  private readonly authCodesFallbackFilePath: string;
  private readonly homeworkSubsFallbackFilePath: string;
  private readonly chatMsgsFallbackFilePath: string;
  private readonly chatReadStatesFallbackFilePath: string;
  private readonly chatGroupsFallbackFilePath: string;
  private readonly groupMsgsFallbackFilePath: string;
  private readonly groupReadStatesFallbackFilePath: string;

  constructor() {
    this.dataDir = path.resolve(process.cwd(), '.data');
    this.fallbackFilePath = path.resolve(this.dataDir, 'notiq-mongodb-fallback.json');
    this.progressFallbackFilePath = path.resolve(this.dataDir, 'notiq-student-progress.json');
    this.assignmentsFallbackFilePath = path.resolve(this.dataDir, 'notiq-student-assignments.json');
    this.activitiesFallbackFilePath = path.resolve(this.dataDir, 'notiq-student-activities.json');
    this.authCodesFallbackFilePath = path.resolve(this.dataDir, 'notiq-auth-codes.json');
    this.homeworkSubsFallbackFilePath = path.resolve(this.dataDir, 'notiq-homework-submissions.json');
    this.chatMsgsFallbackFilePath = path.resolve(this.dataDir, 'notiq-chat-messages.json');
    this.chatReadStatesFallbackFilePath = path.resolve(this.dataDir, 'notiq-chat-read-states.json');
    this.chatGroupsFallbackFilePath = path.resolve(this.dataDir, 'notiq-chat-groups.json');
    this.groupMsgsFallbackFilePath = path.resolve(this.dataDir, 'notiq-group-messages.json');
    this.groupReadStatesFallbackFilePath = path.resolve(this.dataDir, 'notiq-group-read-states.json');
  }

  async onModuleInit(): Promise<void> {
    const mongoUri = process.env.MONGODB_URI?.trim();

    if (mongoUri) {
      try {
        await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 4000,
          connectTimeoutMS: 4000,
        });
        this.userModel = getUserMongooseModel();
        this.progressModel = getStudentProgressMongooseModel();
        this.assignmentModel = getStudentAssignmentMongooseModel();
        this.activityModel = getStudentActivityMongooseModel();
        this.authCodeModel = getAuthCodeMongooseModel();
        this.homeworkSubModel = getHomeworkSubmissionMongooseModel();
        this.chatMsgModel = getChatMessageMongooseModel();
        this.chatReadStateModel = getChatReadStateMongooseModel();
        this.chatGroupModel = getChatGroupMongooseModel();
        this.groupMsgModel = getGroupChatMessageMongooseModel();
        this.groupReadStateModel = getGroupChatReadStateMongooseModel();
        this.mode = 'mongodb';
        console.log('[NestJS Database] Connected to MongoDB via MONGODB_URI.');
        return;
      } catch (err: any) {
        console.warn(
          '[NestJS Database] Could not connect to MONGODB_URI, switching to automatic local fallback:',
          err?.message || err
        );
      }
    } else {
      console.log(
        '[NestJS Database] MONGODB_URI not configured; using automatic local fallback store.'
      );
    }

    this.mode = 'local-fallback';
    this.loadLocalStore();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.mode === 'mongodb' && mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  }

  getMode(): DatabaseMode {
    return this.mode;
  }

  private loadLocalStore(): void {
    try {
      if (fs.existsSync(this.fallbackFilePath)) {
        const raw = fs.readFileSync(this.fallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localUsers = parsed.filter(
            (u): u is StoredUserRecord =>
              Boolean(u && typeof u.id === 'string' && typeof u.email === 'string')
          );
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local users store, starting fresh:', err);
      this.localUsers = [];
    }

    try {
      if (fs.existsSync(this.progressFallbackFilePath)) {
        const raw = fs.readFileSync(this.progressFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          this.localProgressMap = parsed as Record<string, StoredStudentProgressRecord>;
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local progress store, starting fresh:', err);
      this.localProgressMap = {};
    }

    try {
      if (fs.existsSync(this.assignmentsFallbackFilePath)) {
        const raw = fs.readFileSync(this.assignmentsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localAssignments = parsed.filter(
            (a): a is StoredAssignmentRecord =>
              Boolean(a && typeof a.id === 'string' && typeof a.studentId === 'string')
          );
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local assignments store, starting fresh:', err);
      this.localAssignments = [];
    }

    try {
      if (fs.existsSync(this.activitiesFallbackFilePath)) {
        const raw = fs.readFileSync(this.activitiesFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localActivities = parsed.filter(
            (a): a is StoredStudentActivityRecord =>
              Boolean(a && typeof a.id === 'string' && typeof a.studentId === 'string')
          );
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local activities store, starting fresh:', err);
      this.localActivities = [];
    }

    try {
      if (fs.existsSync(this.authCodesFallbackFilePath)) {
        const raw = fs.readFileSync(this.authCodesFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localAuthCodes = parsed.filter(
            (c): c is StoredAuthCodeRecord =>
              Boolean(
                c &&
                  typeof c.id === 'string' &&
                  typeof c.email === 'string' &&
                  typeof c.codeHash === 'string'
              )
          );
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local auth codes store, starting fresh:', err);
      this.localAuthCodes = [];
    }

    try {
      if (fs.existsSync(this.homeworkSubsFallbackFilePath)) {
        const raw = fs.readFileSync(this.homeworkSubsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localHomeworkSubs = parsed.filter(
            (h): h is StoredHomeworkSubmissionRecord =>
              Boolean(h && typeof h.id === 'string' && typeof h.assignmentId === 'string')
          );
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local homework submissions store:', err);
      this.localHomeworkSubs = [];
    }

    try {
      if (fs.existsSync(this.chatMsgsFallbackFilePath)) {
        const raw = fs.readFileSync(this.chatMsgsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localChatMsgs = parsed
            .filter(
              (m): m is StoredChatMessageRecord =>
                Boolean(m && typeof m.id === 'string' && typeof m.studentId === 'string')
            )
            .map((m) => ({
              ...m,
              channel: m.channel === 'teacher_student' ? 'teacher_student' : 'teacher_parent',
            }));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local chat messages store:', err);
      this.localChatMsgs = [];
    }

    try {
      if (fs.existsSync(this.chatReadStatesFallbackFilePath)) {
        const raw = fs.readFileSync(this.chatReadStatesFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          this.localChatReadStates = parsed as Record<string, StoredChatReadStateRecord>;
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local chat read states store:', err);
      this.localChatReadStates = {};
    }

    try {
      if (fs.existsSync(this.chatGroupsFallbackFilePath)) {
        const raw = fs.readFileSync(this.chatGroupsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localChatGroups = parsed
            .filter(
              (g): g is StoredChatGroupRecord =>
                Boolean(g && typeof g.id === 'string' && typeof g.name === 'string')
            )
            .map((g) => this.normalizeChatGroupDoc(g));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local chat groups store:', err);
      this.localChatGroups = [];
    }

    try {
      if (fs.existsSync(this.groupMsgsFallbackFilePath)) {
        const raw = fs.readFileSync(this.groupMsgsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localGroupMsgs = parsed
            .filter(
              (m): m is StoredGroupChatMessageRecord =>
                Boolean(m && typeof m.id === 'string' && typeof m.groupId === 'string')
            )
            .map((m) => this.normalizeGroupMsgDoc(m));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local group messages store:', err);
      this.localGroupMsgs = [];
    }

    try {
      if (fs.existsSync(this.groupReadStatesFallbackFilePath)) {
        const raw = fs.readFileSync(this.groupReadStatesFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          this.localGroupReadStates = parsed as Record<string, StoredGroupChatReadStateRecord>;
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local group read states store:', err);
      this.localGroupReadStates = {};
    }
  }

  private ensureDataDir(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  private persistLocalStore(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.fallbackFilePath,
        JSON.stringify(this.localUsers, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local users fallback store:', err);
    }
  }

  private persistLocalProgress(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.progressFallbackFilePath,
        JSON.stringify(this.localProgressMap, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local progress fallback store:', err);
    }
  }

  private persistLocalAssignments(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.assignmentsFallbackFilePath,
        JSON.stringify(this.localAssignments, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local assignments fallback store:', err);
    }
  }

  private persistLocalActivities(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.activitiesFallbackFilePath,
        JSON.stringify(this.localActivities.slice(0, 600), null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local activities fallback store:', err);
    }
  }

  private persistLocalAuthCodes(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.authCodesFallbackFilePath,
        JSON.stringify(this.localAuthCodes.slice(0, 400), null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local auth codes fallback store:', err);
    }
  }

  private persistLocalHomeworkSubs(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.homeworkSubsFallbackFilePath,
        JSON.stringify(this.localHomeworkSubs.slice(0, 300), null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local homework submissions store:', err);
    }
  }

  private persistLocalChatMsgs(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.chatMsgsFallbackFilePath,
        JSON.stringify(this.localChatMsgs.slice(-1200), null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local chat messages store:', err);
    }
  }

  private persistLocalChatReadStates(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.chatReadStatesFallbackFilePath,
        JSON.stringify(this.localChatReadStates, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local chat read states store:', err);
    }
  }

  private persistLocalChatGroups(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.chatGroupsFallbackFilePath,
        JSON.stringify(this.localChatGroups, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local chat groups store:', err);
    }
  }

  private persistLocalGroupMsgs(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.groupMsgsFallbackFilePath,
        JSON.stringify(this.localGroupMsgs.slice(-2000), null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local group messages store:', err);
    }
  }

  private persistLocalGroupReadStates(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.groupReadStatesFallbackFilePath,
        JSON.stringify(this.localGroupReadStates, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local group read states store:', err);
    }
  }

  private normalizeDoc(doc: any): StoredUserRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      email: String(obj.email).toLowerCase(),
      name: String(obj.name),
      passwordHash: String(obj.passwordHash),
      role: obj.role as BackendUserRole,
      avatar: String(obj.avatar || '👦'),
      status: obj.status === 'inactive' ? 'inactive' : 'active',
      preferredLang: parseBackendLanguage(obj.preferredLang),
      phone: obj.phone ? String(obj.phone) : '',
      organization: obj.organization ? String(obj.organization) : '',
      createdAt: String(obj.createdAt || new Date().toISOString().slice(0, 10)),
      createdBy: obj.createdBy ? String(obj.createdBy) : '',
      studentId: obj.studentId ? String(obj.studentId) : '',
      assignedTeacherId: obj.assignedTeacherId ? String(obj.assignedTeacherId) : '',
      parentIds: Array.isArray(obj.parentIds) ? obj.parentIds.map(String) : [],
      childrenIds: Array.isArray(obj.childrenIds) ? obj.childrenIds.map(String) : [],
      assignedStudentIds: Array.isArray(obj.assignedStudentIds)
        ? obj.assignedStudentIds.map(String)
        : [],
    };
  }

  private normalizeAssignmentDoc(doc: any): StoredAssignmentRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      studentId: String(obj.studentId),
      teacherId: String(obj.teacherId),
      title: String(obj.title),
      description: obj.description ? String(obj.description) : '',
      type:
        obj.type === 'story' || obj.type === 'diagnostic' || obj.type === 'exercise'
          ? obj.type
          : 'pronunciation',
      targetSound: obj.targetSound ? String(obj.targetSound) : undefined,
      dueDate: obj.dueDate ? String(obj.dueDate) : '',
      completed: Boolean(obj.completed),
      completedDate: obj.completedDate ? String(obj.completedDate) : undefined,
      score: typeof obj.score === 'number' ? obj.score : undefined,
      notes: obj.notes ? String(obj.notes) : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeActivityDoc(doc: any): StoredStudentActivityRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      studentId: String(obj.studentId),
      studentName: String(obj.studentName || 'O‘quvchi'),
      type: obj.type || 'exercise',
      moduleKey: obj.moduleKey ? String(obj.moduleKey) : undefined,
      title: String(obj.title || ''),
      detail: obj.detail ? String(obj.detail) : '',
      isSuccess: typeof obj.isSuccess === 'boolean' ? obj.isSuccess : undefined,
      score: typeof obj.score === 'number' ? obj.score : undefined,
      starsEarned: typeof obj.starsEarned === 'number' ? obj.starsEarned : undefined,
      targetSound: obj.targetSound ? String(obj.targetSound) : undefined,
      level: typeof obj.level === 'number' ? obj.level : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeAuthCodeDoc(doc: any): StoredAuthCodeRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      userId: String(obj.userId),
      email: String(obj.email).toLowerCase(),
      purpose: obj.purpose === 'password_reset' ? 'password_reset' : 'email_login',
      codeHash: String(obj.codeHash),
      expiresAt: String(obj.expiresAt),
      attempts: typeof obj.attempts === 'number' ? obj.attempts : 0,
      consumedAt: obj.consumedAt ? String(obj.consumedAt) : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeHomeworkSubDoc(doc: any): StoredHomeworkSubmissionRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      assignmentId: String(obj.assignmentId),
      studentId: String(obj.studentId),
      teacherId: obj.teacherId ? String(obj.teacherId) : '',
      submittedById: String(obj.submittedById || ''),
      submittedByName: String(obj.submittedByName || ''),
      audioDataUrl: String(obj.audioDataUrl || ''),
      durationSec: typeof obj.durationSec === 'number' ? obj.durationSec : 0,
      studentNote: obj.studentNote ? String(obj.studentNote) : undefined,
      status: obj.status === 'reviewed' ? 'reviewed' : 'submitted',
      teacherScore: typeof obj.teacherScore === 'number' ? obj.teacherScore : undefined,
      teacherComment: obj.teacherComment ? String(obj.teacherComment) : undefined,
      teacherAudioUrl: obj.teacherAudioUrl ? String(obj.teacherAudioUrl) : undefined,
      reviewedByName: obj.reviewedByName ? String(obj.reviewedByName) : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
      reviewedAt: obj.reviewedAt ? String(obj.reviewedAt) : undefined,
    };
  }

  private normalizeChatMsgDoc(doc: any): StoredChatMessageRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      studentId: String(obj.studentId),
      channel: obj.channel === 'teacher_student' ? 'teacher_student' : 'teacher_parent',
      senderId: String(obj.senderId),
      senderRole: obj.senderRole as BackendUserRole,
      senderName: String(obj.senderName || ''),
      text: String(obj.text || ''),
      stickerId: obj.stickerId ? String(obj.stickerId) : undefined,
      stickerEmoji: obj.stickerEmoji ? String(obj.stickerEmoji) : undefined,
      audioDataUrl: obj.audioDataUrl ? String(obj.audioDataUrl) : undefined,
      durationSec: typeof obj.durationSec === 'number' ? obj.durationSec : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeChatReadStateDoc(doc: any): StoredChatReadStateRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      key: String(obj.key),
      userId: String(obj.userId),
      studentId: String(obj.studentId),
      channel: obj.channel === 'teacher_student' ? 'teacher_student' : 'teacher_parent',
      lastReadAt: String(obj.lastReadAt || new Date(0).toISOString()),
    };
  }

  private normalizeChatGroupDoc(doc: any): StoredChatGroupRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    const rawAudience = String(obj.audienceType || 'mixed');
    const audienceType: GroupAudienceType =
      rawAudience === 'students' || rawAudience === 'parents' ? rawAudience : 'mixed';
    const validColors: GroupAvatarColor[] = [
      'indigo',
      'emerald',
      'amber',
      'rose',
      'sky',
      'violet',
      'teal',
      'orange',
    ];
    const rawColor = String(obj.avatarColor || '');
    const avatarColor = validColors.includes(rawColor as GroupAvatarColor)
      ? (rawColor as GroupAvatarColor)
      : undefined;
    const validGrades: GroupGradeLevel[] = [
      'preschool',
      '1-sinf',
      '2-sinf',
      '3-sinf',
      '4-sinf',
      'mixed',
    ];
    const rawGrade = String(obj.grade || 'mixed');
    const grade: GroupGradeLevel = validGrades.includes(rawGrade as GroupGradeLevel)
      ? (rawGrade as GroupGradeLevel)
      : 'mixed';
    return {
      id: String(obj.id),
      name: String(obj.name || ''),
      description: String(obj.description || ''),
      avatarEmoji: String(obj.avatarEmoji || '👥'),
      ...(avatarColor ? { avatarColor } : {}),
      audienceType,
      grade,
      isArchived: Boolean(obj.isArchived),
      createdById: String(obj.createdById || ''),
      adminIds: Array.isArray(obj.adminIds) ? Array.from(new Set(obj.adminIds.map(String))) : [],
      memberIds: Array.isArray(obj.memberIds) ? Array.from(new Set(obj.memberIds.map(String))) : [],
      inviteCode: String(obj.inviteCode || ''),
      onlyAdminsCanPost: Boolean(obj.onlyAdminsCanPost),
      createdAt: String(obj.createdAt || new Date().toISOString()),
      updatedAt: String(obj.updatedAt || obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeGroupMsgDoc(doc: any): StoredGroupChatMessageRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      groupId: String(obj.groupId),
      kind: obj.kind === 'system' ? 'system' : 'user',
      senderId: String(obj.senderId || ''),
      senderRole: obj.senderRole as BackendUserRole,
      senderName: String(obj.senderName || ''),
      text: String(obj.text || ''),
      stickerId: obj.stickerId ? String(obj.stickerId) : undefined,
      stickerEmoji: obj.stickerEmoji ? String(obj.stickerEmoji) : undefined,
      audioDataUrl: obj.audioDataUrl ? String(obj.audioDataUrl) : undefined,
      durationSec: typeof obj.durationSec === 'number' ? obj.durationSec : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeGroupReadStateDoc(doc: any): StoredGroupChatReadStateRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      key: String(obj.key),
      userId: String(obj.userId),
      groupId: String(obj.groupId),
      lastReadAt: String(obj.lastReadAt || new Date(0).toISOString()),
    };
  }

  // ==================== USERS ====================

  async countByRole(role: BackendUserRole): Promise<number> {
    if (this.mode === 'mongodb' && this.userModel) {
      return this.userModel.countDocuments({ role: String(role) }).exec();
    }
    return this.localUsers.filter((u) => u.role === role).length;
  }

  async findByEmail(email: string): Promise<StoredUserRecord | null> {
    const cleanEmail = String(email).trim().toLowerCase();
    if (!cleanEmail) return null;

    if (this.mode === 'mongodb' && this.userModel) {
      const doc = await this.userModel.findOne({ email: cleanEmail }).lean().exec();
      return doc ? this.normalizeDoc(doc) : null;
    }

    const found = this.localUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    return found ? { ...found } : null;
  }

  async findByNormalizedPhone(digits: string): Promise<StoredUserRecord[]> {
    const cleanDigits = String(digits || '').replace(/\D/g, '');
    if (cleanDigits.length < 7) return [];

    if (this.mode === 'mongodb' && this.userModel) {
      const docs = await this.userModel
        .find({ phone: { $exists: true, $ne: '' } })
        .lean()
        .exec();
      return docs
        .map((d) => this.normalizeDoc(d))
        .filter((u) => (u.phone || '').replace(/\D/g, '') === cleanDigits);
    }

    return this.localUsers
      .filter((u) => (u.phone || '').replace(/\D/g, '') === cleanDigits)
      .map((u) => ({ ...u }));
  }

  async findById(id: string): Promise<StoredUserRecord | null> {
    const cleanId = String(id).trim();
    if (!cleanId) return null;

    if (this.mode === 'mongodb' && this.userModel) {
      const doc = await this.userModel.findOne({ id: cleanId }).lean().exec();
      return doc ? this.normalizeDoc(doc) : null;
    }

    const found = this.localUsers.find((u) => u.id === cleanId);
    return found ? { ...found } : null;
  }

  async findAll(): Promise<StoredUserRecord[]> {
    if (this.mode === 'mongodb' && this.userModel) {
      const docs = await this.userModel.find({}).sort({ createdAt: -1 }).lean().exec();
      return docs.map((d) => this.normalizeDoc(d));
    }
    return [...this.localUsers];
  }

  async findActiveTeachers(): Promise<StoredUserRecord[]> {
    if (this.mode === 'mongodb' && this.userModel) {
      const docs = await this.userModel
        .find({ role: 'teacher', status: 'active' })
        .sort({ name: 1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeDoc(d));
    }
    return this.localUsers
      .filter((u) => u.role === 'teacher' && u.status === 'active')
      .map((u) => ({ ...u }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async create(record: StoredUserRecord): Promise<StoredUserRecord> {
    if (this.mode === 'mongodb' && this.userModel) {
      const created = await this.userModel.create(record);
      return this.normalizeDoc(created);
    }
    this.localUsers = [record, ...this.localUsers];
    this.persistLocalStore();
    return { ...record };
  }

  async updateById(
    id: string,
    patch: Partial<StoredUserRecord>
  ): Promise<StoredUserRecord | null> {
    const cleanId = String(id).trim();
    if (!cleanId) return null;

    if (this.mode === 'mongodb' && this.userModel) {
      const updated = await this.userModel
        .findOneAndUpdate({ id: cleanId }, { $set: patch }, { new: true })
        .lean()
        .exec();
      return updated ? this.normalizeDoc(updated) : null;
    }

    const idx = this.localUsers.findIndex((u) => u.id === cleanId);
    if (idx < 0) return null;

    const updated: StoredUserRecord = {
      ...this.localUsers[idx],
      ...patch,
      id: this.localUsers[idx].id,
    };
    this.localUsers[idx] = updated;
    this.persistLocalStore();
    return { ...updated };
  }

  async deleteById(id: string): Promise<boolean> {
    const cleanId = String(id).trim();
    if (!cleanId) return false;

    if (this.mode === 'mongodb' && this.userModel) {
      const result = await this.userModel.deleteOne({ id: cleanId }).exec();
      return (result.deletedCount || 0) > 0;
    }

    const prevLen = this.localUsers.length;
    this.localUsers = this.localUsers.filter((u) => u.id !== cleanId);
    if (this.localUsers.length < prevLen) {
      this.persistLocalStore();
      return true;
    }
    return false;
  }

  async deleteUserRelatedData(userId: string): Promise<void> {
    const cleanId = String(userId || '').trim();
    if (!cleanId) return;

    if (this.mode === 'mongodb') {
      const ops: Promise<unknown>[] = [];
      if (this.progressModel) {
        ops.push(this.progressModel.deleteMany({ studentId: cleanId }).exec());
      }
      if (this.assignmentModel) {
        ops.push(
          this.assignmentModel
            .deleteMany({ $or: [{ studentId: cleanId }, { teacherId: cleanId }] })
            .exec()
        );
      }
      if (this.activityModel) {
        ops.push(this.activityModel.deleteMany({ studentId: cleanId }).exec());
      }
      if (this.authCodeModel) {
        ops.push(this.authCodeModel.deleteMany({ userId: cleanId }).exec());
      }
      if (this.homeworkSubModel) {
        ops.push(
          this.homeworkSubModel
            .deleteMany({ $or: [{ studentId: cleanId }, { submittedById: cleanId }] })
            .exec()
        );
      }
      if (this.chatReadStateModel) {
        ops.push(
          this.chatReadStateModel
            .deleteMany({ $or: [{ userId: cleanId }, { studentId: cleanId }] })
            .exec()
        );
      }
      await Promise.all(ops);
      return;
    }

    if (this.localProgressMap[cleanId]) {
      delete this.localProgressMap[cleanId];
      this.persistLocalProgress();
    }

    const prevAssignments = this.localAssignments.length;
    this.localAssignments = this.localAssignments.filter(
      (a) => a.studentId !== cleanId && a.teacherId !== cleanId
    );
    if (this.localAssignments.length !== prevAssignments) {
      this.persistLocalAssignments();
    }

    const prevActivities = this.localActivities.length;
    this.localActivities = this.localActivities.filter((a) => a.studentId !== cleanId);
    if (this.localActivities.length !== prevActivities) {
      this.persistLocalActivities();
    }

    const prevCodes = this.localAuthCodes.length;
    this.localAuthCodes = this.localAuthCodes.filter((c) => c.userId !== cleanId);
    if (this.localAuthCodes.length !== prevCodes) {
      this.persistLocalAuthCodes();
    }

    const prevSubs = this.localHomeworkSubs.length;
    this.localHomeworkSubs = this.localHomeworkSubs.filter(
      (h) => h.studentId !== cleanId && h.submittedById !== cleanId
    );
    if (this.localHomeworkSubs.length !== prevSubs) {
      this.persistLocalHomeworkSubs();
    }

    let readStatesChanged = false;
    for (const [key, state] of Object.entries(this.localChatReadStates)) {
      if (state.userId === cleanId || state.studentId === cleanId) {
        delete this.localChatReadStates[key];
        readStatesChanged = true;
      }
    }
    if (readStatesChanged) {
      this.persistLocalChatReadStates();
    }
  }

  // ==================== STUDENT PROGRESS ====================

  async getStudentProgress(studentId: string): Promise<StoredStudentProgressRecord | null> {
    const cleanId = String(studentId).trim();
    if (!cleanId) return null;

    if (this.mode === 'mongodb' && this.progressModel) {
      const doc = await this.progressModel.findOne({ studentId: cleanId }).lean().exec();
      if (!doc) return null;
      return {
        studentId: String((doc as any).studentId),
        progress: ((doc as any).progress || {}) as Record<string, unknown>,
        updatedAt: String((doc as any).updatedAt || new Date().toISOString()),
      };
    }

    const found = this.localProgressMap[cleanId];
    return found ? { ...found, progress: { ...found.progress } } : null;
  }

  async upsertStudentProgress(
    studentId: string,
    progress: Record<string, unknown>
  ): Promise<StoredStudentProgressRecord> {
    const cleanId = String(studentId).trim();
    const updatedAt = new Date().toISOString();
    const record: StoredStudentProgressRecord = {
      studentId: cleanId,
      progress,
      updatedAt,
    };

    if (this.mode === 'mongodb' && this.progressModel) {
      await this.progressModel
        .findOneAndUpdate(
          { studentId: cleanId },
          { $set: { progress, updatedAt } },
          { upsert: true, new: true }
        )
        .lean()
        .exec();
      return record;
    }

    this.localProgressMap[cleanId] = record;
    this.persistLocalProgress();
    return { ...record };
  }

  // ==================== STUDENT ASSIGNMENTS ====================

  async listAssignmentsByStudent(studentId: string): Promise<StoredAssignmentRecord[]> {
    const cleanId = String(studentId).trim();
    if (!cleanId) return [];

    if (this.mode === 'mongodb' && this.assignmentModel) {
      const docs = await this.assignmentModel
        .find({ studentId: cleanId })
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeAssignmentDoc(d));
    }

    return this.localAssignments
      .filter((a) => a.studentId === cleanId)
      .map((a) => ({ ...a }));
  }

  async createAssignment(record: StoredAssignmentRecord): Promise<StoredAssignmentRecord> {
    if (this.mode === 'mongodb' && this.assignmentModel) {
      const created = await this.assignmentModel.create(record);
      return this.normalizeAssignmentDoc(created);
    }

    this.localAssignments = [record, ...this.localAssignments];
    this.persistLocalAssignments();
    return { ...record };
  }

  async toggleAssignmentCompletion(
    studentId: string,
    assignmentId: string
  ): Promise<StoredAssignmentRecord | null> {
    const cleanStudentId = String(studentId).trim();
    const cleanAssignmentId = String(assignmentId).trim();
    if (!cleanStudentId || !cleanAssignmentId) return null;

    if (this.mode === 'mongodb' && this.assignmentModel) {
      const existing = await this.assignmentModel
        .findOne({ id: cleanAssignmentId, studentId: cleanStudentId })
        .lean()
        .exec();
      if (!existing) return null;

      const nextCompleted = !Boolean((existing as any).completed);
      const nextCompletedDate = nextCompleted ? 'Bugun' : '';
      const updated = await this.assignmentModel
        .findOneAndUpdate(
          { id: cleanAssignmentId, studentId: cleanStudentId },
          { $set: { completed: nextCompleted, completedDate: nextCompletedDate } },
          { new: true }
        )
        .lean()
        .exec();
      return updated ? this.normalizeAssignmentDoc(updated) : null;
    }

    const idx = this.localAssignments.findIndex(
      (a) => a.id === cleanAssignmentId && a.studentId === cleanStudentId
    );
    if (idx < 0) return null;

    const current = this.localAssignments[idx];
    const nextCompleted = !current.completed;
    const updated: StoredAssignmentRecord = {
      ...current,
      completed: nextCompleted,
      completedDate: nextCompleted ? 'Bugun' : undefined,
    };
    this.localAssignments[idx] = updated;
    this.persistLocalAssignments();
    return { ...updated };
  }

  // ==================== STUDENT ACTIVITIES (REAL-TIME FEED) ====================

  async addStudentActivity(
    record: StoredStudentActivityRecord
  ): Promise<StoredStudentActivityRecord> {
    if (this.mode === 'mongodb' && this.activityModel) {
      const created = await this.activityModel.create(record);
      return this.normalizeActivityDoc(created);
    }

    // Idempotent guard against duplicate IDs
    if (!this.localActivities.some((item) => item.id === record.id)) {
      this.localActivities = [record, ...this.localActivities].slice(0, 600);
      this.persistLocalActivities();
    }
    return { ...record };
  }

  async listActivitiesByStudent(
    studentId: string,
    limit: number = 40
  ): Promise<StoredStudentActivityRecord[]> {
    const cleanId = String(studentId).trim();
    if (!cleanId) return [];
    const safeLimit = Math.max(1, Math.min(100, limit));

    if (this.mode === 'mongodb' && this.activityModel) {
      const docs = await this.activityModel
        .find({ studentId: cleanId })
        .sort({ createdAt: -1 })
        .limit(safeLimit)
        .lean()
        .exec();
      return docs.map((d) => this.normalizeActivityDoc(d));
    }

    return this.localActivities
      .filter((a) => a.studentId === cleanId)
      .slice(0, safeLimit)
      .map((a) => ({ ...a }));
  }

  // ==================== AUTH CODES (EMAIL OTP & PASSWORD RESET) ====================

  async createAuthCode(record: StoredAuthCodeRecord): Promise<StoredAuthCodeRecord> {
    if (this.mode === 'mongodb' && this.authCodeModel) {
      const created = await this.authCodeModel.create({
        ...record,
        consumedAt: record.consumedAt || '',
      });
      return this.normalizeAuthCodeDoc(created);
    }

    this.localAuthCodes = [record, ...this.localAuthCodes].slice(0, 400);
    this.persistLocalAuthCodes();
    return { ...record };
  }

  async findMostRecentAuthCode(
    email: string,
    purpose: AuthCodePurpose
  ): Promise<StoredAuthCodeRecord | null> {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return null;

    if (this.mode === 'mongodb' && this.authCodeModel) {
      const doc = await this.authCodeModel
        .findOne({ email: cleanEmail, purpose })
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return doc ? this.normalizeAuthCodeDoc(doc) : null;
    }

    const matches = this.localAuthCodes
      .filter((c) => c.email.toLowerCase() === cleanEmail && c.purpose === purpose)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return matches[0] ? { ...matches[0] } : null;
  }

  async findLatestActiveAuthCode(
    email: string,
    purpose: AuthCodePurpose
  ): Promise<StoredAuthCodeRecord | null> {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return null;

    if (this.mode === 'mongodb' && this.authCodeModel) {
      const doc = await this.authCodeModel
        .findOne({
          email: cleanEmail,
          purpose,
          $or: [{ consumedAt: '' }, { consumedAt: { $exists: false } }, { consumedAt: null }],
        })
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return doc ? this.normalizeAuthCodeDoc(doc) : null;
    }

    const matches = this.localAuthCodes
      .filter(
        (c) =>
          c.email.toLowerCase() === cleanEmail &&
          c.purpose === purpose &&
          !c.consumedAt
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return matches[0] ? { ...matches[0] } : null;
  }

  async invalidateAuthCodes(email: string, purpose: AuthCodePurpose): Promise<void> {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return;
    const nowIso = new Date().toISOString();

    if (this.mode === 'mongodb' && this.authCodeModel) {
      await this.authCodeModel
        .updateMany(
          {
            email: cleanEmail,
            purpose,
            $or: [{ consumedAt: '' }, { consumedAt: { $exists: false } }, { consumedAt: null }],
          },
          { $set: { consumedAt: nowIso } }
        )
        .exec();
      return;
    }

    let changed = false;
    this.localAuthCodes = this.localAuthCodes.map((c) => {
      if (c.email.toLowerCase() === cleanEmail && c.purpose === purpose && !c.consumedAt) {
        changed = true;
        return { ...c, consumedAt: nowIso };
      }
      return c;
    });
    if (changed) {
      this.persistLocalAuthCodes();
    }
  }

  async updateAuthCode(
    id: string,
    patch: Partial<StoredAuthCodeRecord>
  ): Promise<StoredAuthCodeRecord | null> {
    const cleanId = String(id || '').trim();
    if (!cleanId) return null;

    if (this.mode === 'mongodb' && this.authCodeModel) {
      const updated = await this.authCodeModel
        .findOneAndUpdate({ id: cleanId }, { $set: patch }, { new: true })
        .lean()
        .exec();
      return updated ? this.normalizeAuthCodeDoc(updated) : null;
    }

    const idx = this.localAuthCodes.findIndex((c) => c.id === cleanId);
    if (idx < 0) return null;

    const updated: StoredAuthCodeRecord = {
      ...this.localAuthCodes[idx],
      ...patch,
      id: this.localAuthCodes[idx].id,
    };
    this.localAuthCodes[idx] = updated;
    this.persistLocalAuthCodes();
    return { ...updated };
  }

  // ==================== VOICE HOMEWORK SUBMISSIONS ====================

  async listHomeworkSubmissionsByStudent(
    studentId: string
  ): Promise<StoredHomeworkSubmissionRecord[]> {
    const cleanId = String(studentId || '').trim();
    if (!cleanId) return [];

    if (this.mode === 'mongodb' && this.homeworkSubModel) {
      const docs = await this.homeworkSubModel
        .find({ studentId: cleanId })
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeHomeworkSubDoc(d));
    }

    return this.localHomeworkSubs
      .filter((h) => h.studentId === cleanId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((h) => ({ ...h }));
  }

  async findHomeworkSubmissionByAssignment(
    studentId: string,
    assignmentId: string
  ): Promise<StoredHomeworkSubmissionRecord | null> {
    const cleanStudent = String(studentId || '').trim();
    const cleanAssignment = String(assignmentId || '').trim();
    if (!cleanStudent || !cleanAssignment) return null;

    if (this.mode === 'mongodb' && this.homeworkSubModel) {
      const doc = await this.homeworkSubModel
        .findOne({ studentId: cleanStudent, assignmentId: cleanAssignment })
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return doc ? this.normalizeHomeworkSubDoc(doc) : null;
    }

    const found = this.localHomeworkSubs.find(
      (h) => h.studentId === cleanStudent && h.assignmentId === cleanAssignment
    );
    return found ? { ...found } : null;
  }

  async upsertHomeworkSubmission(
    record: StoredHomeworkSubmissionRecord
  ): Promise<StoredHomeworkSubmissionRecord> {
    if (this.mode === 'mongodb' && this.homeworkSubModel) {
      const updated = await this.homeworkSubModel
        .findOneAndUpdate(
          { studentId: record.studentId, assignmentId: record.assignmentId },
          { $set: record },
          { upsert: true, new: true }
        )
        .lean()
        .exec();
      return this.normalizeHomeworkSubDoc(updated);
    }

    const idx = this.localHomeworkSubs.findIndex(
      (h) => h.studentId === record.studentId && h.assignmentId === record.assignmentId
    );
    if (idx >= 0) {
      this.localHomeworkSubs[idx] = { ...record };
    } else {
      this.localHomeworkSubs = [{ ...record }, ...this.localHomeworkSubs].slice(0, 300);
    }
    this.persistLocalHomeworkSubs();
    return { ...record };
  }

  async updateHomeworkSubmission(
    studentId: string,
    assignmentId: string,
    patch: Partial<StoredHomeworkSubmissionRecord>
  ): Promise<StoredHomeworkSubmissionRecord | null> {
    const cleanStudent = String(studentId || '').trim();
    const cleanAssignment = String(assignmentId || '').trim();
    if (!cleanStudent || !cleanAssignment) return null;

    if (this.mode === 'mongodb' && this.homeworkSubModel) {
      const updated = await this.homeworkSubModel
        .findOneAndUpdate(
          { studentId: cleanStudent, assignmentId: cleanAssignment },
          { $set: patch },
          { new: true }
        )
        .lean()
        .exec();
      return updated ? this.normalizeHomeworkSubDoc(updated) : null;
    }

    const idx = this.localHomeworkSubs.findIndex(
      (h) => h.studentId === cleanStudent && h.assignmentId === cleanAssignment
    );
    if (idx < 0) return null;

    const updated: StoredHomeworkSubmissionRecord = {
      ...this.localHomeworkSubs[idx],
      ...patch,
      id: this.localHomeworkSubs[idx].id,
    };
    this.localHomeworkSubs[idx] = updated;
    this.persistLocalHomeworkSubs();
    return { ...updated };
  }

  async markAssignmentCompletedWithScore(
    studentId: string,
    assignmentId: string,
    score?: number,
    notes?: string
  ): Promise<StoredAssignmentRecord | null> {
    const cleanStudent = String(studentId || '').trim();
    const cleanAssignment = String(assignmentId || '').trim();
    if (!cleanStudent || !cleanAssignment) return null;

    const patch: Partial<StoredAssignmentRecord> = {
      completed: true,
      completedDate: new Date().toISOString().slice(0, 10),
      ...(typeof score === 'number' ? { score } : {}),
      ...(notes ? { notes } : {}),
    };

    if (this.mode === 'mongodb' && this.assignmentModel) {
      const updated = await this.assignmentModel
        .findOneAndUpdate(
          { id: cleanAssignment, studentId: cleanStudent },
          { $set: patch },
          { new: true }
        )
        .lean()
        .exec();
      return updated ? this.normalizeAssignmentDoc(updated) : null;
    }

    const idx = this.localAssignments.findIndex(
      (a) => a.id === cleanAssignment && a.studentId === cleanStudent
    );
    if (idx < 0) return null;
    const updated: StoredAssignmentRecord = { ...this.localAssignments[idx], ...patch };
    this.localAssignments[idx] = updated;
    this.persistLocalAssignments();
    return { ...updated };
  }

  // ==================== DUAL-CHANNEL LIVE CHAT ====================

  async listChatMessagesByStudent(
    studentId: string,
    channel?: ChatChannel,
    limit: number = 100
  ): Promise<StoredChatMessageRecord[]> {
    const cleanId = String(studentId || '').trim();
    if (!cleanId) return [];
    const safeLimit = Math.max(1, Math.min(200, limit));

    if (this.mode === 'mongodb' && this.chatMsgModel) {
      const query: Record<string, unknown> = { studentId: cleanId };
      if (channel === 'teacher_student') {
        query.channel = 'teacher_student';
      } else if (channel === 'teacher_parent') {
        query.$or = [
          { channel: 'teacher_parent' },
          { channel: { $exists: false } },
          { channel: null },
        ];
      }
      const docs = await this.chatMsgModel
        .find(query)
        .sort({ createdAt: -1 })
        .limit(safeLimit)
        .lean()
        .exec();
      return docs.map((d) => this.normalizeChatMsgDoc(d)).reverse();
    }

    return this.localChatMsgs
      .filter((m) => {
        if (m.studentId !== cleanId) return false;
        if (!channel) return true;
        const msgCh: ChatChannel =
          m.channel === 'teacher_student' ? 'teacher_student' : 'teacher_parent';
        return msgCh === channel;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .slice(-safeLimit)
      .map((m) => ({
        ...m,
        channel: m.channel === 'teacher_student' ? 'teacher_student' : 'teacher_parent',
      }));
  }

  async listChatMessagesForStudents(studentIds: string[]): Promise<StoredChatMessageRecord[]> {
    const cleanIds = Array.from(new Set(studentIds.map((id) => String(id || '').trim()).filter(Boolean)));
    if (cleanIds.length === 0) return [];

    if (this.mode === 'mongodb' && this.chatMsgModel) {
      const docs = await this.chatMsgModel
        .find({ studentId: { $in: cleanIds } })
        .sort({ createdAt: 1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeChatMsgDoc(d));
    }

    const idSet = new Set(cleanIds);
    return this.localChatMsgs
      .filter((m) => idSet.has(m.studentId))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((m) => ({
        ...m,
        channel: m.channel === 'teacher_student' ? 'teacher_student' : 'teacher_parent',
      }));
  }

  async addChatMessage(record: StoredChatMessageRecord): Promise<StoredChatMessageRecord> {
    if (this.mode === 'mongodb' && this.chatMsgModel) {
      const created = await this.chatMsgModel.create(record);
      return this.normalizeChatMsgDoc(created);
    }

    this.localChatMsgs = [...this.localChatMsgs, { ...record }].slice(-1200);
    this.persistLocalChatMsgs();
    return { ...record };
  }

  async listChatReadStatesForUser(userId: string): Promise<StoredChatReadStateRecord[]> {
    const cleanUserId = String(userId || '').trim();
    if (!cleanUserId) return [];

    if (this.mode === 'mongodb' && this.chatReadStateModel) {
      const docs = await this.chatReadStateModel
        .find({ userId: cleanUserId })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeChatReadStateDoc(d));
    }

    return Object.values(this.localChatReadStates)
      .filter((r) => r.userId === cleanUserId)
      .map((r) => ({ ...r }));
  }

  async upsertChatReadState(
    userId: string,
    studentId: string,
    channel: ChatChannel,
    lastReadAt: string = new Date().toISOString()
  ): Promise<StoredChatReadStateRecord> {
    const cleanUser = String(userId || '').trim();
    const cleanStudent = String(studentId || '').trim();
    const key = `${cleanUser}::${cleanStudent}::${channel}`;
    const record: StoredChatReadStateRecord = {
      key,
      userId: cleanUser,
      studentId: cleanStudent,
      channel,
      lastReadAt,
    };

    if (this.mode === 'mongodb' && this.chatReadStateModel) {
      const updated = await this.chatReadStateModel
        .findOneAndUpdate(
          { key },
          { $set: record },
          { upsert: true, new: true }
        )
        .lean()
        .exec();
      return this.normalizeChatReadStateDoc(updated);
    }

    this.localChatReadStates[key] = record;
    this.persistLocalChatReadStates();
    return { ...record };
  }

  // ==================== GROUP CHATS ====================

  async listChatGroupsForUser(
    userId: string,
    isSuperadmin: boolean = false
  ): Promise<StoredChatGroupRecord[]> {
    const cleanUserId = String(userId || '').trim();
    if (!cleanUserId) return [];

    if (this.mode === 'mongodb' && this.chatGroupModel) {
      const query = isSuperadmin
        ? {}
        : {
            $or: [
              { memberIds: cleanUserId },
              { adminIds: cleanUserId },
              { createdById: cleanUserId },
            ],
          };
      const docs = await this.chatGroupModel.find(query).sort({ updatedAt: -1 }).lean().exec();
      return docs.map((d) => this.normalizeChatGroupDoc(d));
    }

    return this.localChatGroups
      .filter(
        (g) =>
          isSuperadmin ||
          g.memberIds.includes(cleanUserId) ||
          g.adminIds.includes(cleanUserId) ||
          g.createdById === cleanUserId
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((g) => ({
        ...g,
        adminIds: [...g.adminIds],
        memberIds: [...g.memberIds],
      }));
  }

  async findChatGroupById(groupId: string): Promise<StoredChatGroupRecord | null> {
    const cleanId = String(groupId || '').trim();
    if (!cleanId) return null;

    if (this.mode === 'mongodb' && this.chatGroupModel) {
      const doc = await this.chatGroupModel.findOne({ id: cleanId }).lean().exec();
      return doc ? this.normalizeChatGroupDoc(doc) : null;
    }

    const found = this.localChatGroups.find((g) => g.id === cleanId);
    return found
      ? { ...found, adminIds: [...found.adminIds], memberIds: [...found.memberIds] }
      : null;
  }

  async findChatGroupByInviteCode(inviteCode: string): Promise<StoredChatGroupRecord | null> {
    const cleanCode = String(inviteCode || '').trim().toUpperCase();
    if (!cleanCode) return null;

    if (this.mode === 'mongodb' && this.chatGroupModel) {
      const doc = await this.chatGroupModel.findOne({ inviteCode: cleanCode }).lean().exec();
      return doc ? this.normalizeChatGroupDoc(doc) : null;
    }

    const found = this.localChatGroups.find((g) => g.inviteCode.toUpperCase() === cleanCode);
    return found
      ? { ...found, adminIds: [...found.adminIds], memberIds: [...found.memberIds] }
      : null;
  }

  async createChatGroup(record: StoredChatGroupRecord): Promise<StoredChatGroupRecord> {
    const normalized = this.normalizeChatGroupDoc(record);
    if (this.mode === 'mongodb' && this.chatGroupModel) {
      const created = await this.chatGroupModel.create(normalized);
      return this.normalizeChatGroupDoc(created);
    }

    this.localChatGroups = [normalized, ...this.localChatGroups];
    this.persistLocalChatGroups();
    return {
      ...normalized,
      adminIds: [...normalized.adminIds],
      memberIds: [...normalized.memberIds],
    };
  }

  async updateChatGroup(
    groupId: string,
    patch: Partial<StoredChatGroupRecord>
  ): Promise<StoredChatGroupRecord | null> {
    const cleanId = String(groupId || '').trim();
    if (!cleanId) return null;

    const safePatch: Partial<StoredChatGroupRecord> = {
      ...patch,
      updatedAt: patch.updatedAt || new Date().toISOString(),
    };
    delete (safePatch as any).id;

    if (this.mode === 'mongodb' && this.chatGroupModel) {
      const updated = await this.chatGroupModel
        .findOneAndUpdate({ id: cleanId }, { $set: safePatch }, { new: true })
        .lean()
        .exec();
      return updated ? this.normalizeChatGroupDoc(updated) : null;
    }

    const idx = this.localChatGroups.findIndex((g) => g.id === cleanId);
    if (idx < 0) return null;

    const merged = this.normalizeChatGroupDoc({
      ...this.localChatGroups[idx],
      ...safePatch,
      id: cleanId,
    });
    this.localChatGroups[idx] = merged;
    this.persistLocalChatGroups();
    return {
      ...merged,
      adminIds: [...merged.adminIds],
      memberIds: [...merged.memberIds],
    };
  }

  async deleteChatGroup(groupId: string): Promise<boolean> {
    const cleanId = String(groupId || '').trim();
    if (!cleanId) return false;

    if (this.mode === 'mongodb' && this.chatGroupModel) {
      const res = await this.chatGroupModel.deleteOne({ id: cleanId }).exec();
      if (this.groupMsgModel) {
        await this.groupMsgModel.deleteMany({ groupId: cleanId }).exec();
      }
      if (this.groupReadStateModel) {
        await this.groupReadStateModel.deleteMany({ groupId: cleanId }).exec();
      }
      return (res.deletedCount || 0) > 0;
    }

    const prevLen = this.localChatGroups.length;
    this.localChatGroups = this.localChatGroups.filter((g) => g.id !== cleanId);
    if (this.localChatGroups.length === prevLen) return false;

    this.localGroupMsgs = this.localGroupMsgs.filter((m) => m.groupId !== cleanId);
    for (const key of Object.keys(this.localGroupReadStates)) {
      if (this.localGroupReadStates[key]?.groupId === cleanId) {
        delete this.localGroupReadStates[key];
      }
    }
    this.persistLocalChatGroups();
    this.persistLocalGroupMsgs();
    this.persistLocalGroupReadStates();
    return true;
  }

  async listGroupMessages(
    groupId: string,
    limit: number = 150
  ): Promise<StoredGroupChatMessageRecord[]> {
    const cleanId = String(groupId || '').trim();
    if (!cleanId) return [];
    const safeLimit = Math.max(1, Math.min(250, limit));

    if (this.mode === 'mongodb' && this.groupMsgModel) {
      const docs = await this.groupMsgModel
        .find({ groupId: cleanId })
        .sort({ createdAt: -1 })
        .limit(safeLimit)
        .lean()
        .exec();
      return docs.map((d) => this.normalizeGroupMsgDoc(d)).reverse();
    }

    return this.localGroupMsgs
      .filter((m) => m.groupId === cleanId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .slice(-safeLimit)
      .map((m) => ({ ...m }));
  }

  async listGroupMessagesForGroups(groupIds: string[]): Promise<StoredGroupChatMessageRecord[]> {
    const cleanIds = Array.from(
      new Set(groupIds.map((id) => String(id || '').trim()).filter(Boolean))
    );
    if (cleanIds.length === 0) return [];

    if (this.mode === 'mongodb' && this.groupMsgModel) {
      const docs = await this.groupMsgModel
        .find({ groupId: { $in: cleanIds } })
        .sort({ createdAt: 1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeGroupMsgDoc(d));
    }

    const idSet = new Set(cleanIds);
    return this.localGroupMsgs
      .filter((m) => idSet.has(m.groupId))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((m) => ({ ...m }));
  }

  async addGroupMessage(
    record: StoredGroupChatMessageRecord
  ): Promise<StoredGroupChatMessageRecord> {
    const normalized = this.normalizeGroupMsgDoc(record);
    if (this.mode === 'mongodb' && this.groupMsgModel) {
      const created = await this.groupMsgModel.create(normalized);
      return this.normalizeGroupMsgDoc(created);
    }

    this.localGroupMsgs = [...this.localGroupMsgs, normalized].slice(-2000);
    this.persistLocalGroupMsgs();
    return { ...normalized };
  }

  async listGroupReadStatesForUser(userId: string): Promise<StoredGroupChatReadStateRecord[]> {
    const cleanUserId = String(userId || '').trim();
    if (!cleanUserId) return [];

    if (this.mode === 'mongodb' && this.groupReadStateModel) {
      const docs = await this.groupReadStateModel.find({ userId: cleanUserId }).lean().exec();
      return docs.map((d) => this.normalizeGroupReadStateDoc(d));
    }

    return Object.values(this.localGroupReadStates)
      .filter((r) => r.userId === cleanUserId)
      .map((r) => ({ ...r }));
  }

  async upsertGroupReadState(
    userId: string,
    groupId: string,
    lastReadAt: string = new Date().toISOString()
  ): Promise<StoredGroupChatReadStateRecord> {
    const cleanUser = String(userId || '').trim();
    const cleanGroup = String(groupId || '').trim();
    const key = `${cleanUser}::${cleanGroup}`;
    const record: StoredGroupChatReadStateRecord = {
      key,
      userId: cleanUser,
      groupId: cleanGroup,
      lastReadAt,
    };

    if (this.mode === 'mongodb' && this.groupReadStateModel) {
      const updated = await this.groupReadStateModel
        .findOneAndUpdate({ key }, { $set: record }, { upsert: true, new: true })
        .lean()
        .exec();
      return this.normalizeGroupReadStateDoc(updated);
    }

    this.localGroupReadStates[key] = record;
    this.persistLocalGroupReadStates();
    return { ...record };
  }
}


