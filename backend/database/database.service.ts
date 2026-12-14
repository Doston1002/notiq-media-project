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
import {
  StoredCourseEnrollmentRecord,
  StoredCourseJoinRequestRecord,
  StoredCourseRecord,
  StoredCourseSessionRecord,
  getCourseEnrollmentMongooseModel,
  getCourseJoinRequestMongooseModel,
  getCourseMongooseModel,
  getCourseSessionMongooseModel,
} from './course.schema.ts';
import {
  StoredChatAttachmentRecord,
  getChatAttachmentMongooseModel,
} from './chat-attachment.schema.ts';
import type { ChatAttachmentSummary } from '../chat-media/chat-attachment.util.ts';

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
  private courseModel: Model<any> | null = null;
  private courseEnrollmentModel: Model<any> | null = null;
  private courseJoinRequestModel: Model<any> | null = null;
  private courseSessionModel: Model<any> | null = null;
  private chatAttachmentModel: Model<any> | null = null;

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
  private localCourses: StoredCourseRecord[] = [];
  private localCourseEnrollments: StoredCourseEnrollmentRecord[] = [];
  private localCourseJoinRequests: StoredCourseJoinRequestRecord[] = [];
  private localCourseSessions: StoredCourseSessionRecord[] = [];
  private localChatAttachments: StoredChatAttachmentRecord[] = [];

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
  private readonly coursesFallbackFilePath: string;
  private readonly courseEnrollmentsFallbackFilePath: string;
  private readonly courseJoinRequestsFallbackFilePath: string;
  private readonly courseSessionsFallbackFilePath: string;
  private readonly chatAttachmentsFallbackFilePath: string;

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
    this.coursesFallbackFilePath = path.resolve(this.dataDir, 'notiq-courses.json');
    this.courseEnrollmentsFallbackFilePath = path.resolve(
      this.dataDir,
      'notiq-course-enrollments.json'
    );
    this.courseJoinRequestsFallbackFilePath = path.resolve(
      this.dataDir,
      'notiq-course-join-requests.json'
    );
    this.courseSessionsFallbackFilePath = path.resolve(
      this.dataDir,
      'notiq-course-sessions.json'
    );
    this.chatAttachmentsFallbackFilePath = path.resolve(
      this.dataDir,
      'notiq-chat-attachments.json'
    );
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
        this.courseModel = getCourseMongooseModel();
        this.courseEnrollmentModel = getCourseEnrollmentMongooseModel();
        this.courseJoinRequestModel = getCourseJoinRequestMongooseModel();
        this.courseSessionModel = getCourseSessionMongooseModel();
        this.chatAttachmentModel = getChatAttachmentMongooseModel();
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
            .map((m) => this.normalizeChatMsgDoc(m));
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

    try {
      if (fs.existsSync(this.coursesFallbackFilePath)) {
        const raw = fs.readFileSync(this.coursesFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localCourses = parsed
            .filter(
              (c): c is StoredCourseRecord =>
                Boolean(c && typeof c.id === 'string' && typeof c.title === 'string')
            )
            .map((c) => this.normalizeCourseDoc(c));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local courses store:', err);
      this.localCourses = [];
    }

    try {
      if (fs.existsSync(this.courseEnrollmentsFallbackFilePath)) {
        const raw = fs.readFileSync(this.courseEnrollmentsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localCourseEnrollments = parsed
            .filter(
              (e): e is StoredCourseEnrollmentRecord =>
                Boolean(e && typeof e.id === 'string' && typeof e.courseId === 'string')
            )
            .map((e) => this.normalizeCourseEnrollmentDoc(e));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local course enrollments store:', err);
      this.localCourseEnrollments = [];
    }

    try {
      if (fs.existsSync(this.courseJoinRequestsFallbackFilePath)) {
        const raw = fs.readFileSync(this.courseJoinRequestsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localCourseJoinRequests = parsed
            .filter(
              (r): r is StoredCourseJoinRequestRecord =>
                Boolean(r && typeof r.id === 'string' && typeof r.courseId === 'string')
            )
            .map((r) => this.normalizeCourseJoinRequestDoc(r));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local course join requests store:', err);
      this.localCourseJoinRequests = [];
    }

    try {
      if (fs.existsSync(this.courseSessionsFallbackFilePath)) {
        const raw = fs.readFileSync(this.courseSessionsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localCourseSessions = parsed
            .filter(
              (s): s is StoredCourseSessionRecord =>
                Boolean(s && typeof s.id === 'string' && typeof s.courseId === 'string')
            )
            .map((s) => this.normalizeCourseSessionDoc(s));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local course sessions store:', err);
      this.localCourseSessions = [];
    }

    try {
      if (fs.existsSync(this.chatAttachmentsFallbackFilePath)) {
        const raw = fs.readFileSync(this.chatAttachmentsFallbackFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.localChatAttachments = parsed
            .filter(
              (a): a is StoredChatAttachmentRecord =>
                Boolean(a && typeof a.id === 'string' && typeof a.storedFileName === 'string')
            )
            .map((a) => this.normalizeChatAttachmentDoc(a));
        }
      }
    } catch (err) {
      console.warn('[NestJS Database] Failed to load local chat attachments store:', err);
      this.localChatAttachments = [];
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

  private persistLocalCourses(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.coursesFallbackFilePath,
        JSON.stringify(this.localCourses, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local courses store:', err);
    }
  }

  private persistLocalCourseEnrollments(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.courseEnrollmentsFallbackFilePath,
        JSON.stringify(this.localCourseEnrollments, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local course enrollments store:', err);
    }
  }

  private persistLocalCourseJoinRequests(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.courseJoinRequestsFallbackFilePath,
        JSON.stringify(this.localCourseJoinRequests, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local course join requests store:', err);
    }
  }

  private persistLocalCourseSessions(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.courseSessionsFallbackFilePath,
        JSON.stringify(this.localCourseSessions, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local course sessions store:', err);
    }
  }

  private persistLocalChatAttachments(): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(
        this.chatAttachmentsFallbackFilePath,
        JSON.stringify(this.localChatAttachments.slice(-3000), null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('[NestJS Database] Failed to persist local chat attachments store:', err);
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

  private normalizeAttachmentSummaries(raw: unknown): ChatAttachmentSummary[] | undefined {
    if (!Array.isArray(raw) || raw.length === 0) return undefined;
    const normalized: ChatAttachmentSummary[] = [];
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const a = item as Record<string, unknown>;
      const id = String(a.id || '').trim();
      const url = String(a.url || '').trim();
      const fileName = String(a.fileName || '').trim();
      const mimeType = String(a.mimeType || '').trim();
      const kind =
        a.kind === 'image' || a.kind === 'video' || a.kind === 'file' ? a.kind : 'file';
      const sizeBytes = typeof a.sizeBytes === 'number' && a.sizeBytes > 0 ? a.sizeBytes : 0;
      if (!id || !url || !fileName) continue;
      normalized.push({
        id,
        kind,
        url,
        fileName,
        mimeType: mimeType || 'application/octet-stream',
        sizeBytes,
        ...(typeof a.width === 'number' && a.width > 0 ? { width: a.width } : {}),
        ...(typeof a.height === 'number' && a.height > 0 ? { height: a.height } : {}),
        ...(typeof a.durationSec === 'number' && a.durationSec > 0
          ? { durationSec: a.durationSec }
          : {}),
      });
    }
    return normalized.length > 0 ? normalized : undefined;
  }

  private normalizeChatAttachmentDoc(doc: any): StoredChatAttachmentRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      scope: obj.scope === 'group' ? 'group' : 'direct',
      studentId: obj.studentId ? String(obj.studentId) : undefined,
      channel:
        obj.channel === 'teacher_student'
          ? 'teacher_student'
          : obj.channel === 'teacher_parent'
            ? 'teacher_parent'
            : undefined,
      groupId: obj.groupId ? String(obj.groupId) : undefined,
      uploaderId: String(obj.uploaderId || ''),
      kind: obj.kind === 'image' || obj.kind === 'video' ? obj.kind : 'file',
      fileName: String(obj.fileName || 'attachment'),
      storedFileName: String(obj.storedFileName || ''),
      mimeType: String(obj.mimeType || 'application/octet-stream'),
      sizeBytes: typeof obj.sizeBytes === 'number' && obj.sizeBytes > 0 ? obj.sizeBytes : 0,
      width: typeof obj.width === 'number' && obj.width > 0 ? obj.width : undefined,
      height: typeof obj.height === 'number' && obj.height > 0 ? obj.height : undefined,
      durationSec:
        typeof obj.durationSec === 'number' && obj.durationSec > 0 ? obj.durationSec : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeChatMsgDoc(doc: any): StoredChatMessageRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    const attachments = this.normalizeAttachmentSummaries(obj.attachments);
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
      ...(attachments ? { attachments } : {}),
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
    const attachments = this.normalizeAttachmentSummaries(obj.attachments);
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
      ...(attachments ? { attachments } : {}),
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

  // ==================== MULTI-STUDENT HOMEWORK INBOX HELPERS ====================

  async listAssignmentsByStudents(studentIds: string[]): Promise<StoredAssignmentRecord[]> {
    const cleanIds = Array.from(
      new Set(studentIds.map((id) => String(id || '').trim()).filter(Boolean))
    );
    if (cleanIds.length === 0) return [];

    if (this.mode === 'mongodb' && this.assignmentModel) {
      const docs = await this.assignmentModel
        .find({ studentId: { $in: cleanIds } })
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeAssignmentDoc(d));
    }

    const idSet = new Set(cleanIds);
    return this.localAssignments
      .filter((a) => idSet.has(a.studentId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((a) => ({ ...a }));
  }

  async listHomeworkSubmissionsByStudents(
    studentIds: string[]
  ): Promise<StoredHomeworkSubmissionRecord[]> {
    const cleanIds = Array.from(
      new Set(studentIds.map((id) => String(id || '').trim()).filter(Boolean))
    );
    if (cleanIds.length === 0) return [];

    if (this.mode === 'mongodb' && this.homeworkSubModel) {
      const docs = await this.homeworkSubModel
        .find({ studentId: { $in: cleanIds } })
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeHomeworkSubDoc(d));
    }

    const idSet = new Set(cleanIds);
    return this.localHomeworkSubs
      .filter((h) => idSet.has(h.studentId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((h) => ({ ...h }));
  }

  // ==================== COURSES, ENROLLMENTS, REQUESTS & SESSIONS ====================

  private normalizeCourseDoc(doc: any): StoredCourseRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      teacherId: String(obj.teacherId || ''),
      teacherName: String(obj.teacherName || ''),
      title: String(obj.title || ''),
      description: String(obj.description || ''),
      visibility: obj.visibility === 'closed' ? 'closed' : 'open',
      status:
        obj.status === 'draft' || obj.status === 'archived' ? obj.status : 'published',
      lang: parseBackendLanguage(obj.lang),
      targetSound: String(obj.targetSound || 'ALL'),
      level:
        obj.level === 'orta' || obj.level === 'yuqori' ? obj.level : 'boshlangich',
      coverAccent:
        obj.coverAccent === 'indigo' ||
        obj.coverAccent === 'amber' ||
        obj.coverAccent === 'sky' ||
        obj.coverAccent === 'rose'
          ? obj.coverAccent
          : 'emerald',
      inviteCode: String(obj.inviteCode || ''),
      linkedGroupId: obj.linkedGroupId ? String(obj.linkedGroupId) : undefined,
      modules: Array.isArray(obj.modules)
        ? obj.modules.map((m: any, mIdx: number) => ({
            id: String(m.id || `mod-${mIdx + 1}`),
            title: String(m.title || ''),
            description: String(m.description || ''),
            order: typeof m.order === 'number' ? m.order : mIdx,
            lessons: Array.isArray(m.lessons)
              ? m.lessons.map((l: any, lIdx: number) => ({
                  id: String(l.id || `les-${mIdx + 1}-${lIdx + 1}`),
                  title: String(l.title || ''),
                  summary: String(l.summary || ''),
                  contentText: String(l.contentText || ''),
                  videoUrl: l.videoUrl ? String(l.videoUrl) : undefined,
                  audioDataUrl: l.audioDataUrl ? String(l.audioDataUrl) : undefined,
                  audioDurationSec:
                    typeof l.audioDurationSec === 'number' && l.audioDurationSec > 0
                      ? l.audioDurationSec
                      : undefined,
                  linkedExerciseView: l.linkedExerciseView
                    ? String(l.linkedExerciseView)
                    : undefined,
                  targetSound: l.targetSound ? String(l.targetSound) : undefined,
                  homeworkPrompt: l.homeworkPrompt ? String(l.homeworkPrompt) : undefined,
                  durationMin:
                    typeof l.durationMin === 'number' && l.durationMin > 0
                      ? l.durationMin
                      : 15,
                  order: typeof l.order === 'number' ? l.order : lIdx,
                }))
              : [],
          }))
        : [],
      announcements: Array.isArray(obj.announcements)
        ? obj.announcements.map((a: any) => ({
            id: String(a.id),
            authorId: String(a.authorId || ''),
            authorName: String(a.authorName || ''),
            text: String(a.text || ''),
            pinned: Boolean(a.pinned),
            broadcastToGroup: Boolean(a.broadcastToGroup),
            createdAt: String(a.createdAt || new Date().toISOString()),
          }))
        : [],
      createdAt: String(obj.createdAt || new Date().toISOString()),
      updatedAt: String(obj.updatedAt || obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeCourseEnrollmentDoc(doc: any): StoredCourseEnrollmentRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      courseId: String(obj.courseId),
      studentId: String(obj.studentId),
      enrolledById: String(obj.enrolledById || ''),
      joinMethod:
        obj.joinMethod === 'teacher_added' ||
        obj.joinMethod === 'invite_code' ||
        obj.joinMethod === 'request_approved'
          ? obj.joinMethod
          : 'open',
      completedLessonIds: Array.isArray(obj.completedLessonIds)
        ? Array.from(new Set(obj.completedLessonIds.map(String)))
        : [],
      progressPercent:
        typeof obj.progressPercent === 'number'
          ? Math.max(0, Math.min(100, Math.round(obj.progressPercent)))
          : 0,
      averageScore: typeof obj.averageScore === 'number' ? obj.averageScore : undefined,
      certificateCode: obj.certificateCode ? String(obj.certificateCode) : undefined,
      certificateIssuedAt: obj.certificateIssuedAt ? String(obj.certificateIssuedAt) : undefined,
      enrolledAt: String(obj.enrolledAt || new Date().toISOString()),
      updatedAt: String(obj.updatedAt || obj.enrolledAt || new Date().toISOString()),
    };
  }

  private normalizeCourseJoinRequestDoc(doc: any): StoredCourseJoinRequestRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    return {
      id: String(obj.id),
      courseId: String(obj.courseId),
      requesterId: String(obj.requesterId),
      requesterRole: obj.requesterRole as BackendUserRole,
      requesterName: String(obj.requesterName || ''),
      studentId: String(obj.studentId),
      studentName: String(obj.studentName || ''),
      note: String(obj.note || ''),
      status:
        obj.status === 'approved' || obj.status === 'rejected' ? obj.status : 'pending',
      reviewedById: obj.reviewedById ? String(obj.reviewedById) : undefined,
      reviewedAt: obj.reviewedAt ? String(obj.reviewedAt) : undefined,
      createdAt: String(obj.createdAt || new Date().toISOString()),
    };
  }

  private normalizeCourseSessionDoc(doc: any): StoredCourseSessionRecord {
    const obj = typeof doc?.toObject === 'function' ? doc.toObject() : doc;
    const rawAttendance =
      obj.attendance && typeof obj.attendance === 'object' && !Array.isArray(obj.attendance)
        ? obj.attendance
        : {};
    const attendance: Record<string, 'present' | 'absent' | 'late'> = {};
    for (const [k, v] of Object.entries(rawAttendance)) {
      if (v === 'present' || v === 'absent' || v === 'late') {
        attendance[String(k)] = v;
      }
    }
    return {
      id: String(obj.id),
      courseId: String(obj.courseId),
      teacherId: String(obj.teacherId || ''),
      title: String(obj.title || ''),
      scheduledDate: String(obj.scheduledDate || ''),
      startTime: String(obj.startTime || '10:00'),
      durationMin:
        typeof obj.durationMin === 'number' && obj.durationMin > 0 ? obj.durationMin : 30,
      mode: obj.mode === 'offline' ? 'offline' : 'online',
      meetingUrl: obj.meetingUrl ? String(obj.meetingUrl) : undefined,
      notes: obj.notes ? String(obj.notes) : undefined,
      attendance,
      createdAt: String(obj.createdAt || new Date().toISOString()),
      updatedAt: String(obj.updatedAt || obj.createdAt || new Date().toISOString()),
    };
  }

  async listAllCourses(): Promise<StoredCourseRecord[]> {
    if (this.mode === 'mongodb' && this.courseModel) {
      const docs = await this.courseModel.find({}).sort({ updatedAt: -1 }).lean().exec();
      return docs.map((d) => this.normalizeCourseDoc(d));
    }
    return [...this.localCourses]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((c) => this.normalizeCourseDoc(c));
  }

  async findCourseById(courseId: string): Promise<StoredCourseRecord | null> {
    const cleanId = String(courseId || '').trim();
    if (!cleanId) return null;
    if (this.mode === 'mongodb' && this.courseModel) {
      const doc = await this.courseModel.findOne({ id: cleanId }).lean().exec();
      return doc ? this.normalizeCourseDoc(doc) : null;
    }
    const found = this.localCourses.find((c) => c.id === cleanId);
    return found ? this.normalizeCourseDoc(found) : null;
  }

  async findCourseByInviteCode(code: string): Promise<StoredCourseRecord | null> {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) return null;
    if (this.mode === 'mongodb' && this.courseModel) {
      const doc = await this.courseModel.findOne({ inviteCode: cleanCode }).lean().exec();
      return doc ? this.normalizeCourseDoc(doc) : null;
    }
    const found = this.localCourses.find((c) => c.inviteCode.toUpperCase() === cleanCode);
    return found ? this.normalizeCourseDoc(found) : null;
  }

  async createCourse(record: StoredCourseRecord): Promise<StoredCourseRecord> {
    const normalized = this.normalizeCourseDoc(record);
    if (this.mode === 'mongodb' && this.courseModel) {
      const created = await this.courseModel.create(normalized);
      return this.normalizeCourseDoc(created);
    }
    this.localCourses = [normalized, ...this.localCourses];
    this.persistLocalCourses();
    return this.normalizeCourseDoc(normalized);
  }

  async updateCourse(
    courseId: string,
    patch: Partial<StoredCourseRecord>
  ): Promise<StoredCourseRecord | null> {
    const cleanId = String(courseId || '').trim();
    if (!cleanId) return null;
    const safePatch: Partial<StoredCourseRecord> = {
      ...patch,
      updatedAt: patch.updatedAt || new Date().toISOString(),
    };
    delete (safePatch as any).id;

    if (this.mode === 'mongodb' && this.courseModel) {
      const updated = await this.courseModel
        .findOneAndUpdate({ id: cleanId }, { $set: safePatch }, { new: true })
        .lean()
        .exec();
      return updated ? this.normalizeCourseDoc(updated) : null;
    }

    const idx = this.localCourses.findIndex((c) => c.id === cleanId);
    if (idx < 0) return null;
    const merged = this.normalizeCourseDoc({
      ...this.localCourses[idx],
      ...safePatch,
      id: cleanId,
    });
    this.localCourses[idx] = merged;
    this.persistLocalCourses();
    return this.normalizeCourseDoc(merged);
  }

  async deleteCourse(courseId: string): Promise<boolean> {
    const cleanId = String(courseId || '').trim();
    if (!cleanId) return false;
    if (this.mode === 'mongodb' && this.courseModel) {
      const res = await this.courseModel.deleteOne({ id: cleanId }).exec();
      if (this.courseEnrollmentModel) {
        await this.courseEnrollmentModel.deleteMany({ courseId: cleanId }).exec();
      }
      if (this.courseJoinRequestModel) {
        await this.courseJoinRequestModel.deleteMany({ courseId: cleanId }).exec();
      }
      if (this.courseSessionModel) {
        await this.courseSessionModel.deleteMany({ courseId: cleanId }).exec();
      }
      return (res.deletedCount || 0) > 0;
    }

    const prevLen = this.localCourses.length;
    this.localCourses = this.localCourses.filter((c) => c.id !== cleanId);
    if (this.localCourses.length === prevLen) return false;
    this.localCourseEnrollments = this.localCourseEnrollments.filter(
      (e) => e.courseId !== cleanId
    );
    this.localCourseJoinRequests = this.localCourseJoinRequests.filter(
      (r) => r.courseId !== cleanId
    );
    this.localCourseSessions = this.localCourseSessions.filter((s) => s.courseId !== cleanId);
    this.persistLocalCourses();
    this.persistLocalCourseEnrollments();
    this.persistLocalCourseJoinRequests();
    this.persistLocalCourseSessions();
    return true;
  }

  async listEnrollmentsByCourse(courseId: string): Promise<StoredCourseEnrollmentRecord[]> {
    const cleanId = String(courseId || '').trim();
    if (!cleanId) return [];
    if (this.mode === 'mongodb' && this.courseEnrollmentModel) {
      const docs = await this.courseEnrollmentModel
        .find({ courseId: cleanId })
        .sort({ enrolledAt: -1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeCourseEnrollmentDoc(d));
    }
    return this.localCourseEnrollments
      .filter((e) => e.courseId === cleanId)
      .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt))
      .map((e) => this.normalizeCourseEnrollmentDoc(e));
  }

  async listAllCourseEnrollments(): Promise<StoredCourseEnrollmentRecord[]> {
    if (this.mode === 'mongodb' && this.courseEnrollmentModel) {
      const docs = await this.courseEnrollmentModel.find({}).lean().exec();
      return docs.map((d) => this.normalizeCourseEnrollmentDoc(d));
    }
    return this.localCourseEnrollments.map((e) => this.normalizeCourseEnrollmentDoc(e));
  }

  async findCourseEnrollment(
    courseId: string,
    studentId: string
  ): Promise<StoredCourseEnrollmentRecord | null> {
    const cId = String(courseId || '').trim();
    const sId = String(studentId || '').trim();
    if (!cId || !sId) return null;
    if (this.mode === 'mongodb' && this.courseEnrollmentModel) {
      const doc = await this.courseEnrollmentModel
        .findOne({ courseId: cId, studentId: sId })
        .lean()
        .exec();
      return doc ? this.normalizeCourseEnrollmentDoc(doc) : null;
    }
    const found = this.localCourseEnrollments.find(
      (e) => e.courseId === cId && e.studentId === sId
    );
    return found ? this.normalizeCourseEnrollmentDoc(found) : null;
  }

  async upsertCourseEnrollment(
    record: StoredCourseEnrollmentRecord
  ): Promise<StoredCourseEnrollmentRecord> {
    const normalized = this.normalizeCourseEnrollmentDoc(record);
    if (this.mode === 'mongodb' && this.courseEnrollmentModel) {
      const updated = await this.courseEnrollmentModel
        .findOneAndUpdate(
          { courseId: normalized.courseId, studentId: normalized.studentId },
          { $set: normalized },
          { upsert: true, new: true }
        )
        .lean()
        .exec();
      return this.normalizeCourseEnrollmentDoc(updated);
    }

    const idx = this.localCourseEnrollments.findIndex(
      (e) => e.courseId === normalized.courseId && e.studentId === normalized.studentId
    );
    if (idx >= 0) {
      this.localCourseEnrollments[idx] = normalized;
    } else {
      this.localCourseEnrollments = [normalized, ...this.localCourseEnrollments];
    }
    this.persistLocalCourseEnrollments();
    return this.normalizeCourseEnrollmentDoc(normalized);
  }

  async deleteCourseEnrollment(courseId: string, studentId: string): Promise<boolean> {
    const cId = String(courseId || '').trim();
    const sId = String(studentId || '').trim();
    if (!cId || !sId) return false;
    if (this.mode === 'mongodb' && this.courseEnrollmentModel) {
      const res = await this.courseEnrollmentModel
        .deleteOne({ courseId: cId, studentId: sId })
        .exec();
      return (res.deletedCount || 0) > 0;
    }
    const prev = this.localCourseEnrollments.length;
    this.localCourseEnrollments = this.localCourseEnrollments.filter(
      (e) => !(e.courseId === cId && e.studentId === sId)
    );
    if (this.localCourseEnrollments.length < prev) {
      this.persistLocalCourseEnrollments();
      return true;
    }
    return false;
  }

  async listAllCourseJoinRequests(): Promise<StoredCourseJoinRequestRecord[]> {
    if (this.mode === 'mongodb' && this.courseJoinRequestModel) {
      const docs = await this.courseJoinRequestModel
        .find({})
        .sort({ createdAt: -1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeCourseJoinRequestDoc(d));
    }
    return [...this.localCourseJoinRequests]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => this.normalizeCourseJoinRequestDoc(r));
  }

  async createCourseJoinRequest(
    record: StoredCourseJoinRequestRecord
  ): Promise<StoredCourseJoinRequestRecord> {
    const normalized = this.normalizeCourseJoinRequestDoc(record);
    if (this.mode === 'mongodb' && this.courseJoinRequestModel) {
      const created = await this.courseJoinRequestModel.create(normalized);
      return this.normalizeCourseJoinRequestDoc(created);
    }
    this.localCourseJoinRequests = [normalized, ...this.localCourseJoinRequests];
    this.persistLocalCourseJoinRequests();
    return this.normalizeCourseJoinRequestDoc(normalized);
  }

  async updateCourseJoinRequest(
    requestId: string,
    patch: Partial<StoredCourseJoinRequestRecord>
  ): Promise<StoredCourseJoinRequestRecord | null> {
    const cleanId = String(requestId || '').trim();
    if (!cleanId) return null;
    if (this.mode === 'mongodb' && this.courseJoinRequestModel) {
      const updated = await this.courseJoinRequestModel
        .findOneAndUpdate({ id: cleanId }, { $set: patch }, { new: true })
        .lean()
        .exec();
      return updated ? this.normalizeCourseJoinRequestDoc(updated) : null;
    }
    const idx = this.localCourseJoinRequests.findIndex((r) => r.id === cleanId);
    if (idx < 0) return null;
    const merged = this.normalizeCourseJoinRequestDoc({
      ...this.localCourseJoinRequests[idx],
      ...patch,
      id: cleanId,
    });
    this.localCourseJoinRequests[idx] = merged;
    this.persistLocalCourseJoinRequests();
    return this.normalizeCourseJoinRequestDoc(merged);
  }

  async listAllCourseSessions(): Promise<StoredCourseSessionRecord[]> {
    if (this.mode === 'mongodb' && this.courseSessionModel) {
      const docs = await this.courseSessionModel
        .find({})
        .sort({ scheduledDate: 1, startTime: 1 })
        .lean()
        .exec();
      return docs.map((d) => this.normalizeCourseSessionDoc(d));
    }
    return [...this.localCourseSessions]
      .sort((a, b) => `${a.scheduledDate} ${a.startTime}`.localeCompare(`${b.scheduledDate} ${b.startTime}`))
      .map((s) => this.normalizeCourseSessionDoc(s));
  }

  async createCourseSession(
    record: StoredCourseSessionRecord
  ): Promise<StoredCourseSessionRecord> {
    const normalized = this.normalizeCourseSessionDoc(record);
    if (this.mode === 'mongodb' && this.courseSessionModel) {
      const created = await this.courseSessionModel.create(normalized);
      return this.normalizeCourseSessionDoc(created);
    }
    this.localCourseSessions = [...this.localCourseSessions, normalized];
    this.persistLocalCourseSessions();
    return this.normalizeCourseSessionDoc(normalized);
  }

  async updateCourseSession(
    sessionId: string,
    patch: Partial<StoredCourseSessionRecord>
  ): Promise<StoredCourseSessionRecord | null> {
    const cleanId = String(sessionId || '').trim();
    if (!cleanId) return null;
    const safePatch: Partial<StoredCourseSessionRecord> = {
      ...patch,
      updatedAt: patch.updatedAt || new Date().toISOString(),
    };
    delete (safePatch as any).id;

    if (this.mode === 'mongodb' && this.courseSessionModel) {
      const updated = await this.courseSessionModel
        .findOneAndUpdate({ id: cleanId }, { $set: safePatch }, { new: true })
        .lean()
        .exec();
      return updated ? this.normalizeCourseSessionDoc(updated) : null;
    }

    const idx = this.localCourseSessions.findIndex((s) => s.id === cleanId);
    if (idx < 0) return null;
    const merged = this.normalizeCourseSessionDoc({
      ...this.localCourseSessions[idx],
      ...safePatch,
      id: cleanId,
    });
    this.localCourseSessions[idx] = merged;
    this.persistLocalCourseSessions();
    return this.normalizeCourseSessionDoc(merged);
  }

  async deleteCourseSession(sessionId: string): Promise<boolean> {
    const cleanId = String(sessionId || '').trim();
    if (!cleanId) return false;
    if (this.mode === 'mongodb' && this.courseSessionModel) {
      const res = await this.courseSessionModel.deleteOne({ id: cleanId }).exec();
      return (res.deletedCount || 0) > 0;
    }
    const prev = this.localCourseSessions.length;
    this.localCourseSessions = this.localCourseSessions.filter((s) => s.id !== cleanId);
    if (this.localCourseSessions.length < prev) {
      this.persistLocalCourseSessions();
      return true;
    }
    return false;
  }

  // ==================== CHAT ATTACHMENTS ====================

  async createChatAttachment(
    record: StoredChatAttachmentRecord
  ): Promise<StoredChatAttachmentRecord> {
    const normalized = this.normalizeChatAttachmentDoc(record);
    if (this.mode === 'mongodb' && this.chatAttachmentModel) {
      const created = await this.chatAttachmentModel.create(normalized);
      return this.normalizeChatAttachmentDoc(created);
    }
    this.localChatAttachments = [...this.localChatAttachments, normalized].slice(-3000);
    this.persistLocalChatAttachments();
    return { ...normalized };
  }

  async findChatAttachmentById(attachmentId: string): Promise<StoredChatAttachmentRecord | null> {
    const cleanId = String(attachmentId || '').trim();
    if (!cleanId) return null;
    if (this.mode === 'mongodb' && this.chatAttachmentModel) {
      const doc = await this.chatAttachmentModel.findOne({ id: cleanId }).lean().exec();
      return doc ? this.normalizeChatAttachmentDoc(doc) : null;
    }
    const found = this.localChatAttachments.find((a) => a.id === cleanId);
    return found ? { ...found } : null;
  }

  async findChatAttachmentsByIds(ids: string[]): Promise<StoredChatAttachmentRecord[]> {
    const cleanIds = Array.from(
      new Set(ids.map((id) => String(id || '').trim()).filter(Boolean))
    );
    if (cleanIds.length === 0) return [];
    if (this.mode === 'mongodb' && this.chatAttachmentModel) {
      const docs = await this.chatAttachmentModel
        .find({ id: { $in: cleanIds } })
        .lean()
        .exec();
      const byId = new Map<string, StoredChatAttachmentRecord>();
      for (const d of docs) {
        const norm = this.normalizeChatAttachmentDoc(d);
        byId.set(norm.id, norm);
      }
      return cleanIds
        .map((id) => byId.get(id))
        .filter((a): a is StoredChatAttachmentRecord => Boolean(a));
    }
    const byId = new Map<string, StoredChatAttachmentRecord>();
    for (const a of this.localChatAttachments) {
      byId.set(a.id, a);
    }
    return cleanIds
      .map((id) => byId.get(id))
      .filter((a): a is StoredChatAttachmentRecord => Boolean(a))
      .map((a) => ({ ...a }));
  }
}


