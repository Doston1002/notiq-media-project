/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import fs from 'fs';
import type { Request, Response } from 'express';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/roles.guard.ts';
import { Roles } from '../auth/roles.decorator.ts';
import { ChatMediaService, type UploadedFileLike } from './chat-media.service.ts';
import {
  HARD_UPLOAD_LIMIT_BYTES,
  parseHttpRangeHeader,
  sanitizeContentDispositionFilename,
} from './chat-attachment.util.ts';

@Controller('chat-media')
export class ChatMediaController {
  constructor(@Inject(ChatMediaService) private readonly chatMediaService: ChatMediaService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'teacher', 'parent', 'student')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: HARD_UPLOAD_LIMIT_BYTES,
        files: 1,
      },
    })
  )
  async uploadChatAttachment(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: UploadedFileLike | undefined,
    @Body()
    body: {
      scope?: unknown;
      studentId?: unknown;
      channel?: unknown;
      groupId?: unknown;
      width?: unknown;
      height?: unknown;
      durationSec?: unknown;
    }
  ) {
    if (!file) {
      throw new BadRequestException('Yuklash uchun fayl topilmadi');
    }
    return this.chatMediaService.uploadAttachment(req.user!, file, body || {});
  }

  @Post(':id/sign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'teacher', 'parent', 'student')
  async signMediaUrl(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.chatMediaService.signAccessUrlForRequester(req.user!, id);
  }

  @Get(':id')
  async streamChatAttachment(
    @Param('id') id: string,
    @Query('mt') mediaToken: string | undefined,
    @Query('download') downloadFlag: string | undefined,
    @Req() req: Request,
    @Res() res: Response
  ) {
    const { record, filePath, fileSize } =
      await this.chatMediaService.resolveAuthorizedFileForDownload(
        id,
        req.headers as Record<string, string | string[] | undefined>,
        mediaToken
      );

    const forceDownload = downloadFlag === '1' || downloadFlag === 'true' || record.kind === 'file';
    const dispositionType = forceDownload ? 'attachment' : 'inline';
    const dispositionParam = sanitizeContentDispositionFilename(record.fileName);

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', record.mimeType);
    res.setHeader('Content-Disposition', `${dispositionType}; ${dispositionParam}`);

    const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : undefined;
    const parsedRange = parseHttpRangeHeader(rangeHeader, fileSize);

    if (parsedRange === 'unsatisfiable') {
      res.status(416);
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      res.end();
      return;
    }

    if (parsedRange) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${parsedRange.start}-${parsedRange.end}/${fileSize}`);
      res.setHeader('Content-Length', String(parsedRange.chunkSize));
      const stream = fs.createReadStream(filePath, {
        start: parsedRange.start,
        end: parsedRange.end,
      });
      stream.pipe(res);
      return;
    }

    res.status(200);
    res.setHeader('Content-Length', String(fileSize));
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  }
}
