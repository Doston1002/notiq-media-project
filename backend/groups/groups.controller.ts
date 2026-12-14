/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.ts';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/roles.guard.ts';
import { Roles } from '../auth/roles.decorator.ts';
import { GroupsService } from './groups.service.ts';

@Controller('groups')
@UseGuards(JwtAuthGuard, RolesGuard)
export class GroupsController {
  constructor(
    @Inject(GroupsService) private readonly groupsService: GroupsService
  ) {}

  @Get()
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async listMyGroups(@Req() req: AuthenticatedRequest) {
    return this.groupsService.listMyGroups(req.user!);
  }

  @Get('candidates')
  @Roles('teacher', 'superadmin')
  async listCandidates(
    @Req() req: AuthenticatedRequest,
    @Query('audience') audience?: string
  ) {
    const candidates = await this.groupsService.listEligibleCandidates(req.user!, audience);
    return { candidates };
  }

  @Post()
  @Roles('teacher', 'superadmin')
  async createGroup(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      name?: unknown;
      description?: unknown;
      avatarEmoji?: unknown;
      avatarColor?: unknown;
      audienceType?: unknown;
      grade?: unknown;
      onlyAdminsCanPost?: unknown;
      memberIds?: unknown;
    }
  ) {
    const group = await this.groupsService.createGroup(req.user!, body || {});
    return { group };
  }

  @Post('join')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async joinByCode(
    @Req() req: AuthenticatedRequest,
    @Body() body: { inviteCode?: unknown }
  ) {
    return this.groupsService.joinByInviteCode(req.user!, body?.inviteCode);
  }

  @Patch(':groupId')
  @Roles('teacher', 'superadmin')
  async updateGroup(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string,
    @Body()
    body: {
      name?: unknown;
      description?: unknown;
      avatarEmoji?: unknown;
      avatarColor?: unknown;
      grade?: unknown;
      isArchived?: unknown;
      onlyAdminsCanPost?: unknown;
    }
  ) {
    const group = await this.groupsService.updateGroup(req.user!, groupId, body || {});
    return { group };
  }

  @Post(':groupId/invite-code/regenerate')
  @Roles('teacher', 'superadmin')
  async regenerateInviteCode(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string
  ) {
    return this.groupsService.regenerateInviteCode(req.user!, groupId);
  }

  @Post(':groupId/members')
  @Roles('teacher', 'superadmin')
  async addMembers(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string,
    @Body() body: { userIds?: unknown }
  ) {
    const group = await this.groupsService.addMembers(req.user!, groupId, body?.userIds);
    return { group };
  }

  @Delete(':groupId/members/:memberId')
  @Roles('teacher', 'superadmin')
  async removeMember(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string,
    @Param('memberId') memberId: string
  ) {
    const group = await this.groupsService.removeMember(req.user!, groupId, memberId);
    return { group };
  }

  @Post(':groupId/leave')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async leaveGroup(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string
  ) {
    return this.groupsService.leaveGroup(req.user!, groupId);
  }

  @Delete(':groupId')
  @Roles('teacher', 'superadmin')
  async deleteGroup(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string
  ) {
    return this.groupsService.deleteGroup(req.user!, groupId);
  }

  @Get(':groupId/messages')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async listMessages(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string
  ) {
    const messages = await this.groupsService.listGroupMessages(req.user!, groupId);
    return { messages };
  }

  @Post(':groupId/messages')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async sendMessage(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string,
    @Body()
    body: {
      text?: unknown;
      stickerId?: unknown;
      audioDataUrl?: unknown;
      durationSec?: unknown;
      attachmentIds?: unknown;
    }
  ) {
    const message = await this.groupsService.sendGroupMessage(req.user!, groupId, body || {});
    return { message };
  }

  @Post(':groupId/read')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async markRead(
    @Req() req: AuthenticatedRequest,
    @Param('groupId') groupId: string
  ) {
    return this.groupsService.markGroupRead(req.user!, groupId);
  }
}
