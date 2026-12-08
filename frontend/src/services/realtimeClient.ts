/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Assignment,
  ChatChannel,
  ChatMessageRecord,
  GroupChatMessageRecord,
  HomeworkSubmission,
  StudentActivityEvent,
  UserProgress,
} from '../types';
import { getInMemoryAccessToken } from './authApi';
import { resolveWsUrl } from '../utils/apiBase';

export type RealtimeInboundEvent =
  | {
      type: 'auth:ok';
      userId: string;
      role: string;
      connectedAt: string;
    }
  | {
      type: 'auth:error';
      message: string;
    }
  | {
      type: 'student:activity';
      studentId: string;
      studentName: string;
      activity: StudentActivityEvent;
      progress: Partial<UserProgress> | null;
      progressUpdatedAt: string | null;
    }
  | {
      type: 'student:progress_updated';
      studentId: string;
      studentName: string;
      progress: Partial<UserProgress>;
      updatedAt: string;
    }
  | {
      type: 'student:assignment_updated';
      action: 'created' | 'toggled';
      studentId: string;
      studentName: string;
      assignment: Assignment;
    }
  | {
      type: 'student:homework_submitted' | 'student:homework_reviewed';
      studentId: string;
      studentName: string;
      submission: HomeworkSubmission;
      assignment?: Assignment | null;
    }
  | {
      type: 'student:chat_message';
      studentId: string;
      studentName: string;
      channel: ChatChannel;
      message: ChatMessageRecord;
    }
  | {
      type: 'student:presence';
      studentId: string;
      studentName: string;
      online: boolean;
      timestamp: string;
      lastSeenAt?: string;
    }
  | {
      type: 'group:created';
      groupId: string;
      groupName: string;
      actorId: string;
    }
  | {
      type: 'group:updated';
      groupId: string;
      name?: string;
      description?: string;
      avatarEmoji?: string;
      avatarColor?: string;
      grade?: string;
      isArchived?: boolean;
      onlyAdminsCanPost?: boolean;
      inviteCodeRegenerated?: boolean;
    }
  | {
      type: 'group:member_changed';
      groupId: string;
      action: 'added' | 'removed' | 'left' | 'joined';
      affectedUserIds: string[];
      message?: GroupChatMessageRecord;
    }
  | {
      type: 'group:message';
      groupId: string;
      message: GroupChatMessageRecord;
    }
  | {
      type: 'group:deleted';
      groupId: string;
      groupName?: string;
    }
  | {
      type: 'pong';
      ts: number;
    };

type EventListener = (event: RealtimeInboundEvent) => void;
type ReconnectListener = () => void;

class RealtimeClient {
  private ws: WebSocket | null = null;
  private active = false;
  private hasConnectedOnce = false;
  private reconnectAttempts = 0;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private readonly listeners = new Set<EventListener>();
  private readonly reconnectListeners = new Set<ReconnectListener>();

  connect(): void {
    const token = getInMemoryAccessToken();
    if (!token) return;

    this.active = true;
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.clearTimers();

    const url = resolveWsUrl('/ws/realtime');

    try {
      const socket = new WebSocket(url);
      this.ws = socket;

      socket.onopen = () => {
        const latestToken = getInMemoryAccessToken();
        if (!latestToken) {
          socket.close();
          return;
        }
        socket.send(JSON.stringify({ type: 'auth', token: latestToken }));
        this.startPing(socket);
      };

      socket.onmessage = (evt) => {
        let parsed: RealtimeInboundEvent;
        try {
          parsed = JSON.parse(String(evt.data)) as RealtimeInboundEvent;
        } catch {
          return;
        }

        if (parsed.type === 'auth:ok') {
          const isReconnect = this.hasConnectedOnce;
          this.hasConnectedOnce = true;
          this.reconnectAttempts = 0;
          if (isReconnect) {
            this.reconnectListeners.forEach((cb) => {
              try {
                cb();
              } catch {
                // ignore
              }
            });
          }
        } else if (parsed.type === 'auth:error') {
          this.active = false;
          try {
            socket.close();
          } catch {
            // ignore
          }
          return;
        }

        this.listeners.forEach((listener) => {
          try {
            listener(parsed);
          } catch {
            // ignore listener error
          }
        });
      };

      socket.onclose = () => {
        this.stopPing();
        if (this.ws === socket) {
          this.ws = null;
        }
        if (this.active && getInMemoryAccessToken()) {
          this.scheduleReconnect();
        }
      };

      socket.onerror = () => {
        // onclose handles backoff reconnect
      };
    } catch {
      if (this.active && getInMemoryAccessToken()) {
        this.scheduleReconnect();
      }
    }
  }

  disconnect(): void {
    this.active = false;
    this.hasConnectedOnce = false;
    this.reconnectAttempts = 0;
    this.clearTimers();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }

  subscribe(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  onReconnect(listener: ReconnectListener): () => void {
    this.reconnectListeners.add(listener);
    return () => {
      this.reconnectListeners.delete(listener);
    };
  }

  private startPing(socket: WebSocket): void {
    this.stopPing();
    this.pingTimer = window.setInterval(() => {
      if (socket.readyState === WebSocket.OPEN) {
        try {
          socket.send(JSON.stringify({ type: 'ping' }));
        } catch {
          // ignore
        }
      }
    }, 20_000);
  }

  private stopPing(): void {
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) return;
    const delayMs = Math.min(10_000, 1000 * Math.pow(2, this.reconnectAttempts));
    this.reconnectAttempts = Math.min(this.reconnectAttempts + 1, 5);
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      if (this.active && getInMemoryAccessToken()) {
        this.connect();
      }
    }, delayMs);
  }

  private clearTimers(): void {
    this.stopPing();
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}

export const realtimeClient = new RealtimeClient();
