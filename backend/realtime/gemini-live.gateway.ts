/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type http from 'http';
import { Inject } from '@nestjs/common';
import { OnGatewayConnection, WebSocketGateway } from '@nestjs/websockets';
import type { WebSocket } from 'ws';
import { GeminiService } from '../gemini/gemini.service.ts';

/**
 * NestJS WebSocket Gateway for Gemini Live Voice conversation (`/ws/live`).
 */
@WebSocketGateway({ path: '/ws/live' })
export class GeminiLiveGateway implements OnGatewayConnection {
  constructor(
    @Inject(GeminiService) private readonly geminiService: GeminiService
  ) {}

  async handleConnection(
    clientWs: WebSocket,
    request?: http.IncomingMessage
  ): Promise<void> {
    const parsedReqUrl = new URL(
      request?.url || '',
      `http://${request?.headers?.host || 'localhost'}`
    );
    const langParam = parsedReqUrl.searchParams.get('lang') || 'uz';
    console.log(
      `[NestJS Live Gateway] Client connected to Notiq-Kids Live Voice WebSocket (lang=${langParam})`
    );

    try {
      const liveSession = await this.geminiService.createLiveSession(
        {
          onmessage: (message) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({
                  inputTranscript: content.inputTranscription.text,
                })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({
                  outputTranscript: content.outputTranscription.text,
                })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err) => {
            console.error('[NestJS Live Gateway] Session Error:', err);
            clientWs.send(
              JSON.stringify({ error: err?.message || 'Live session error' })
            );
          },
          onclose: () => {
            clientWs.send(JSON.stringify({ closed: true }));
          },
        },
        langParam
      );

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
      console.error(
        '[NestJS Live Gateway] Failed to initialize live voice session:',
        err
      );
      clientWs.send(
        JSON.stringify({
          error:
            err?.message ||
            'Jonli ovozli sessiyani ishga tushirib bo‘lmadi',
        })
      );
    }
  }
}
