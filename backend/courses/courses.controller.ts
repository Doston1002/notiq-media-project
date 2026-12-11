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
import { CoursesService } from './courses.service.ts';

@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CoursesController {
  constructor(@Inject(CoursesService) private readonly coursesService: CoursesService) {}

  @Get('templates')
  @Roles('teacher', 'superadmin')
  getTemplates(@Query('lang') lang?: string) {
    return this.coursesService.getTemplates(lang);
  }

  @Get()
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async listCourses(@Req() req: AuthenticatedRequest) {
    return this.coursesService.listCoursesForUser(req.user!);
  }

  @Get(':courseId')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async getCourse(@Req() req: AuthenticatedRequest, @Param('courseId') courseId: string) {
    const course = await this.coursesService.getCourseDetail(req.user!, courseId);
    return { course };
  }

  @Post()
  @Roles('teacher', 'superadmin')
  async createCourse(@Req() req: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    const course = await this.coursesService.createCourse(req.user!, body || {});
    return { course };
  }

  @Post('from-template')
  @Roles('teacher', 'superadmin')
  async createFromTemplate(
    @Req() req: AuthenticatedRequest,
    @Body()
    body: {
      templateKey?: unknown;
      lang?: unknown;
      visibility?: unknown;
      createLinkedGroup?: unknown;
    }
  ) {
    const course = await this.coursesService.createCourseFromTemplate(req.user!, body || {});
    return { course };
  }

  @Post('join-by-code')
  @Roles('student', 'parent')
  async joinByCode(
    @Req() req: AuthenticatedRequest,
    @Body() body: { inviteCode?: unknown; studentId?: unknown }
  ) {
    const course = await this.coursesService.joinCourseByInviteCode(
      req.user!,
      body?.inviteCode,
      body?.studentId
    );
    return { course };
  }

  @Patch(':courseId')
  @Roles('teacher', 'superadmin')
  async updateCourse(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() body: Record<string, unknown>
  ) {
    const course = await this.coursesService.updateCourse(req.user!, courseId, body || {});
    return { course };
  }

  @Delete(':courseId')
  @Roles('teacher', 'superadmin')
  async deleteCourse(@Req() req: AuthenticatedRequest, @Param('courseId') courseId: string) {
    return this.coursesService.deleteCourse(req.user!, courseId);
  }

  @Post(':courseId/invite-code/regenerate')
  @Roles('teacher', 'superadmin')
  async regenerateInviteCode(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string
  ) {
    return this.coursesService.regenerateInviteCode(req.user!, courseId);
  }

  @Post(':courseId/enroll-open')
  @Roles('student', 'parent')
  async enrollOpen(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() body: { studentId?: unknown }
  ) {
    const course = await this.coursesService.enrollInOpenCourse(
      req.user!,
      courseId,
      body?.studentId
    );
    return { course };
  }

  @Post(':courseId/requests')
  @Roles('student', 'parent')
  async createJoinRequest(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() body: { studentId?: unknown; note?: unknown }
  ) {
    return this.coursesService.requestClosedCourseJoin(req.user!, courseId, body || {});
  }

  @Patch(':courseId/requests/:requestId')
  @Roles('teacher', 'superadmin')
  async reviewJoinRequest(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Param('requestId') requestId: string,
    @Body() body: { decision?: unknown }
  ) {
    const course = await this.coursesService.reviewJoinRequest(
      req.user!,
      courseId,
      requestId,
      body?.decision
    );
    return { course };
  }

  @Post(':courseId/members')
  @Roles('teacher', 'superadmin')
  async addMembers(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() body: { studentIds?: unknown }
  ) {
    const course = await this.coursesService.enrollStudentsDirectly(
      req.user!,
      courseId,
      body?.studentIds
    );
    return { course };
  }

  @Delete(':courseId/members/:studentId')
  @Roles('teacher', 'superadmin')
  async removeMember(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Param('studentId') studentId: string
  ) {
    const course = await this.coursesService.removeEnrolledStudent(
      req.user!,
      courseId,
      studentId
    );
    return { course };
  }

  @Post(':courseId/lessons/:lessonId/complete')
  @Roles('student', 'parent', 'teacher', 'superadmin')
  async toggleLessonCompletion(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Param('lessonId') lessonId: string,
    @Body() body: { studentId?: unknown; completed?: unknown }
  ) {
    const course = await this.coursesService.toggleLessonCompletion(
      req.user!,
      courseId,
      lessonId,
      body || {}
    );
    return { course };
  }

  @Post(':courseId/sessions')
  @Roles('teacher', 'superadmin')
  async createSession(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() body: Record<string, unknown>
  ) {
    const course = await this.coursesService.createSession(req.user!, courseId, body || {});
    return { course };
  }

  @Patch(':courseId/sessions/:sessionId/attendance')
  @Roles('teacher', 'superadmin')
  async updateAttendance(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Param('sessionId') sessionId: string,
    @Body() body: { attendance?: unknown }
  ) {
    const course = await this.coursesService.updateSessionAttendance(
      req.user!,
      courseId,
      sessionId,
      body?.attendance
    );
    return { course };
  }

  @Delete(':courseId/sessions/:sessionId')
  @Roles('teacher', 'superadmin')
  async deleteSession(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Param('sessionId') sessionId: string
  ) {
    const course = await this.coursesService.deleteSession(req.user!, courseId, sessionId);
    return { course };
  }

  @Post(':courseId/announcements')
  @Roles('teacher', 'superadmin')
  async createAnnouncement(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body() body: { text?: unknown; pinned?: unknown; broadcastToGroup?: unknown }
  ) {
    const course = await this.coursesService.addAnnouncement(req.user!, courseId, body || {});
    return { course };
  }

  @Post(':courseId/progress-report/:studentId')
  @Roles('teacher', 'superadmin')
  async sendProgressReport(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Param('studentId') studentId: string,
    @Body() body: { teacherNote?: unknown }
  ) {
    return this.coursesService.sendParentProgressReport(
      req.user!,
      courseId,
      studentId,
      body?.teacherNote
    );
  }
}
