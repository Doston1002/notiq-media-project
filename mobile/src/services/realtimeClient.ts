import { AppState, AppStateStatus } from 'react-native';
import { MobileRealtimeEvent, RealtimeConnectionState } from '../types';
import { mobileApi } from './apiClient';

type RealtimeListener = (event: MobileRealtimeEvent) => void;
type ReconnectListener = () => void;

class MobileRealtimeClient {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private listeners = new Set<RealtimeListener>();
  private reconnectListeners = new Set<ReconnectListener>();
  private state: RealtimeConnectionState = 'disconnected';
  private hasConnectedOnce = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectAttempts = 0;
  private manualClose = false;
  private appStateSubscription: { remove: () => void } | null = null;

  getState(): RealtimeConnectionState {
    return this.state;
  }

  subscribe(listener: RealtimeListener): () => void {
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

  private emit(event: MobileRealtimeEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch {
        // isolate subscriber errors
      }
    }
  }

  private setState(next: RealtimeConnectionState): void {
    if (this.state === next) return;
    this.state = next;
    this.emit({ type: 'connection:state', state: next });
  }

  private buildWsUrl(): string {
    const httpBase = mobileApi.getBaseUrl().replace(/\/+$/, '');
    const wsBase = httpBase.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
    return `${wsBase}/ws/realtime`;
  }

  connect(token: string): void {
    if (!token) return;
    if (this.token === token && this.ws && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    this.disconnect();
    this.token = token;
    this.manualClose = false;
    this.hasConnectedOnce = false;
    this.reconnectAttempts = 0;
    this.attachAppStateWatcher();
    this.openSocket();
  }

  disconnect(): void {
    this.manualClose = true;
    this.token = null;
    this.hasConnectedOnce = false;
    this.clearTimers();
    this.detachAppStateWatcher();
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        this.ws.onclose = null;
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.setState('disconnected');
  }

  private attachAppStateWatcher(): void {
    if (this.appStateSubscription) return;
    this.appStateSubscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'active' && !this.manualClose && this.token) {
          if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            this.reconnectAttempts = 0;
            this.openSocket();
          }
        }
      }
    );
  }

  private detachAppStateWatcher(): void {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
  }

  private clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private openSocket(): void {
    if (!this.token || this.manualClose) return;
    this.clearTimers();
    this.setState(this.reconnectAttempts > 0 ? 'reconnecting' : 'connecting');

    let ws: WebSocket;
    try {
      ws = new WebSocket(this.buildWsUrl());
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.ws = ws;

    ws.onopen = () => {
      if (this.ws !== ws || !this.token) return;
      try {
        ws.send(JSON.stringify({ type: 'auth', token: this.token }));
      } catch {
        // handled by close
      }
    };

    ws.onmessage = (evt) => {
      if (this.ws !== ws) return;
      let msg: any;
      try {
        msg = JSON.parse(String(evt.data));
      } catch {
        return;
      }

      if (msg?.type === 'auth:ok') {
        const isReconnect = this.hasConnectedOnce;
        this.hasConnectedOnce = true;
        this.reconnectAttempts = 0;
        this.setState('connected');
        this.startHeartbeat();
        if (isReconnect) {
          this.reconnectListeners.forEach((cb) => {
            try {
              cb();
            } catch {
              // ignore
            }
          });
        }
        return;
      }

      if (msg?.type === 'auth:error') {
        this.manualClose = true;
        this.setState('disconnected');
        return;
      }

      if (msg?.type === 'pong') {
        return;
      }

      if (
        msg?.type === 'student:activity' ||
        msg?.type === 'student:progress_updated' ||
        msg?.type === 'student:assignment_updated' ||
        msg?.type === 'student:homework_submitted' ||
        msg?.type === 'student:homework_reviewed' ||
        msg?.type === 'student:chat_message' ||
        msg?.type === 'student:presence'
      ) {
        this.emit(msg as MobileRealtimeEvent);
      }
    };

    ws.onerror = () => {
      // onclose handles reconnect
    };

    ws.onclose = () => {
      if (this.ws === ws) {
        this.ws = null;
      }
      this.clearTimers();
      if (!this.manualClose && this.token) {
        this.scheduleReconnect();
      } else {
        this.setState('disconnected');
      }
    };
  }

  private startHeartbeat(): void {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify({ type: 'ping' }));
        } catch {
          // ignore
        }
      }
    }, 20_000);
  }

  private scheduleReconnect(): void {
    if (this.manualClose || !this.token) return;
    this.setState('reconnecting');
    const delay = Math.min(15_000, 1_500 * Math.pow(1.7, this.reconnectAttempts));
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      this.openSocket();
    }, delay);
  }
}

export const mobileRealtime = new MobileRealtimeClient();
