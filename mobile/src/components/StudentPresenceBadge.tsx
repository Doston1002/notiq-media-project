import React from 'react';
import { View, Text } from 'react-native';

export function formatMobileLastSeen(iso: string | null | undefined): string {
  if (!iso) return 'Faollik yo‘q';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Faollik yo‘q';

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return 'Hozirgina';

  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 60) return `${diffMin} daq oldin`;

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;

  const now = new Date();
  const isToday =
    now.getFullYear() === date.getFullYear() &&
    now.getMonth() === date.getMonth() &&
    now.getDate() === date.getDate();

  if (isToday) return `Bugun, ${timeStr}`;

  const dd = String(date.getDate()).padStart(2, '0');
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mo}, ${timeStr}`;
}

interface StudentPresenceBadgeProps {
  isOnline: boolean;
  lastSeenAt?: string | null;
  inverted?: boolean;
  showLastSeen?: boolean;
}

export const StudentPresenceBadge: React.FC<StudentPresenceBadgeProps> = ({
  isOnline,
  lastSeenAt,
  inverted = false,
  showLastSeen = true,
}) => {
  const statusText = isOnline ? 'Onlayn' : 'Oflayn';
  const secondary = isOnline ? 'Hozir ilovada' : formatMobileLastSeen(lastSeenAt);

  const dotColor = isOnline
    ? inverted
      ? '#6ee7b7'
      : '#10b981'
    : inverted
    ? '#cbd5e1'
    : '#94a3b8';

  const statusColorClass = isOnline
    ? inverted
      ? 'text-emerald-200'
      : 'text-emerald-700'
    : inverted
    ? 'text-white/80'
    : 'text-slate-500';

  const secondaryColorClass = inverted ? 'text-white/75' : 'text-slate-400';

  return (
    <View
      accessibilityLabel={`${statusText} — ${secondary}`}
      className="flex-row items-center gap-1.5 min-w-0"
    >
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: dotColor,
        }}
      />
      <Text numberOfLines={1} className={`text-[11px] font-extrabold ${statusColorClass}`}>
        {statusText}
      </Text>
      {showLastSeen && (
        <Text
          numberOfLines={1}
          style={{ fontVariant: ['tabular-nums'] }}
          className={`text-[11px] font-semibold flex-shrink ${secondaryColorClass}`}
        >
          · {secondary}
        </Text>
      )}
    </View>
  );
};
