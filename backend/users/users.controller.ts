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
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.ts';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/roles.guard.ts';
import { Roles } from '../auth/roles.decorator.ts';
import { clearSessionCookie } from '../auth/session-cookie.util.ts';
import { UsersService } from './users.service.ts';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(@Inject(UsersService) private readonly usersService: UsersService) {}

  @Get('me/profile')
  async getMyProfile(@Req() req: AuthenticatedRequest) {
    return this.usersService.getMyProfile(req.user!);
  }

  @Patch('me/profile')
  async updateMyProfile(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      name?: unknown;
      avatar?: unknown;
      phone?: unknown;
      organization?: unknown;
      currentPassword?: unknown;
      newPassword?: unknown;
    }
  ) {
    return this.usersService.updateMyProfile(req.user!, body || {});
  }

  @Delete('me/profile')
  async deleteMyProfile(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
    @Body() body: { password?: unknown }
  ) {
    const result = await this.usersService.deleteMyAccount(
      req.user!,
      body || {},
      req.authPayload
    );
    clearSessionCookie(req as unknown as Request, res);
    return result;
  }

  @Get('teachers')
  @Roles('superadmin', 'teacher', 'parent')
  async listActiveTeachers() {
    const teachers = await this.usersService.listActiveTeachers();
    return { teachers };
  }

  @Get()
  async findVisible(@Req() req: AuthenticatedRequest) {
    const users = await this.usersService.listVisibleUsers(req.user!);
    return { users };
  }

  @Post()
  @Roles('superadmin', 'teacher', 'parent')
  async create(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      name?: unknown;
      role?: unknown;
      email?: unknown;
      password?: unknown;
      phone?: unknown;
      organization?: unknown;
      linkedStudentId?: unknown;
      linkedParentId?: unknown;
      assignedTeacherId?: unknown;
    }
  ) {
    const user = await this.usersService.createUser(req.user!, body || {});
    return { user };
  }

  @Patch(':id/status')
  @Roles('superadmin')
  async toggleStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string
  ) {
    const user = await this.usersService.toggleStatus(req.user!, id);
    return { user };
  }

  @Delete(':id')
  @Roles('superadmin')
  async remove(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string
  ) {
    return this.usersService.deleteUser(req.user!, id);
  }

  @Post('link-student-teacher')
  @Roles('superadmin')
  async linkStudentTeacher(
    @Body() body: { studentId?: unknown; teacherId?: unknown }
  ) {
    return this.usersService.linkStudentToTeacher(body || {});
  }
}
