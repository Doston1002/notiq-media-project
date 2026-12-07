/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

'use client';

import React from 'react';
import { AppLanguage } from '../i18n/types';

interface PresenceLabels {
  online: string;
  offline: string;
  activeNow: string;
  justNow: string;
  minAgo: (n: number) => string;
  todayAt: (time: string) => string;
  noActivity: string;
}

const PRESENCE_COPY: Record<AppLanguage, PresenceLabels> = {
  uz: {
    online: 'Onlayn',
    offline: 'Oflayn',
    activeNow: 'Hozir ilovada',
    justNow: 'Hozirgina',
    minAgo: (n) => `${n} daq oldin`,
    todayAt: (time) => `Bugun, ${time}`,
    noActivity: 'Faollik yo‘q',
  },
  ru: {
    online: 'Онлайн',
    offline: 'Офлайн',
    activeNow: 'Сейчас в сети',
    justNow: 'Только что',
    minAgo: (n) => `${n} мин назад`,
    todayAt: (time) => `Сегодня, ${time}`,
    noActivity: 'Нет активности',
  },
  en: {
    online: 'Online',
    offline: 'Offline',
    activeNow: 'Active now',
    justNow: 'Just now',
    minAgo: (n) => `${n}m ago`,
    todayAt: (time) => `Today, ${time}`,
    noActivity: 'No activity yet',
  },
  kaa: {
    online: 'Онлайн',
    offline: 'Офлайн',
    activeNow: 'Ҳәзир тармақта',
    justNow: 'Ҳәзиргина',
    minAgo: (n) => `${n} мин алдын`,
    todayAt: (time) => `Бүгин, ${time}`,
    noActivity: 'Белсендилик жоқ',
  },
};

export function formatLastSeenLabel(
  iso: string | null | undefined,
  lang: AppLanguage = 'uz'
): string {
  const copy = PRESENCE_COPY[lang] || PRESENCE_COPY.uz;
  if (!iso) return copy.noActivity;

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return copy.noActivity;

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return copy.justNow;

  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 60) return copy.minAgo(diffMin);

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;

  const now = new Date();
  const isToday =
    now.getFullYear() === date.getFullYear() &&
    now.getMonth() === date.getMonth() &&
    now.getDate() === date.getDate();

  if (isToday) {
    return copy.todayAt(timeStr);
  }

  const dd = String(date.getDate()).padStart(2, '0');
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mo}, ${timeStr}`;
}

export const PresenceAvatarDot: React.FC<{
  isOnline: boolean;
  size?: 'sm' | 'md';
  label?: string;
}> = ({ isOnline, size = 'sm', label }) => {
  const dim = size === 'md' ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5';
  return (
    <span
      title={label}
      aria-hidden="true"
      className={`absolute -bottom-0.5 -right-0.5 ${dim} rounded-full ring-2 ring-white flex items-center justify-center ${
        isOnline ? 'bg-emerald-500' : 'bg-slate-400'
      }`}
    >
      {isOnline && (
        <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
      )}
    </span>
  );
};

interface StudentPresenceIndicatorProps {
  isOnline: boolean;
  lastSeenAt?: string | null;
  lang: AppLanguage;
  compact?: boolean;
}

export const StudentPresenceIndicator: React.FC<StudentPresenceIndicatorProps> = ({
  isOnline,
  lastSeenAt,
  lang,
  compact = false,
}) => {
  const copy = PRESENCE_COPY[lang] || PRESENCE_COPY.uz;
  const secondaryText = isOnline
    ? copy.activeNow
    : formatLastSeenLabel(lastSeenAt, lang);

  return (
    <span
      className={`inline-flex items-center gap-1.5 min-w-0 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
      aria-label={`${isOnline ? copy.online : copy.offline} — ${secondaryText}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {isOnline && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            isOnline ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
        />
      </span>
      <span
        className={`font-bold shrink-0 ${
          isOnline ? 'text-emerald-700' : 'text-slate-500'
        }`}
      >
        {isOnline ? copy.online : copy.offline}
      </span>
      <span className="text-slate-300 shrink-0" aria-hidden="true">
        ·
      </span>
      <span className="text-slate-500 font-medium truncate tabular-nums">
        {secondaryText}
      </span>
    </span>
  );
};
