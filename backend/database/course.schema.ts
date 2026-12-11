/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose, { Model, Schema } from 'mongoose';
import type { BackendUserLanguage, BackendUserRole } from './user.schema.ts';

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

export interface StoredCourseRecord {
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
  inviteCode: string;
  linkedGroupId?: string;
  modules: CourseModuleRecord[];
  announcements: CourseAnnouncementRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface StoredCourseEnrollmentRecord {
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

export interface StoredCourseJoinRequestRecord {
  id: string;
  courseId: string;
  requesterId: string;
  requesterRole: BackendUserRole;
  requesterName: string;
  studentId: string;
  studentName: string;
  note: string;
  status: CourseJoinRequestStatus;
  reviewedById?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface StoredCourseSessionRecord {
  id: string;
  courseId: string;
  teacherId: string;
  title: string;
  scheduledDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMin: number;
  mode: CourseSessionMode;
  meetingUrl?: string;
  notes?: string;
  attendance: Record<string, CourseAttendanceStatus>;
  createdAt: string;
  updatedAt: string;
}

const CourseLessonSubSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    contentText: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    audioDataUrl: { type: String, default: '' },
    audioDurationSec: { type: Number, default: 0 },
    linkedExerciseView: { type: String, default: '' },
    targetSound: { type: String, default: '' },
    targetAccuracyPct: { type: Number },
    targetReps: { type: Number },
    homeworkPrompt: { type: String, default: '' },
    durationMin: { type: Number, default: 15 },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const CourseModuleSubSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    lessons: { type: [CourseLessonSubSchema], default: [] },
  },
  { _id: false }
);

const CourseAnnouncementSubSchema = new Schema(
  {
    id: { type: String, required: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    text: { type: String, required: true },
    pinned: { type: Boolean, default: false },
    broadcastToGroup: { type: Boolean, default: false },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

export const CourseMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    teacherId: { type: String, required: true, index: true },
    teacherName: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    visibility: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    lang: { type: String, enum: ['uz', 'ru', 'en', 'kaa'], default: 'uz', index: true },
    targetSound: { type: String, default: 'ALL' },
    level: { type: String, enum: ['boshlangich', 'orta', 'yuqori'], default: 'boshlangich' },
    coverAccent: {
      type: String,
      enum: ['emerald', 'indigo', 'amber', 'sky', 'rose'],
      default: 'emerald',
    },
    inviteCode: { type: String, required: true, unique: true, index: true },
    linkedGroupId: { type: String, default: '' },
    modules: { type: [CourseModuleSubSchema], default: [] },
    announcements: { type: [CourseAnnouncementSubSchema], default: [] },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  {
    collection: 'courses',
    versionKey: false,
  }
);

export const CourseEnrollmentMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    courseId: { type: String, required: true, index: true },
    studentId: { type: String, required: true, index: true },
    enrolledById: { type: String, required: true },
    joinMethod: {
      type: String,
      enum: ['open', 'teacher_added', 'invite_code', 'request_approved'],
      default: 'open',
    },
    completedLessonIds: { type: [String], default: [] },
    progressPercent: { type: Number, default: 0 },
    averageScore: { type: Number },
    certificateCode: { type: String, default: '' },
    certificateIssuedAt: { type: String, default: '' },
    enrolledAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  {
    collection: 'course_enrollments',
    versionKey: false,
  }
);

CourseEnrollmentMongooseSchema.index({ courseId: 1, studentId: 1 }, { unique: true });

export const CourseJoinRequestMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    courseId: { type: String, required: true, index: true },
    requesterId: { type: String, required: true, index: true },
    requesterRole: {
      type: String,
      enum: ['superadmin', 'teacher', 'parent', 'student'],
      required: true,
    },
    requesterName: { type: String, required: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    note: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewedById: { type: String, default: '' },
    reviewedAt: { type: String, default: '' },
    createdAt: { type: String, required: true },
  },
  {
    collection: 'course_join_requests',
    versionKey: false,
  }
);

export const CourseSessionMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    courseId: { type: String, required: true, index: true },
    teacherId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    scheduledDate: { type: String, required: true, index: true },
    startTime: { type: String, required: true },
    durationMin: { type: Number, default: 30 },
    mode: { type: String, enum: ['online', 'offline'], default: 'online' },
    meetingUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
    attendance: { type: Schema.Types.Mixed, default: {} },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  {
    collection: 'course_sessions',
    versionKey: false,
  }
);

export function getCourseMongooseModel(): Model<any> {
  return mongoose.models.NotiqCourse || mongoose.model('NotiqCourse', CourseMongooseSchema);
}

export function getCourseEnrollmentMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqCourseEnrollment ||
    mongoose.model('NotiqCourseEnrollment', CourseEnrollmentMongooseSchema)
  );
}

export function getCourseJoinRequestMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqCourseJoinRequest ||
    mongoose.model('NotiqCourseJoinRequest', CourseJoinRequestMongooseSchema)
  );
}

export function getCourseSessionMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqCourseSession ||
    mongoose.model('NotiqCourseSession', CourseSessionMongooseSchema)
  );
}
