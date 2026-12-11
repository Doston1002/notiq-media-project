/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type http from 'http';
import { Inject } from '@nestjs/common';
import { OnGatewayConnection, WebSocketGateway } from '@nestjs/websockets';
import type { WebSocket } from 'ws';
import { GeminiService } from '../gemini/gemini.service.ts';
import { classifyGeminiError } from '../gemini/gemini-error.util.ts';
import { resolveAppLanguage } from '../gemini/multilang-speech.util.ts';

/**
 * NestJS WebSocket Gateway for Gemini Live Voice conversation (`/ws/live`).
 */
@WebSocketGateway({ path: '/ws/live' })
export class GeminiLiveGateway implements OnGatewayConnection {
  constructor(
    @Inject(GeminiService) private readonly geminiService: GeminiService
  ) {}

  private safeSend(clientWs: WebSocket, payload: Record<string, unknown>): void {
    if (clientWs.readyState === clientWs.OPEN) {
      clientWs.send(JSON.stringify(payload));
    }
  }

  async handleConnection(
    clientWs: WebSocket,
    request?: http.IncomingMessage
  ): Promise<void> {
    const parsedReqUrl = new URL(
      request?.url || '',
      `http://${request?.headers?.host || 'localhost'}`
    );
    const resolvedLang = resolveAppLanguage(
      parsedReqUrl.searchParams.get('lang') || 'uz'
    );
    console.log(
      `[NestJS Live Gateway] Client connected to Notiq-Kids Live Voice WebSocket (lang=${resolvedLang})`
    );

    try {
      const liveSession = await this.geminiService.createLiveSession(
        {
          onmessage: (message) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              this.safeSend(clientWs, {
                inputTranscript: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              this.safeSend(clientWs, {
                outputTranscript: content.outputTranscription.text,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                this.safeSend(clientWs, { audio: part.inlineData.data });
              }
            }
            if (content?.interrupted) {
              this.safeSend(clientWs, { interrupted: true });
            }
          },
          onerror: (err) => {
            const normalized = classifyGeminiError(err, resolvedLang);
            console.error(
              `[NestJS Live Gateway] Session Error (${normalized.code}):`,
              err?.message || err
            );
            this.safeSend(clientWs, {
              error: normalized.error,
              code: normalized.code,
              retryable: normalized.retryable,
            });
          },
          onclose: () => {
            this.safeSend(clientWs, { closed: true });
          },
        },
        resolvedLang
      );

      this.safeSend(clientWs, {
        ready: true,
        lang: resolvedLang,
        model: 'gemini-4-live',
      });

      clientWs.on('message', (rawData) => {
        try {
          const payload = JSON.parse(rawData.toString());
          if (payload.audio) {
            liveSession.sendRealtimeInput({
              audio: {
                data: payload.audio,
                mimeType: 'audio/pcm;rate=16000',
              },
            });
          } else if (payload.text) {
            liveSession.sendRealtimeInput({
              text: payload.text,
            });
          }
        } catch (e) {
          console.error(
            '[NestJS Live Gateway] Failed to parse client message:',
            e
          );
        }
      });

      clientWs.on('close', () => {
        try {
          liveSession.close();
        } catch {
          // ignore close race
        }
      });
    } catch (err: any) {
      const normalized = classifyGeminiError(err, resolvedLang);
      console.error(
        `[NestJS Live Gateway] Failed to initialize live voice session (${normalized.code}):`,
        err?.message || err
      );
      this.safeSend(clientWs, {
        error: normalized.error,
        code: normalized.code,
        retryable: normalized.retryable,
      });
      try {
        clientWs.close();
      } catch {
        // ignore close race
      }
    }
  }
}
