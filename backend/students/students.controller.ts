/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.ts';
import type { AuthenticatedRequest } from '../auth/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/roles.guard.ts';
import { Roles } from '../auth/roles.decorator.ts';
import { StudentsService } from './students.service.ts';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentsController {
  constructor(
    @Inject(StudentsService) private readonly studentsService: StudentsService
  ) {}

  @Get('me/progress')
  @Roles('student')
  async getMyProgress(@Req() req: AuthenticatedRequest) {
    return this.studentsService.getMyStudentData(req.user!);
  }

  @Put('me/progress')
  @Roles('student')
  async saveMyProgress(
    @Req() req: AuthenticatedRequest,
    @Body() body: { progress?: unknown }
  ) {
    return this.studentsService.saveMyStudentProgress(req.user!, body?.progress);
  }

  @Post('me/activity')
  @Roles('student')
  async recordMyActivity(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      type?: unknown;
      moduleKey?: unknown;
      title?: unknown;
      detail?: unknown;
      isSuccess?: unknown;
      score?: unknown;
      starsEarned?: unknown;
      targetSound?: unknown;
      level?: unknown;
      progress?: unknown;
    }
  ) {
    return this.studentsService.recordMyStudentActivity(req.user!, body || {});
  }

  @Get('parent-overview')
  @Roles('parent')
  async getParentOverview(@Req() req: AuthenticatedRequest) {
    const children = await this.studentsService.getParentChildrenOverview(req.user!);
    return { children };
  }

  @Get('teacher-overview')
  @Roles('teacher', 'superadmin')
  async getTeacherOverview(@Req() req: AuthenticatedRequest) {
    const students = await this.studentsService.getTeacherStudentsOverview(req.user!);
    return { students };
  }

  @Get('teacher-homework-inbox')
  @Roles('teacher', 'superadmin')
  async getTeacherHomeworkInbox(@Req() req: AuthenticatedRequest) {
    return this.studentsService.getTeacherHomeworkInbox(req.user!);
  }

  @Post(':studentId/assignments')
  @Roles('teacher', 'superadmin')
  async createAssignment(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string,
    @Body()
    body: {
      title?: unknown;
      description?: unknown;
      type?: unknown;
      targetSound?: unknown;
      dueDate?: unknown;
    }
  ) {
    const assignment = await this.studentsService.createAssignmentForStudent(
      req.user!,
      studentId,
      body || {}
    );
    return { assignment };
  }

  @Patch(':studentId/assignments/:assignmentId/toggle')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async toggleAssignment(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string,
    @Param('assignmentId') assignmentId: string
  ) {
    const assignment = await this.studentsService.toggleAssignment(
      req.user!,
      studentId,
      assignmentId
    );
    return { assignment };
  }

  @Get(':studentId/homework-submissions')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async listHomeworkSubmissions(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string
  ) {
    const submissions = await this.studentsService.listHomeworkSubmissions(
      req.user!,
      studentId
    );
    return { submissions };
  }

  @Post(':studentId/assignments/:assignmentId/submit-audio')
  @Roles('student', 'parent')
  async submitHomeworkAudio(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string,
    @Param('assignmentId') assignmentId: string,
    @Body()
    body: {
      audioDataUrl?: unknown;
      durationSec?: unknown;
      studentNote?: unknown;
    }
  ) {
    const submission = await this.studentsService.submitHomeworkAudio(
      req.user!,
      studentId,
      assignmentId,
      body || {}
    );
    return { submission };
  }

  @Post(':studentId/assignments/:assignmentId/review')
  @Roles('teacher', 'superadmin')
  async reviewHomeworkSubmission(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string,
    @Param('assignmentId') assignmentId: string,
    @Body()
    body: {
      teacherScore?: unknown;
      teacherComment?: unknown;
      teacherAudioUrl?: unknown;
    }
  ) {
    return this.studentsService.reviewHomeworkSubmission(
      req.user!,
      studentId,
      assignmentId,
      body || {}
    );
  }

  @Get('chat/rooms')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async listChatRooms(@Req() req: AuthenticatedRequest) {
    return this.studentsService.listChatRooms(req.user!);
  }

  @Get(':studentId/chat')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async listStudentChat(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string,
    @Query('channel') channel?: string
  ) {
    const messages = await this.studentsService.listStudentChat(req.user!, studentId, channel);
    return { messages };
  }

  @Post(':studentId/chat')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async sendStudentChatMessage(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string,
    @Body()
    body: {
      channel?: unknown;
      text?: unknown;
      stickerId?: unknown;
      audioDataUrl?: unknown;
      durationSec?: unknown;
      attachmentIds?: unknown;
    }
  ) {
    const message = await this.studentsService.sendStudentChatMessage(
      req.user!,
      studentId,
      body || {}
    );
    return { message };
  }

  @Post(':studentId/chat/read')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async markChatRoomRead(
    @Req() req: AuthenticatedRequest,
    @Param('studentId') studentId: string,
    @Body() body: { channel?: unknown }
  ) {
    return this.studentsService.markChatRoomRead(req.user!, studentId, body?.channel);
  }
}

