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
  UnauthorizedException,
} from '@nestjs/common';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DatabaseService } from '../database/database.service.ts';
import { PublicUserRecord, StoredUserRecord, sanitizeUser } from '../database/user.schema.ts';
import type { ChatChannel } from '../database/collaboration.schema.ts';
import type { StoredChatGroupRecord } from '../database/group-chat.schema.ts';
import type {
  ChatAttachmentScope,
  StoredChatAttachmentRecord,
} from '../database/chat-attachment.schema.ts';
import {
  ChatAttachmentSummary,
  MAX_ATTACHMENTS_PER_MESSAGE,
  resolveConfinedUploadPath,
  validateChatUpload,
} from './chat-attachment.util.ts';
import { signMediaAccessToken, verifyAccessToken, verifyMediaAccessToken } from '../auth/jwt.util.ts';
import { extractSessionCookie } from '../auth/session-cookie.util.ts';

export interface UploadedFileLike {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface ChatAttachmentTarget {
  scope: ChatAttachmentScope;
  studentId?: string;
  channel?: ChatChannel;
  groupId?: string;
}

@Injectable()
export class ChatMediaService {
  private readonly uploadsDir: string;

  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {
    this.uploadsDir = path.resolve(process.cwd(), '.data', 'chat-uploads');
  }

  private ensureUploadsDir(): void {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  private parseChannel(raw?: unknown): ChatChannel {
    return raw === 'teacher_student' ? 'teacher_student' : 'teacher_parent';
  }

  private parsePositiveNumber(raw?: unknown): number | undefined {
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return undefined;
    return Math.round(n * 100) / 100;
  }

  private isGroupAdmin(user: PublicUserRecord, group: StoredChatGroupRecord): boolean {
    if (user.role === 'superadmin') return true;
    return group.createdById === user.id || group.adminIds.includes(user.id);
  }

  private isGroupMember(user: PublicUserRecord, group: StoredChatGroupRecord): boolean {
    if (user.role === 'superadmin') return true;
    return (
      group.memberIds.includes(user.id) ||
      group.adminIds.includes(user.id) ||
      group.createdById === user.id
    );
  }

  private async assertDirectAccess(
    requester: PublicUserRecord,
    studentId: string,
    channel: ChatChannel,
    requireWrite: boolean
  ): Promise<void> {
    const cleanStudentId = String(studentId || '').trim();
    if (!cleanStudentId) {
      throw new BadRequestException('studentId ko‘rsatilishi shart');
    }

    const student = await this.db.findById(cleanStudentId);
    if (!student || student.role !== 'student') {
      throw new NotFoundException('O‘quvchi topilmadi');
    }

    let hasStudentAccess = false;
    if (requester.role === 'superadmin') {
      hasStudentAccess = true;
    } else if (requester.role === 'student') {
      hasStudentAccess = requester.id === student.id;
    } else if (requester.role === 'parent') {
      const parentRecord = await this.db.findById(requester.id);
      const children = parentRecord?.childrenIds || [];
      hasStudentAccess =
        children.includes(student.id) || (student.parentIds || []).includes(requester.id);
    } else if (requester.role === 'teacher') {
      const teacherRecord = await this.db.findById(requester.id);
      const assigned = teacherRecord?.assignedStudentIds || [];
      hasStudentAccess =
        student.assignedTeacherId === requester.id ||
        student.createdBy === requester.id ||
        assigned.includes(student.id);
    }

    if (!hasStudentAccess) {
      throw new ForbiddenException('Ushbu chatga kirish huquqingiz yo‘q');
    }

    if (channel === 'teacher_parent') {
      if (requester.role === 'student') {
        throw new ForbiddenException(
          'O‘quvchi ota-ona va logoped o‘rtasidagi chatga kira olmaydi'
        );
      }
      return;
    }

    // teacher_student channel: parent has read-only oversight, cannot upload/write
    if (requireWrite && requester.role === 'parent') {
      throw new ForbiddenException(
        'Ota-ona logoped va o‘quvchi chatiga fayl yubora olmaydi'
      );
    }
  }

  private async assertGroupAccess(
    requester: PublicUserRecord,
    groupId: string,
    requireWrite: boolean
  ): Promise<void> {
    const cleanGroupId = String(groupId || '').trim();
    if (!cleanGroupId) {
      throw new BadRequestException('groupId ko‘rsatilishi shart');
    }
    const group = await this.db.findChatGroupById(cleanGroupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupMember(requester, group)) {
      throw new ForbiddenException('Siz ushbu guruh a‘zosi emassiz');
    }
    if (requireWrite) {
      if (group.isArchived) {
        throw new ForbiddenException('Arxivlangan guruhga fayl yuborib bo‘lmaydi');
      }
      if (group.onlyAdminsCanPost && !this.isGroupAdmin(requester, group)) {
        throw new ForbiddenException(
          'Bu guruhda faqat adminlar xabar va fayl yuborishi mumkin'
        );
      }
    }
  }

  toSummary(record: StoredChatAttachmentRecord, viewerUserId?: string): ChatAttachmentSummary {
    const baseUrl = `/api/chat-media/${encodeURIComponent(record.id)}`;
    const url = viewerUserId
      ? `${baseUrl}?mt=${encodeURIComponent(
          signMediaAccessToken({ attachmentId: record.id, userId: viewerUserId })
        )}`
      : baseUrl;

    return {
      id: record.id,
      kind: record.kind,
      url,
      fileName: record.fileName,
      mimeType: record.mimeType,
      sizeBytes: record.sizeBytes,
      ...(record.width ? { width: record.width } : {}),
      ...(record.height ? { height: record.height } : {}),
      ...(record.durationSec ? { durationSec: record.durationSec } : {}),
    };
  }

  decorateSummariesForViewer(
    attachments: ChatAttachmentSummary[] | undefined,
    viewerUserId: string
  ): ChatAttachmentSummary[] | undefined {
    if (!Array.isArray(attachments) || attachments.length === 0) return undefined;
    return attachments.map((att) => {
      const token = signMediaAccessToken({ attachmentId: att.id, userId: viewerUserId });
      return {
        ...att,
        url: `/api/chat-media/${encodeURIComponent(att.id)}?mt=${encodeURIComponent(token)}`,
      };
    });
  }

  async uploadAttachment(
    requester: PublicUserRecord,
    file: UploadedFileLike | undefined,
    body: {
      scope?: unknown;
      studentId?: unknown;
      channel?: unknown;
      groupId?: unknown;
      width?: unknown;
      height?: unknown;
      durationSec?: unknown;
    }
  ): Promise<{ attachment: ChatAttachmentSummary }> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new BadRequestException('Yuklash uchun fayl tanlanmagan');
    }

    const scope: ChatAttachmentScope = body.scope === 'group' ? 'group' : 'direct';
    const studentId = scope === 'direct' ? String(body.studentId || '').trim() : undefined;
    const channel = scope === 'direct' ? this.parseChannel(body.channel) : undefined;
    const groupId = scope === 'group' ? String(body.groupId || '').trim() : undefined;

    if (scope === 'direct') {
      await this.assertDirectAccess(requester, studentId || '', channel || 'teacher_parent', true);
    } else {
      await this.assertGroupAccess(requester, groupId || '', true);
    }

    const validated = validateChatUpload({
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size || file.buffer.length,
      buffer: file.buffer,
    });
    if ('error' in validated) {
      throw new BadRequestException(validated.error);
    }

    const id = `att-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    const storedFileName = `${id}${validated.extension}`;
    this.ensureUploadsDir();

    const targetPath = resolveConfinedUploadPath(this.uploadsDir, storedFileName);
    if (!targetPath) {
      throw new BadRequestException('Fayl nomini saqlab bo‘lmadi');
    }

    await fs.promises.writeFile(targetPath, file.buffer);

    const record: StoredChatAttachmentRecord = {
      id,
      scope,
      ...(scope === 'direct' ? { studentId, channel } : { groupId }),
      uploaderId: requester.id,
      kind: validated.kind,
      fileName: validated.fileName,
      storedFileName,
      mimeType: validated.mimeType,
      sizeBytes: validated.sizeBytes,
      width: this.parsePositiveNumber(body.width),
      height: this.parsePositiveNumber(body.height),
      durationSec: this.parsePositiveNumber(body.durationSec),
      createdAt: new Date().toISOString(),
    };

    await this.db.createChatAttachment(record);

    return {
      attachment: this.toSummary(record, requester.id),
    };
  }

  /**
   * Validates and resolves attachmentIds supplied when sending a direct or group message.
   * Ensures every attachment belongs to the sender and matches the destination chat room/group.
   */
  async resolveAttachmentsForMessage(
    requester: PublicUserRecord,
    target: ChatAttachmentTarget,
    rawAttachmentIds: unknown
  ): Promise<ChatAttachmentSummary[]> {
    if (rawAttachmentIds === undefined || rawAttachmentIds === null) {
      return [];
    }
    if (!Array.isArray(rawAttachmentIds)) {
      throw new BadRequestException('attachmentIds ro‘yxat ko‘rinishida bo‘lishi kerak');
    }

    const cleanIds = Array.from(
      new Set(rawAttachmentIds.map((id) => String(id || '').trim()).filter(Boolean))
    );
    if (cleanIds.length === 0) {
      return [];
    }
    if (cleanIds.length > MAX_ATTACHMENTS_PER_MESSAGE) {
      throw new BadRequestException(
        `Bitta xabarda ko‘pi bilan ${MAX_ATTACHMENTS_PER_MESSAGE} ta fayl yuborish mumkin`
      );
    }

    const records = await this.db.findChatAttachmentsByIds(cleanIds);
    if (records.length !== cleanIds.length) {
      throw new BadRequestException('Yuklangan fayllardan biri topilmadi');
    }

    for (const rec of records) {
      if (rec.uploaderId !== requester.id && requester.role !== 'superadmin') {
        throw new ForbiddenException('Boshqa foydalanuvchi yuklagan faylni yuborib bo‘lmaydi');
      }
      if (rec.scope !== target.scope) {
        throw new ForbiddenException('Fayl boshqa chat turi uchun yuklangan');
      }
      if (target.scope === 'direct') {
        if (rec.studentId !== target.studentId || rec.channel !== target.channel) {
          throw new ForbiddenException('Fayl ushbu chat xonasi uchun yuklanmagan');
        }
      } else {
        if (rec.groupId !== target.groupId) {
          throw new ForbiddenException('Fayl ushbu guruh uchun yuklanmagan');
        }
      }
    }

    // Store clean base URLs in the message document (no expiring tokens persisted)
    return records.map((rec) => this.toSummary(rec));
  }

  async signAccessUrlForRequester(
    requester: PublicUserRecord,
    attachmentId: string
  ): Promise<{ url: string; attachment: ChatAttachmentSummary }> {
    const cleanId = String(attachmentId || '').trim();
    const record = await this.db.findChatAttachmentById(cleanId);
    if (!record) {
      throw new NotFoundException('Fayl topilmadi');
    }
    await this.assertReadAccessForRecord(requester, record);
    const summary = this.toSummary(record, requester.id);
    return { url: summary.url, attachment: summary };
  }

  private async assertReadAccessForRecord(
    requester: PublicUserRecord,
    record: StoredChatAttachmentRecord
  ): Promise<void> {
    if (record.scope === 'direct') {
      await this.assertDirectAccess(
        requester,
        record.studentId || '',
        record.channel || 'teacher_parent',
        false
      );
    } else {
      await this.assertGroupAccess(requester, record.groupId || '', false);
    }
  }

  async resolveAuthorizedFileForDownload(
    attachmentId: string,
    headers: Record<string, string | string[] | undefined>,
    mediaToken?: string
  ): Promise<{
    record: StoredChatAttachmentRecord;
    filePath: string;
    fileSize: number;
  }> {
    const cleanId = String(attachmentId || '').trim();
    if (!cleanId) {
      throw new BadRequestException('Fayl identifikatori noto‘g‘ri');
    }

    let userId = '';
    const rawAuth = headers?.authorization;
    const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;

    if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const payload = verifyAccessToken(authHeader.slice(7).trim());
      if (payload) {
        userId = payload.sub;
      }
    }

    if (!userId) {
      const cookieToken = extractSessionCookie(headers);
      if (cookieToken) {
        const payload = verifyAccessToken(cookieToken);
        if (payload) {
          userId = payload.sub;
        }
      }
    }

    if (!userId && mediaToken && typeof mediaToken === 'string') {
      const mediaPayload = verifyMediaAccessToken(mediaToken.trim(), cleanId);
      if (mediaPayload) {
        userId = mediaPayload.uid;
      }
    }

    if (!userId) {
      throw new UnauthorizedException('Faylni ko‘rish uchun tizimga kiring');
    }

    const userRecord: StoredUserRecord | null = await this.db.findById(userId);
    if (!userRecord || userRecord.status !== 'active') {
      throw new UnauthorizedException('Foydalanuvchi faol emas');
    }

    const requester = sanitizeUser(userRecord);
    const record = await this.db.findChatAttachmentById(cleanId);
    if (!record) {
      throw new NotFoundException('Fayl topilmadi');
    }

    await this.assertReadAccessForRecord(requester, record);

    const filePath = resolveConfinedUploadPath(this.uploadsDir, record.storedFileName);
    if (!filePath || !fs.existsSync(filePath)) {
      throw new NotFoundException('Fayl serverda topilmadi');
    }

    const stat = await fs.promises.stat(filePath);
    if (!stat.isFile()) {
      throw new NotFoundException('Fayl topilmadi');
    }

    return {
      record,
      filePath,
      fileSize: stat.size,
    };
  }
}
