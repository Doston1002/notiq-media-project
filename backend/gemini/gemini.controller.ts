/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Post,
} from '@nestjs/common';
import { GeminiService } from './gemini.service.ts';
import { toGeminiHttpException } from './gemini-error.util.ts';

@Controller()
export class GeminiController {
  constructor(@Inject(GeminiService) private readonly geminiService: GeminiService) {}

  @Get('health')
  health() {
    return this.geminiService.getHealth();
  }

  @Post('gemini/tts')
  async tts(@Body() body: Record<string, any>) {
    try {
      return await this.geminiService.synthesizeUzbekTts(body);
    } catch (error: any) {
      console.error('Gemini Uzbek TTS error:', error);
      throw toGeminiHttpException(error, body?.lang, body?.locale);
    }
  }

  @Post('gemini/mastery-congrats')
  async masteryCongrats(@Body() body: Record<string, any>) {
    try {
      return await this.geminiService.generateMasteryCongrats(body);
    } catch (error: any) {
      console.error('Gemini mastery congratulation error:', error);
      throw toGeminiHttpException(error, body?.lang, body?.locale);
    }
  }

  @Post('gemini/transcribe')
  async transcribe(@Body() body: Record<string, any>) {
    try {
      return await this.geminiService.transcribeAudio(body);
    } catch (error: any) {
      console.error('Audio transcription error:', error);
      throw toGeminiHttpException(error, body?.lang, body?.locale);
    }
  }

  @Post('gemini/evaluate-pronunciation')
  async evaluatePronunciation(@Body() body: Record<string, any>) {
    try {
      return await this.geminiService.evaluatePronunciation(body);
    } catch (error: any) {
      console.error('Pronunciation evaluation error:', error);
      throw toGeminiHttpException(error, body?.lang, body?.locale);
    }
  }

  @Post('gemini/chat')
  async chat(@Body() body: Record<string, any>) {
    try {
      return await this.geminiService.chat(body);
    } catch (error: any) {
      console.error('Gemini chat error:', error);
      throw toGeminiHttpException(error, body?.lang, body?.locale);
    }
  }

  @Post('gemini/personal-plan')
  async personalPlan(@Body() body: Record<string, any>) {
    try {
      return await this.geminiService.generatePersonalPlan14Day(body || {});
    } catch (error: any) {
      console.error('Gemini personal plan error:', error);
      throw toGeminiHttpException(error, body?.lang, body?.locale);
    }
  }
}

