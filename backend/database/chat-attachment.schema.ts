/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose, { Model, Schema } from 'mongoose';
import type { ChatChannel } from './collaboration.schema.ts';
import type { ChatAttachmentKind } from '../chat-media/chat-attachment.util.ts';

export type ChatAttachmentScope = 'direct' | 'group';

export interface StoredChatAttachmentRecord {
  id: string;
  scope: ChatAttachmentScope;
  studentId?: string;
  channel?: ChatChannel;
  groupId?: string;
  uploaderId: string;
  kind: ChatAttachmentKind;
  fileName: string;
  storedFileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
  createdAt: string;
}

export const ChatAttachmentSummarySubSchema = new Schema(
  {
    id: { type: String, required: true },
    kind: { type: String, enum: ['image', 'video', 'file'], required: true },
    url: { type: String, required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    durationSec: { type: Number },
  },
  { _id: false }
);

export const ChatAttachmentMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    scope: { type: String, enum: ['direct', 'group'], required: true, index: true },
    studentId: { type: String, default: '', index: true },
    channel: { type: String, default: '' },
    groupId: { type: String, default: '', index: true },
    uploaderId: { type: String, required: true, index: true },
    kind: { type: String, enum: ['image', 'video', 'file'], required: true },
    fileName: { type: String, required: true },
    storedFileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    durationSec: { type: Number },
    createdAt: { type: String, required: true, index: true },
  },
  {
    collection: 'chat_attachments',
    versionKey: false,
  }
);

export function getChatAttachmentMongooseModel(): Model<any> {
  return (
    mongoose.models.NotiqChatAttachment ||
    mongoose.model('NotiqChatAttachment', ChatAttachmentMongooseSchema)
  );
}
