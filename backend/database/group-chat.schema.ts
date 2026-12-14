/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose, { Model, Schema } from 'mongoose';
import type { BackendUserRole } from './user.schema.ts';
import type { ChatAttachmentSummary } from '../chat-media/chat-attachment.util.ts';
import { ChatAttachmentSummarySubSchema } from './chat-attachment.schema.ts';

export type GroupAudienceType = 'students' | 'parents' | 'mixed';
export type GroupGradeLevel =
  | 'preschool'
  | '1-sinf'
  | '2-sinf'
  | '3-sinf'
  | '4-sinf'
  | 'mixed';
export type GroupMessageKind = 'user' | 'system';
export type GroupAvatarColor =
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'teal'
  | 'orange';

export interface StoredChatGroupRecord {
  id: string;
  name: string;
  description: string;
  avatarEmoji: string;
  avatarColor?: GroupAvatarColor;
  audienceType: GroupAudienceType;
  grade: GroupGradeLevel;
  isArchived: boolean;
  createdById: string;
  adminIds: string[];
  memberIds: string[];
  inviteCode: string;
  onlyAdminsCanPost: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoredGroupChatMessageRecord {
  id: string;
  groupId: string;
  kind: GroupMessageKind;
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

export interface StoredGroupChatReadStateRecord {
  key: string; // `${userId}::${groupId}`
  userId: string;
  groupId: string;
  lastReadAt: string;
}

export const ChatGroupMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    avatarEmoji: { type: String, default: '👥' },
    avatarColor: {
      type: String,
      enum: ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet', 'teal', 'orange'],
      default: 'indigo',
    },
    audienceType: {
      type: String,
      enum: ['students', 'parents', 'mixed'],
      default: 'mixed',
      index: true,
    },
    grade: {
      type: String,
      enum: ['preschool', '1-sinf', '2-sinf', '3-sinf', '4-sinf', 'mixed'],
      default: 'mixed',
      index: true,
    },
    isArchived: { type: Boolean, default: false, index: true },
    createdById: { type: String, required: true, index: true },
    adminIds: { type: [String], default: [] },
    memberIds: { type: [String], default: [], index: true },
    inviteCode: { type: String, required: true, unique: true, index: true },
    onlyAdminsCanPost: { type: Boolean, default: false },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  {
    collection: 'chat_groups',
    versionKey: false,
  }
);

export const GroupChatMessageMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    groupId: { type: String, required: true, index: true },
    kind: { type: String, enum: ['user', 'system'], default: 'user' },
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
    collection: 'group_chat_messages',
    versionKey: false,
  }
);

GroupChatMessageMongooseSchema.index({ groupId: 1, createdAt: 1 });

export const GroupChatReadStateMongooseSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    groupId: { type: String, required: true, index: true },
    lastReadAt: { type: String, required: true },
  },
  {
    collection: 'group_chat_read_states',
    versionKey: false,
  }
);

export function getChatGroupMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqChatGroup ||
    mongoose.model('NotiqChatGroup', ChatGroupMongooseSchema)
  );
}

export function getGroupChatMessageMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqGroupChatMessage ||
    mongoose.model('NotiqGroupChatMessage', GroupChatMessageMongooseSchema)
  );
}

export function getGroupChatReadStateMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqGroupChatReadState ||
    mongoose.model('NotiqGroupChatReadState', GroupChatReadStateMongooseSchema)
  );
}
