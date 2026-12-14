/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose, { Model, Schema } from 'mongoose';
import type { BackendUserRole } from './user.schema.ts';
import type { ChatAttachmentSummary } from '../chat-media/chat-attachment.util.ts';
import { ChatAttachmentSummarySubSchema } from './chat-attachment.schema.ts';

export type ChatChannel = 'teacher_parent' | 'teacher_student';

export interface StoredHomeworkSubmissionRecord {
  id: string;
  assignmentId: string;
  studentId: string;
  teacherId: string;
  submittedById: string;
  submittedByName: string;
  audioDataUrl: string;
  durationSec: number;
  studentNote?: string;
  status: 'submitted' | 'reviewed';
  teacherScore?: number; // 1..5 stars
  teacherComment?: string;
  teacherAudioUrl?: string;
  reviewedByName?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface StoredChatMessageRecord {
  id: string;
  studentId: string;
  channel: ChatChannel;
  senderId: string;
  senderRole: BackendUserRole;
  senderName: string;
  text: string;
  stickerId?: string;
  stickerEmoji?: string;
  audioDataUrl?: string;
  durationSec?: number;
  attachments?: ChatAttachmentSummary[];
  createdAt: string;
}

export interface StoredChatReadStateRecord {
  key: string; // `${userId}::${studentId}::${channel}`
  userId: string;
  studentId: string;
  channel: ChatChannel;
  lastReadAt: string;
}

export const HomeworkSubmissionMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    assignmentId: { type: String, required: true, index: true },
    studentId: { type: String, required: true, index: true },
    teacherId: { type: String, default: '' },
    submittedById: { type: String, required: true },
    submittedByName: { type: String, required: true },
    audioDataUrl: { type: String, required: true },
    durationSec: { type: Number, default: 0 },
    studentNote: { type: String, default: '' },
    status: { type: String, enum: ['submitted', 'reviewed'], default: 'submitted' },
    teacherScore: { type: Number },
    teacherComment: { type: String, default: '' },
    teacherAudioUrl: { type: String, default: '' },
    reviewedByName: { type: String, default: '' },
    createdAt: { type: String, required: true, index: true },
    reviewedAt: { type: String, default: '' },
  },
  {
    collection: 'homework_submissions',
    versionKey: false,
  }
);

HomeworkSubmissionMongooseSchema.index({ studentId: 1, assignmentId: 1 });

export const ChatMessageMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    studentId: { type: String, required: true, index: true },
    channel: {
      type: String,
      enum: ['teacher_parent', 'teacher_student'],
      default: 'teacher_parent',
      index: true,
    },
    senderId: { type: String, required: true },
    senderRole: {
      type: String,
      enum: ['superadmin', 'teacher', 'parent', 'student'],
      required: true,
    },
    senderName: { type: String, required: true },
    text: { type: String, default: '' },
    stickerId: { type: String, default: '' },
    stickerEmoji: { type: String, default: '' },
    audioDataUrl: { type: String, default: '' },
    durationSec: { type: Number, default: 0 },
    attachments: { type: [ChatAttachmentSummarySubSchema], default: [] },
    createdAt: { type: String, required: true, index: true },
  },
  {
    collection: 'chat_messages',
    versionKey: false,
  }
);

ChatMessageMongooseSchema.index({ studentId: 1, channel: 1, createdAt: 1 });

export const ChatReadStateMongooseSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    studentId: { type: String, required: true, index: true },
    channel: {
      type: String,
      enum: ['teacher_parent', 'teacher_student'],
      required: true,
    },
    lastReadAt: { type: String, required: true },
  },
  {
    collection: 'chat_read_states',
    versionKey: false,
  }
);

export function getHomeworkSubmissionMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqHomeworkSubmission ||
    mongoose.model('NotiqHomeworkSubmission', HomeworkSubmissionMongooseSchema)
  );
}

export function getChatMessageMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqChatMessage ||
    mongoose.model('NotiqChatMessage', ChatMessageMongooseSchema)
  );
}

export function getChatReadStateMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqChatReadState ||
    mongoose.model('NotiqChatReadState', ChatReadStateMongooseSchema)
  );
}
