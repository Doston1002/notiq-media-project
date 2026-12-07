/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Inject } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
} from '@nestjs/websockets';
import type { WebSocket } from 'ws';
import { DatabaseService } from '../database/database.service.ts';
import { realtimeHub } from './realtime-hub.ts';

/**
 * NestJS WebSocket Gateway for authenticated multi-role real-time events
 * (`/ws/realtime`: student progress, activities, assignments, homework, chat, presence).
 */
@WebSocketGateway({ path: '/ws/realtime' })
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection {
  constructor(
    @Inject(DatabaseService) private readonly databaseService: DatabaseService
  ) {}

  afterInit(): void {
    realtimeHub.attachDatabase(this.databaseService);
  }

  handleConnection(client: WebSocket): void {
    realtimeHub.attachDatabase(this.databaseService);
    realtimeHub.handleConnection(client);
  }
}
