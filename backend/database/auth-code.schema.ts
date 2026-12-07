/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose, { Model, Schema } from 'mongoose';

export type AuthCodePurpose = 'email_login' | 'password_reset';

export interface StoredAuthCodeRecord {
  id: string;
  userId: string;
  email: string;
  purpose: AuthCodePurpose;
  codeHash: string;
  expiresAt: string;
  attempts: number;
  consumedAt?: string;
  createdAt: string;
}

export const AuthCodeMongooseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    purpose: {
      type: String,
      required: true,
      enum: ['email_login', 'password_reset'],
      index: true,
    },
    codeHash: { type: String, required: true },
    expiresAt: { type: String, required: true, index: true },
    attempts: { type: Number, default: 0 },
    consumedAt: { type: String, default: '' },
    createdAt: { type: String, required: true },
  },
  {
    collection: 'auth_codes',
    versionKey: false,
  }
);

AuthCodeMongooseSchema.index({ email: 1, purpose: 1, createdAt: -1 });

export function getAuthCodeMongooseModel(): Model<any> {
  return mongoose.models.NotiqAuthCode || mongoose.model('NotiqAuthCode', AuthCodeMongooseSchema);
}
