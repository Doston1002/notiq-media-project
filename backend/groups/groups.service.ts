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
} from '@nestjs/common';
import crypto from 'crypto';
import { DatabaseService } from '../database/database.service.ts';
import type {
  BackendUserRole,
  PublicUserRecord,
  StoredUserRecord,
} from '../database/user.schema.ts';
import type {
  GroupAudienceType,
  GroupAvatarColor,
  GroupGradeLevel,
  StoredChatGroupRecord,
  StoredGroupChatMessageRecord,
} from '../database/group-chat.schema.ts';
import { realtimeHub } from '../realtime/realtime-hub.ts';
import { ChatMediaService } from '../chat-media/chat-media.service.ts';
import { buildAttachmentPreviewText } from '../chat-media/chat-attachment.util.ts';

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ALLOWED_AVATARS = new Set([
  'initials',
  'icon:users',
  'icon:mic',
  'icon:book',
  'icon:sparkles',
  'icon:star',
  'icon:trophy',
  'icon:music',
  'icon:heart',
  'icon:puzzle',
  'icon:graduation',
  '👥',
  '🌟',
  '🗣️',
  '🎯',
  '🌈',
  '📚',
  '🦁',
  '🦉',
  '👨‍👩‍👧',
  '💬',
  '🚀',
  '🎨',
]);
const AVATAR_COLOR_LIST: GroupAvatarColor[] = [
  'indigo',
  'emerald',
  'amber',
  'rose',
  'sky',
  'violet',
  'teal',
  'orange',
];
const ALLOWED_AVATAR_COLORS = new Set<string>(AVATAR_COLOR_LIST);
const ALLOWED_GRADES = new Set<string>([
  'preschool',
  '1-sinf',
  '2-sinf',
  '3-sinf',
  '4-sinf',
  'mixed',
]);

function normalizeGroupGrade(raw: unknown): GroupGradeLevel {
  const clean = typeof raw === 'string' ? raw.trim() : '';
  return ALLOWED_GRADES.has(clean) ? (clean as GroupGradeLevel) : 'mixed';
}

function pickDeterministicAvatarColor(seed: string, audience: GroupAudienceType): GroupAvatarColor {
  const clean = seed.trim();
  if (!clean) {
    return audience === 'students' ? 'emerald' : audience === 'parents' ? 'indigo' : 'amber';
  }
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLOR_LIST[hash % AVATAR_COLOR_LIST.length];
}
const AUDIO_DATA_URL_PATTERN =
  /^data:audio\/(webm|ogg|mp4|mpeg|wav|m4a|x-m4a|aac|3gpp)(;codecs=[a-zA-Z0-9._-]+)?;base64,[A-Za-z0-9+/=]+$/;
const MAX_AUDIO_DATA_URL_LENGTH = 1_500_000;

const ALLOWED_STICKERS: Record<string, string> = {
  hello: '👋',
  done: '⭐',
  help: '🙋',
  thanks: '🙏',
  happy: '😄',
  love_practice: '🎯',
  bravo: '🏆',
  keep_going: '💪',
  great_voice: '👏',
  star_gift: '🌟',
};

export interface ChatGroupMemberView {
  userId: string;
  name: string;
  role: BackendUserRole;
  avatar: string;
  isAdmin: boolean;
  isCreator: boolean;
  online: boolean;
  organization?: string;
}

export interface ChatGroupCandidateView {
  id: string;
  name: string;
  role: BackendUserRole;
  avatar: string;
  organization?: string;
  linkedStudentName?: string;
  online: boolean;
}

export interface ChatGroupSummaryView {
  id: string;
  name: string;
  description: string;
  avatarEmoji: string;
  avatarColor: GroupAvatarColor;
  audienceType: GroupAudienceType;
  grade: GroupGradeLevel;
  isArchived: boolean;
  createdById: string;
  createdByName: string;
  adminIds: string[];
  memberIds: string[];
  members: ChatGroupMemberView[];
  memberCount: number;
  onlineCount: number;
  isAdmin: boolean;
  isCreator: boolean;
  canSend: boolean;
  onlyAdminsCanPost: boolean;
  inviteCode?: string;
  unreadCount: number;
  lastMessageText: string;
  lastMessageAt: string | null;
  lastMessageSenderName?: string;
  createdAt: string;
  updatedAt: string;
}

function validateAudioDataUrl(raw: unknown): string {
  if (raw === undefined || raw === null || raw === '') return '';
  if (typeof raw !== 'string') {
    throw new BadRequestException('Ovozli yozuv formati noto‘g‘ri');
  }
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > MAX_AUDIO_DATA_URL_LENGTH) {
    throw new BadRequestException('Ovozli yozuv hajmi juda katta (maksimal 60 soniya yozing)');
  }
  if (!AUDIO_DATA_URL_PATTERN.test(trimmed)) {
    throw new BadRequestException(
      'Faqat xavfsiz audio format (MP4/M4A/AAC/WebM/WAV/OGG) ruxsat etiladi'
    );
  }
  return trimmed;
}

function generateRandomInviteCode(length: number = 8): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
  }
  return out;
}

function normalizeAudienceType(raw: unknown): GroupAudienceType {
  if (raw === 'students' || raw === 'parents' || raw === 'mixed') {
    return raw;
  }
  return 'mixed';
}

function isRoleAllowedInAudience(role: BackendUserRole, audience: GroupAudienceType): boolean {
  if (role === 'teacher' || role === 'superadmin') return true;
  if (audience === 'students') return role === 'student';
  if (audience === 'parents') return role === 'parent';
  return role === 'student' || role === 'parent';
}

function formatMessagePreview(msg: StoredGroupChatMessageRecord | null): string {
  if (!msg) return '';
  if (msg.text) return msg.text;
  if (msg.attachments && msg.attachments.length > 0) {
    return buildAttachmentPreviewText(msg.attachments);
  }
  if (msg.stickerEmoji) return msg.stickerEmoji;
  if (msg.audioDataUrl) return `🎙️ ${msg.durationSec || 1}s`;
  return '';
}

@Injectable()
export class GroupsService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(ChatMediaService) private readonly chatMediaService: ChatMediaService
  ) {}

  private isGroupAdmin(actor: PublicUserRecord, group: StoredChatGroupRecord): boolean {
    return (
      actor.role === 'superadmin' ||
      group.createdById === actor.id ||
      group.adminIds.includes(actor.id)
    );
  }

  private isGroupMember(actor: PublicUserRecord, group: StoredChatGroupRecord): boolean {
    return (
      this.isGroupAdmin(actor, group) ||
      group.memberIds.includes(actor.id)
    );
  }

  private async generateUniqueInviteCode(): Promise<string> {
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = generateRandomInviteCode(8);
      const existing = await this.db.findChatGroupByInviteCode(code);
      if (!existing) return code;
    }
    return `${generateRandomInviteCode(6)}${Date.now().toString(36).slice(-2).toUpperCase()}`;
  }

  private resolveTeacherScopeUsers(
    actor: PublicUserRecord,
    allUsers: StoredUserRecord[]
  ): { students: StoredUserRecord[]; parents: StoredUserRecord[]; studentNameByParentId: Map<string, string> } {
    const activeUsers = allUsers.filter((u) => u.status === 'active');

    let teacherStudents: StoredUserRecord[];
    if (actor.role === 'superadmin') {
      teacherStudents = activeUsers.filter((u) => u.role === 'student');
    } else {
      const actorDoc = activeUsers.find((u) => u.id === actor.id);
      const assignedIds = new Set(actorDoc?.assignedStudentIds || []);
      teacherStudents = activeUsers.filter(
        (u) =>
          u.role === 'student' &&
          (u.assignedTeacherId === actor.id ||
            u.createdBy === actor.id ||
            assignedIds.has(u.id))
      );
    }

    const studentIdSet = new Set(teacherStudents.map((s) => s.id));
    const studentNameByParentId = new Map<string, string>();

    const parents: StoredUserRecord[] = [];
    for (const u of activeUsers) {
      if (u.role !== 'parent') continue;
      if (actor.role === 'superadmin') {
        parents.push(u);
        const linked = teacherStudents.find(
          (s) => (s.parentIds || []).includes(u.id) || (u.childrenIds || []).includes(s.id)
        );
        if (linked) studentNameByParentId.set(u.id, linked.name);
        continue;
      }

      const linkedStudent = teacherStudents.find(
        (s) =>
          (s.parentIds || []).includes(u.id) ||
          (u.childrenIds || []).includes(s.id)
      );
      if (linkedStudent || u.createdBy === actor.id) {
        parents.push(u);
        if (linkedStudent) {
          studentNameByParentId.set(u.id, linkedStudent.name);
        }
      }
    }

    // Also include parents referenced by studentIdSet in reverse
    for (const st of teacherStudents) {
      for (const pid of st.parentIds || []) {
        if (!studentNameByParentId.has(pid)) {
          studentNameByParentId.set(pid, st.name);
        }
      }
    }
    void studentIdSet;

    return { students: teacherStudents, parents, studentNameByParentId };
  }

  private buildGroupSummary(
    group: StoredChatGroupRecord,
    actor: PublicUserRecord,
    userById: Map<string, StoredUserRecord>,
    messages: StoredGroupChatMessageRecord[],
    lastReadAt: string
  ): ChatGroupSummaryView {
    const orderedMemberIds = Array.from(
      new Set([group.createdById, ...group.adminIds, ...group.memberIds].filter(Boolean))
    );

    const members: ChatGroupMemberView[] = [];
    for (const uid of orderedMemberIds) {
      const u = userById.get(uid);
      if (!u || u.status !== 'active') continue;
      members.push({
        userId: u.id,
        name: u.name,
        role: u.role,
        avatar: u.avatar || (u.role === 'teacher' ? '👩‍🏫' : u.role === 'parent' ? '👨‍👩‍👧' : '🧒'),
        isAdmin: group.adminIds.includes(u.id) || group.createdById === u.id || u.role === 'superadmin',
        isCreator: group.createdById === u.id,
        online: realtimeHub.isUserOnline(u.id),
        organization: u.organization || undefined,
      });
    }

    members.sort((a, b) => {
      if (a.isCreator !== b.isCreator) return a.isCreator ? -1 : 1;
      if (a.isAdmin !== b.isAdmin) return a.isAdmin ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    const isAdmin = this.isGroupAdmin(actor, group);
    const isCreator = group.createdById === actor.id;
    const isArchived = Boolean(group.isArchived);
    const canSend = !isArchived && (isAdmin || !group.onlyAdminsCanPost);
    const creator = userById.get(group.createdById);

    const unreadCount = messages.filter(
      (m) =>
        m.kind !== 'system' &&
        m.senderId !== actor.id &&
        (!lastReadAt || m.createdAt > lastReadAt)
    ).length;
    const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;

    return {
      id: group.id,
      name: group.name,
      description: group.description,
      avatarEmoji: group.avatarEmoji || 'initials',
      avatarColor:
        group.avatarColor || pickDeterministicAvatarColor(group.name || group.id, group.audienceType),
      audienceType: group.audienceType,
      grade: normalizeGroupGrade(group.grade),
      isArchived,
      createdById: group.createdById,
      createdByName: creator?.name || 'Logoped',
      adminIds: [...group.adminIds],
      memberIds: members.map((m) => m.userId),
      members,
      memberCount: members.length,
      onlineCount: members.filter((m) => m.online).length,
      isAdmin,
      isCreator,
      canSend,
      onlyAdminsCanPost: group.onlyAdminsCanPost,
      inviteCode: isAdmin ? group.inviteCode : undefined,
      unreadCount,
      lastMessageText: formatMessagePreview(lastMsg),
      lastMessageAt: lastMsg?.createdAt || group.updatedAt || group.createdAt,
      lastMessageSenderName: lastMsg?.senderName,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    };
  }

  private async createSystemMessage(
    groupId: string,
    actor: PublicUserRecord,
    text: string
  ): Promise<StoredGroupChatMessageRecord> {
    const msg: StoredGroupChatMessageRecord = {
      id: `gmsg-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      groupId,
      kind: 'system',
      senderId: actor.id,
      senderRole: actor.role,
      senderName: actor.name,
      text: text.slice(0, 300),
      createdAt: new Date().toISOString(),
    };
    return this.db.addGroupMessage(msg);
  }

  async listMyGroups(actor: PublicUserRecord): Promise<{
    groups: ChatGroupSummaryView[];
    totalGroupUnread: number;
  }> {
    const [rawGroups, allUsers, readStates] = await Promise.all([
      this.db.listChatGroupsForUser(actor.id, actor.role === 'superadmin'),
      this.db.findAll(),
      this.db.listGroupReadStatesForUser(actor.id),
    ]);

    const userById = new Map(allUsers.map((u) => [u.id, u]));
    const readMap = new Map(readStates.map((r) => [r.groupId, r.lastReadAt]));
    const allMsgs = await this.db.listGroupMessagesForGroups(rawGroups.map((g) => g.id));

    const msgsByGroup = new Map<string, StoredGroupChatMessageRecord[]>();
    for (const m of allMsgs) {
      const list = msgsByGroup.get(m.groupId) || [];
      list.push(m);
      msgsByGroup.set(m.groupId, list);
    }

    const groups = rawGroups.map((g) =>
      this.buildGroupSummary(
        g,
        actor,
        userById,
        msgsByGroup.get(g.id) || [],
        readMap.get(g.id) || ''
      )
    );

    groups.sort((a, b) => {
      if (a.unreadCount !== b.unreadCount) return b.unreadCount - a.unreadCount;
      const aTs = a.lastMessageAt || a.updatedAt;
      const bTs = b.lastMessageAt || b.updatedAt;
      return bTs.localeCompare(aTs);
    });

    const totalGroupUnread = groups.reduce((sum, g) => sum + g.unreadCount, 0);
    return { groups, totalGroupUnread };
  }

  async listEligibleCandidates(
    actor: PublicUserRecord,
    rawAudience?: unknown
  ): Promise<ChatGroupCandidateView[]> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat o‘qituvchi guruhga nomzodlarni ko‘ra oladi');
    }

    const audience = normalizeAudienceType(rawAudience);
    const allUsers = await this.db.findAll();
    const { students, parents, studentNameByParentId } = this.resolveTeacherScopeUsers(
      actor,
      allUsers
    );

    const out: ChatGroupCandidateView[] = [];
    if (audience === 'students' || audience === 'mixed') {
      for (const s of students) {
        out.push({
          id: s.id,
          name: s.name,
          role: 'student',
          avatar: s.avatar || '🧒',
          organization: s.organization || undefined,
          online: realtimeHub.isUserOnline(s.id),
        });
      }
    }
    if (audience === 'parents' || audience === 'mixed') {
      for (const p of parents) {
        out.push({
          id: p.id,
          name: p.name,
          role: 'parent',
          avatar: p.avatar || '👨‍👩‍👧',
          organization: p.organization || undefined,
          linkedStudentName: studentNameByParentId.get(p.id),
          online: realtimeHub.isUserOnline(p.id),
        });
      }
    }

    out.sort((a, b) => {
      if (a.role !== b.role) return a.role === 'student' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return out;
  }

  async createGroup(
    actor: PublicUserRecord,
    input: {
      name?: unknown;
      description?: unknown;
      avatarEmoji?: unknown;
      avatarColor?: unknown;
      audienceType?: unknown;
      grade?: unknown;
      onlyAdminsCanPost?: unknown;
      memberIds?: unknown;
    }
  ): Promise<ChatGroupSummaryView> {
    if (actor.role !== 'teacher' && actor.role !== 'superadmin') {
      throw new ForbiddenException('Faqat o‘qituvchi (logoped) yangi guruh ochishi mumkin');
    }

    const name = typeof input?.name === 'string' ? input.name.trim().slice(0, 80) : '';
    if (name.length < 2) {
      throw new BadRequestException('Guruh nomi kamida 2 ta belgidan iborat bo‘lishi kerak');
    }

    const description =
      typeof input?.description === 'string' ? input.description.trim().slice(0, 300) : '';
    const audienceType = normalizeAudienceType(input?.audienceType);
    const grade = normalizeGroupGrade(input?.grade);
    const rawEmoji = typeof input?.avatarEmoji === 'string' ? input.avatarEmoji.trim() : '';
    const avatarEmoji = ALLOWED_AVATARS.has(rawEmoji) ? rawEmoji : 'initials';
    const rawColor = typeof input?.avatarColor === 'string' ? input.avatarColor.trim() : '';
    const avatarColor: GroupAvatarColor = ALLOWED_AVATAR_COLORS.has(rawColor)
      ? (rawColor as GroupAvatarColor)
      : pickDeterministicAvatarColor(name, audienceType);
    const onlyAdminsCanPost = Boolean(input?.onlyAdminsCanPost);

    const allUsers = await this.db.findAll();
    const userById = new Map(allUsers.map((u) => [u.id, u]));
    const { students, parents } = this.resolveTeacherScopeUsers(actor, allUsers);
    const allowedCandidateIds = new Set<string>([
      ...students.map((s) => s.id),
      ...parents.map((p) => p.id),
    ]);

    const rawMemberIds = Array.isArray(input?.memberIds) ? input.memberIds.map(String) : [];
    const validMemberIds = new Set<string>([actor.id]);

    for (const uid of rawMemberIds) {
      const target = userById.get(uid);
      if (!target || target.status !== 'active') continue;
      if (actor.role !== 'superadmin' && !allowedCandidateIds.has(uid)) continue;
      if (!isRoleAllowedInAudience(target.role, audienceType)) continue;
      validMemberIds.add(uid);
    }

    const nowIso = new Date().toISOString();
    const inviteCode = await this.generateUniqueInviteCode();
    const groupRecord: StoredChatGroupRecord = {
      id: `grp-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      name,
      description,
      avatarEmoji,
      avatarColor,
      audienceType,
      grade,
      isArchived: false,
      createdById: actor.id,
      adminIds: [actor.id],
      memberIds: Array.from(validMemberIds),
      inviteCode,
      onlyAdminsCanPost,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const saved = await this.db.createChatGroup(groupRecord);
    const sysMsg = await this.createSystemMessage(
      saved.id,
      actor,
      `${actor.name} "${saved.name}" guruhini ochdi`
    );
    await this.db.upsertGroupReadState(actor.id, saved.id, sysMsg.createdAt);

    realtimeHub.broadcastToUsers(saved.memberIds, {
      type: 'group:created',
      groupId: saved.id,
      groupName: saved.name,
      actorId: actor.id,
    });

    return this.buildGroupSummary(saved, actor, userById, [sysMsg], sysMsg.createdAt);
  }

  async updateGroup(
    actor: PublicUserRecord,
    groupId: string,
    input: {
      name?: unknown;
      description?: unknown;
      avatarEmoji?: unknown;
      avatarColor?: unknown;
      grade?: unknown;
      isArchived?: unknown;
      onlyAdminsCanPost?: unknown;
    }
  ): Promise<ChatGroupSummaryView> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupAdmin(actor, group)) {
      throw new ForbiddenException('Faqat guruh admini sozlamalarni o‘zgartira oladi');
    }

    const patch: Partial<StoredChatGroupRecord> = {};
    let announcementChanged: boolean | null = null;
    let archivedChanged: boolean | null = null;

    if (input?.name !== undefined) {
      const name = typeof input.name === 'string' ? input.name.trim().slice(0, 80) : '';
      if (name.length < 2) {
        throw new BadRequestException('Guruh nomi kamida 2 ta belgidan iborat bo‘lishi kerak');
      }
      patch.name = name;
    }

    if (input?.description !== undefined) {
      patch.description =
        typeof input.description === 'string' ? input.description.trim().slice(0, 300) : '';
    }

    if (input?.avatarEmoji !== undefined) {
      const rawEmoji = typeof input.avatarEmoji === 'string' ? input.avatarEmoji.trim() : '';
      if (ALLOWED_AVATARS.has(rawEmoji)) {
        patch.avatarEmoji = rawEmoji;
      }
    }

    if (input?.avatarColor !== undefined) {
      const rawColor = typeof input.avatarColor === 'string' ? input.avatarColor.trim() : '';
      if (ALLOWED_AVATAR_COLORS.has(rawColor)) {
        patch.avatarColor = rawColor as GroupAvatarColor;
      }
    }

    if (input?.grade !== undefined) {
      const rawGrade = typeof input.grade === 'string' ? input.grade.trim() : '';
      if (ALLOWED_GRADES.has(rawGrade)) {
        patch.grade = rawGrade as GroupGradeLevel;
      }
    }

    if (typeof input?.isArchived === 'boolean') {
      if (input.isArchived !== Boolean(group.isArchived)) {
        archivedChanged = input.isArchived;
      }
      patch.isArchived = input.isArchived;
    }

    if (typeof input?.onlyAdminsCanPost === 'boolean') {
      if (input.onlyAdminsCanPost !== group.onlyAdminsCanPost) {
        announcementChanged = input.onlyAdminsCanPost;
      }
      patch.onlyAdminsCanPost = input.onlyAdminsCanPost;
    }

    const updated = await this.db.updateChatGroup(group.id, patch);
    if (!updated) {
      throw new NotFoundException('Guruhni yangilab bo‘lmadi');
    }

    if (announcementChanged !== null) {
      const sysMsg = await this.createSystemMessage(
        updated.id,
        actor,
        announcementChanged
          ? `${actor.name} faqat e’lon rejimini yoqdi`
          : `${actor.name} barcha a’zolar uchun yozishni ochdi`
      );
      realtimeHub.broadcastToUsers(updated.memberIds, {
        type: 'group:message',
        groupId: updated.id,
        message: sysMsg,
      });
    }

    if (archivedChanged !== null) {
      const sysMsg = await this.createSystemMessage(
        updated.id,
        actor,
        archivedChanged
          ? `${actor.name} guruhni arxivladi`
          : `${actor.name} guruhni arxivdan qaytardi`
      );
      realtimeHub.broadcastToUsers(updated.memberIds, {
        type: 'group:message',
        groupId: updated.id,
        message: sysMsg,
      });
    }

    realtimeHub.broadcastToUsers(updated.memberIds, {
      type: 'group:updated',
      groupId: updated.id,
      name: updated.name,
      description: updated.description,
      avatarEmoji: updated.avatarEmoji,
      avatarColor: updated.avatarColor,
      grade: updated.grade,
      isArchived: Boolean(updated.isArchived),
      onlyAdminsCanPost: updated.onlyAdminsCanPost,
    });

    const [allUsers, msgs, readStates] = await Promise.all([
      this.db.findAll(),
      this.db.listGroupMessages(updated.id, 150),
      this.db.listGroupReadStatesForUser(actor.id),
    ]);
    const userById = new Map(allUsers.map((u) => [u.id, u]));
    const lastReadAt = readStates.find((r) => r.groupId === updated.id)?.lastReadAt || '';
    return this.buildGroupSummary(updated, actor, userById, msgs, lastReadAt);
  }

  async regenerateInviteCode(
    actor: PublicUserRecord,
    groupId: string
  ): Promise<{ groupId: string; inviteCode: string }> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupAdmin(actor, group)) {
      throw new ForbiddenException('Faqat guruh admini taklif kodini yangilay oladi');
    }

    const nextCode = await this.generateUniqueInviteCode();
    const updated = await this.db.updateChatGroup(group.id, { inviteCode: nextCode });
    if (!updated) {
      throw new NotFoundException('Guruh topilmadi');
    }

    realtimeHub.broadcastToUsers(updated.adminIds, {
      type: 'group:updated',
      groupId: updated.id,
      inviteCodeRegenerated: true,
    });

    return { groupId: updated.id, inviteCode: updated.inviteCode };
  }

  async addMembers(
    actor: PublicUserRecord,
    groupId: string,
    rawUserIds: unknown
  ): Promise<ChatGroupSummaryView> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupAdmin(actor, group)) {
      throw new ForbiddenException('Faqat guruh admini yangi a’zo qo‘sha oladi');
    }

    const candidateIds = Array.isArray(rawUserIds)
      ? Array.from(new Set(rawUserIds.map((x) => String(x || '').trim()).filter(Boolean)))
      : [];
    if (candidateIds.length === 0) {
      throw new BadRequestException('Qo‘shish uchun kamida bitta a’zoni tanlang');
    }

    const allUsers = await this.db.findAll();
    const userById = new Map(allUsers.map((u) => [u.id, u]));
    const { students, parents } = this.resolveTeacherScopeUsers(actor, allUsers);
    const allowedScope = new Set<string>([
      ...students.map((s) => s.id),
      ...parents.map((p) => p.id),
    ]);

    const nextMemberIds = new Set(group.memberIds);
    const addedNames: string[] = [];

    for (const uid of candidateIds) {
      if (nextMemberIds.has(uid)) continue;
      const target = userById.get(uid);
      if (!target || target.status !== 'active') continue;
      if (actor.role !== 'superadmin' && !allowedScope.has(uid)) continue;
      if (!isRoleAllowedInAudience(target.role, group.audienceType)) {
        throw new BadRequestException(
          group.audienceType === 'students'
            ? 'Bu guruhga faqat o‘quvchilarni qo‘shish mumkin'
            : 'Bu guruhga faqat ota-onalarni qo‘shish mumkin'
        );
      }
      nextMemberIds.add(uid);
      addedNames.push(target.name);
    }

    if (addedNames.length === 0) {
      throw new BadRequestException('Tanlangan foydalanuvchilar allaqachon guruhda yoki ruxsat etilmagan');
    }

    const updated = await this.db.updateChatGroup(group.id, {
      memberIds: Array.from(nextMemberIds),
    });
    if (!updated) throw new NotFoundException('Guruh topilmadi');

    const sysMsg = await this.createSystemMessage(
      updated.id,
      actor,
      `${addedNames.join(', ')} guruhga qo‘shildi`
    );

    realtimeHub.broadcastToUsers(updated.memberIds, {
      type: 'group:member_changed',
      groupId: updated.id,
      action: 'added',
      affectedUserIds: candidateIds,
      message: sysMsg,
    });

    const [msgs, readStates] = await Promise.all([
      this.db.listGroupMessages(updated.id, 150),
      this.db.listGroupReadStatesForUser(actor.id),
    ]);
    const lastReadAt = readStates.find((r) => r.groupId === updated.id)?.lastReadAt || '';
    return this.buildGroupSummary(updated, actor, userById, msgs, lastReadAt);
  }

  async removeMember(
    actor: PublicUserRecord,
    groupId: string,
    targetUserId: string
  ): Promise<ChatGroupSummaryView> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupAdmin(actor, group)) {
      throw new ForbiddenException('Faqat guruh admini a’zolarni chiqara oladi');
    }

    const cleanTarget = String(targetUserId || '').trim();
    if (!cleanTarget) {
      throw new BadRequestException('Foydalanuvchi ID kiritilmadi');
    }
    if (cleanTarget === group.createdById) {
      throw new BadRequestException('Guruh yaratuvchisini chiqarib bo‘lmaydi');
    }
    if (!group.memberIds.includes(cleanTarget)) {
      throw new NotFoundException('Ushbu foydalanuvchi guruhda topilmadi');
    }

    const allUsers = await this.db.findAll();
    const userById = new Map(allUsers.map((u) => [u.id, u]));
    const targetUser = userById.get(cleanTarget);

    const prevRecipients = Array.from(new Set([...group.memberIds, cleanTarget]));
    const updated = await this.db.updateChatGroup(group.id, {
      memberIds: group.memberIds.filter((id) => id !== cleanTarget),
      adminIds: group.adminIds.filter((id) => id !== cleanTarget),
    });
    if (!updated) throw new NotFoundException('Guruh topilmadi');

    const sysMsg = await this.createSystemMessage(
      updated.id,
      actor,
      `${targetUser?.name || 'A’zo'} guruhdan chiqarildi`
    );

    realtimeHub.broadcastToUsers(prevRecipients, {
      type: 'group:member_changed',
      groupId: updated.id,
      action: 'removed',
      affectedUserIds: [cleanTarget],
      message: sysMsg,
    });

    const [msgs, readStates] = await Promise.all([
      this.db.listGroupMessages(updated.id, 150),
      this.db.listGroupReadStatesForUser(actor.id),
    ]);
    const lastReadAt = readStates.find((r) => r.groupId === updated.id)?.lastReadAt || '';
    return this.buildGroupSummary(updated, actor, userById, msgs, lastReadAt);
  }

  async leaveGroup(
    actor: PublicUserRecord,
    groupId: string
  ): Promise<{ groupId: string; left: true }> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!group.memberIds.includes(actor.id)) {
      throw new ForbiddenException('Siz ushbu guruh a’zosi emassiz');
    }
    if (group.createdById === actor.id) {
      throw new BadRequestException(
        'Guruh yaratuvchisi guruhdan chiqa olmaydi. Kerak bo‘lsa guruhni o‘chiring.'
      );
    }

    const prevRecipients = Array.from(new Set([...group.memberIds, actor.id]));
    const updated = await this.db.updateChatGroup(group.id, {
      memberIds: group.memberIds.filter((id) => id !== actor.id),
      adminIds: group.adminIds.filter((id) => id !== actor.id),
    });
    if (!updated) throw new NotFoundException('Guruh topilmadi');

    const sysMsg = await this.createSystemMessage(
      updated.id,
      actor,
      `${actor.name} guruhdan chiqdi`
    );

    realtimeHub.broadcastToUsers(prevRecipients, {
      type: 'group:member_changed',
      groupId: updated.id,
      action: 'left',
      affectedUserIds: [actor.id],
      message: sysMsg,
    });

    return { groupId: updated.id, left: true };
  }

  async joinByInviteCode(
    actor: PublicUserRecord,
    rawInviteCode: unknown
  ): Promise<{ group: ChatGroupSummaryView; alreadyMember: boolean }> {
    const code = typeof rawInviteCode === 'string' ? rawInviteCode.trim().toUpperCase() : '';
    if (code.length < 4 || code.length > 24) {
      throw new BadRequestException('Taklif kodi noto‘g‘ri kiritildi');
    }

    const group = await this.db.findChatGroupByInviteCode(code);
    if (!group) {
      throw new NotFoundException('Bunday taklif kodli guruh topilmadi');
    }

    if (!isRoleAllowedInAudience(actor.role, group.audienceType)) {
      if (group.audienceType === 'students') {
        throw new ForbiddenException('Bu guruh faqat o‘quvchilar (bolalar) uchun ochilgan');
      }
      if (group.audienceType === 'parents') {
        throw new ForbiddenException('Bu guruh faqat ota-onalar uchun ochilgan');
      }
    }

    const allUsers = await this.db.findAll();
    const userById = new Map(allUsers.map((u) => [u.id, u]));

    if (group.memberIds.includes(actor.id)) {
      const [msgs, readStates] = await Promise.all([
        this.db.listGroupMessages(group.id, 150),
        this.db.listGroupReadStatesForUser(actor.id),
      ]);
      const lastReadAt = readStates.find((r) => r.groupId === group.id)?.lastReadAt || '';
      return {
        group: this.buildGroupSummary(group, actor, userById, msgs, lastReadAt),
        alreadyMember: true,
      };
    }

    const updated = await this.db.updateChatGroup(group.id, {
      memberIds: Array.from(new Set([...group.memberIds, actor.id])),
    });
    if (!updated) throw new NotFoundException('Guruhga qo‘shilib bo‘lmadi');

    const sysMsg = await this.createSystemMessage(
      updated.id,
      actor,
      `${actor.name} taklif kodi orqali qo‘shildi`
    );
    await this.db.upsertGroupReadState(actor.id, updated.id, sysMsg.createdAt);

    realtimeHub.broadcastToUsers(updated.memberIds, {
      type: 'group:member_changed',
      groupId: updated.id,
      action: 'joined',
      affectedUserIds: [actor.id],
      message: sysMsg,
    });

    const msgs = await this.db.listGroupMessages(updated.id, 150);
    return {
      group: this.buildGroupSummary(updated, actor, userById, msgs, sysMsg.createdAt),
      alreadyMember: false,
    };
  }

  async deleteGroup(
    actor: PublicUserRecord,
    groupId: string
  ): Promise<{ groupId: string; deleted: true }> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupAdmin(actor, group)) {
      throw new ForbiddenException('Faqat guruh admini guruhni o‘chira oladi');
    }

    const formerMembers = [...group.memberIds];
    const ok = await this.db.deleteChatGroup(group.id);
    if (!ok) {
      throw new NotFoundException('Guruh topilmadi');
    }

    realtimeHub.broadcastToUsers(formerMembers, {
      type: 'group:deleted',
      groupId: group.id,
      groupName: group.name,
    });

    return { groupId: group.id, deleted: true };
  }

  async listGroupMessages(
    actor: PublicUserRecord,
    groupId: string
  ): Promise<StoredGroupChatMessageRecord[]> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupMember(actor, group)) {
      throw new ForbiddenException('Siz ushbu guruh xabarlarini ko‘rish huquqiga ega emassiz');
    }
    const messages = await this.db.listGroupMessages(group.id, 150);
    return messages.map((m) =>
      m.attachments && m.attachments.length > 0
        ? {
            ...m,
            attachments: this.chatMediaService.decorateSummariesForViewer(m.attachments, actor.id),
          }
        : m
    );
  }

  async markGroupRead(
    actor: PublicUserRecord,
    groupId: string
  ): Promise<{ groupId: string; lastReadAt: string }> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupMember(actor, group)) {
      throw new ForbiddenException('Siz ushbu guruh a’zosi emassiz');
    }

    const saved = await this.db.upsertGroupReadState(actor.id, group.id, new Date().toISOString());
    return { groupId: group.id, lastReadAt: saved.lastReadAt };
  }

  async sendGroupMessage(
    actor: PublicUserRecord,
    groupId: string,
    input: {
      text?: unknown;
      stickerId?: unknown;
      audioDataUrl?: unknown;
      durationSec?: unknown;
      attachmentIds?: unknown;
    }
  ): Promise<StoredGroupChatMessageRecord> {
    const group = await this.db.findChatGroupById(groupId);
    if (!group) {
      throw new NotFoundException('Guruh topilmadi');
    }
    if (!this.isGroupMember(actor, group)) {
      throw new ForbiddenException('Siz ushbu guruh a’zosi emassiz');
    }
    if (group.isArchived) {
      throw new ForbiddenException('Arxivlangan guruhga xabar yuborib bo‘lmaydi');
    }
    if (group.onlyAdminsCanPost && !this.isGroupAdmin(actor, group)) {
      throw new ForbiddenException('Bu guruhda faqat admin (logoped) xabar yubora oladi');
    }

    const text = typeof input?.text === 'string' ? input.text.trim().slice(0, 1000) : '';
    const rawStickerId = typeof input?.stickerId === 'string' ? input.stickerId.trim() : '';
    let stickerId: string | undefined;
    let stickerEmoji: string | undefined;
    if (rawStickerId) {
      if (!Object.prototype.hasOwnProperty.call(ALLOWED_STICKERS, rawStickerId)) {
        throw new BadRequestException('Noto‘g‘ri stiker tanlandi');
      }
      stickerId = rawStickerId;
      stickerEmoji = ALLOWED_STICKERS[rawStickerId];
    }

    const audioDataUrl = validateAudioDataUrl(input?.audioDataUrl);
    const durationSec =
      typeof input?.durationSec === 'number' && Number.isFinite(input.durationSec)
        ? Math.max(1, Math.min(120, Math.round(input.durationSec)))
        : undefined;

    const attachments = await this.chatMediaService.resolveAttachmentsForMessage(
      actor,
      { scope: 'group', groupId: group.id },
      input?.attachmentIds
    );

    if (!text && !stickerId && !audioDataUrl && attachments.length === 0) {
      throw new BadRequestException('Xabar matni, rasm, video, fayl, stiker yoki ovozli xabar kiriting');
    }

    const nowIso = new Date().toISOString();
    const record: StoredGroupChatMessageRecord = {
      id: `gmsg-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      groupId: group.id,
      kind: 'user',
      senderId: actor.id,
      senderRole: actor.role,
      senderName: actor.name,
      text,
      stickerId,
      stickerEmoji,
      audioDataUrl: audioDataUrl || undefined,
      durationSec,
      ...(attachments.length > 0 ? { attachments } : {}),
      createdAt: nowIso,
    };

    const saved = await this.db.addGroupMessage(record);
    await Promise.all([
      this.db.updateChatGroup(group.id, { updatedAt: nowIso }),
      this.db.upsertGroupReadState(actor.id, group.id, nowIso),
    ]);
    realtimeHub.touchUserActivity(actor.id, nowIso);

    realtimeHub.broadcastToUsers(group.memberIds, {
      type: 'group:message',
      groupId: group.id,
      message: saved,
    });

    return saved.attachments && saved.attachments.length > 0
      ? {
          ...saved,
          attachments: this.chatMediaService.decorateSummariesForViewer(
            saved.attachments,
            actor.id
          ),
        }
      : saved;
  }
}
