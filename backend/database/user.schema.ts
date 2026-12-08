/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose, { Schema, Model } from 'mongoose';

export type BackendUserRole = 'superadmin' | 'teacher' | 'parent' | 'student';
export type BackendUserStatus = 'active' | 'inactive';
export type BackendUserLanguage = 'uz' | 'ru' | 'en' | 'kaa';

export const SUPPORTED_USER_LANGUAGES: readonly BackendUserLanguage[] = [
  'uz',
  'ru',
  'en',
  'kaa',
] as const;

export function parseBackendLanguage(input: unknown): BackendUserLanguage | undefined {
  if (typeof input !== 'string') return undefined;
  const norm = input.trim().toLowerCase();
  if (norm === 'uz' || norm === 'ru' || norm === 'en' || norm === 'kaa') {
    return norm;
  }
  return undefined;
}

export function normalizeBackendLanguage(
  input: unknown,
  fallback: BackendUserLanguage = 'uz'
): BackendUserLanguage {
  return parseBackendLanguage(input) ?? fallback;
}

export interface StoredUserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: BackendUserRole;
  avatar: string;
  status: BackendUserStatus;
  preferredLang?: BackendUserLanguage;
  phone?: string;
  organization?: string;
  createdAt: string;
  createdBy?: string;
  studentId?: string;
  assignedTeacherId?: string;
  parentIds: string[];
  childrenIds: string[];
  assignedStudentIds: string[];
}

export interface PublicUserRecord {
  id: string;
  email: string;
  name: string;
  role: BackendUserRole;
  avatar: string;
  status: BackendUserStatus;
  preferredLang?: BackendUserLanguage;
  phone?: string;
  organization?: string;
  createdAt: string;
  createdBy?: string;
  studentId?: string;
  assignedTeacherId?: string;
  parentIds?: string[];
  childrenIds?: string[];
  assignedStudentIds?: string[];
}

export const UserMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ['superadmin', 'teacher', 'parent', 'student'],
      index: true,
    },
    avatar: { type: String, default: '👦' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    preferredLang: {
      type: String,
      enum: ['uz', 'ru', 'en', 'kaa'],
      default: undefined,
      index: true,
    },
    phone: { type: String, default: '' },
    organization: { type: String, default: '' },
    createdAt: { type: String, required: true },
    createdBy: { type: String, default: '' },
    studentId: { type: String, default: '' },
    assignedTeacherId: { type: String, default: '' },
    parentIds: { type: [String], default: [] },
    childrenIds: { type: [String], default: [] },
    assignedStudentIds: { type: [String], default: [] },
  },
  {
    collection: 'users',
    versionKey: false,
  }
);

export function getUserMongooseModel(): Model<any> {
  return mongoose.models.NotiqUser || mongoose.model('NotiqUser', UserMongooseSchema);
}

export function getDefaultAvatarForRole(role: BackendUserRole): string {
  switch (role) {
    case 'superadmin':
      return '👑';
    case 'teacher':
      return '👩‍🏫';
    case 'parent':
      return '👨‍👩‍👧';
    case 'student':
    default:
      return '👦';
  }
}

export function sanitizeUser(record: StoredUserRecord): PublicUserRecord {
  const preferredLang = parseBackendLanguage(record.preferredLang);
  return {
    id: record.id,
    email: record.email,
    name: record.name,
    role: record.role,
    avatar: record.avatar || getDefaultAvatarForRole(record.role),
    status: record.status || 'active',
    preferredLang,
    phone: record.phone || undefined,
    organization: record.organization || undefined,
    createdAt: record.createdAt,
    createdBy: record.createdBy || undefined,
    studentId: record.studentId || undefined,
    assignedTeacherId: record.assignedTeacherId || undefined,
    parentIds: Array.isArray(record.parentIds) ? [...record.parentIds] : [],
    childrenIds: Array.isArray(record.childrenIds) ? [...record.childrenIds] : [],
    assignedStudentIds: Array.isArray(record.assignedStudentIds)
      ? [...record.assignedStudentIds]
      : [],
  };
}
