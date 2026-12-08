'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  GraduationCap,
  Heart,
  Mic,
  Music,
  Puzzle,
  Sparkles,
  Star,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react';
import type { GroupAudienceType, GroupAvatarColor } from '../types';
import type { AppLanguage } from '../i18n';

export const GROUP_AVATAR_COLORS: GroupAvatarColor[] = [
  'indigo',
  'emerald',
  'amber',
  'rose',
  'sky',
  'violet',
  'teal',
  'orange',
];

export const GROUP_AVATAR_PALETTE: Record<
  GroupAvatarColor,
  {
    tileBg: string;
    swatchBg: string;
    ringClass: string;
    accentBar: string;
  }
> = {
  indigo: {
    tileBg: 'bg-indigo-600 border-indigo-700/25 text-white',
    swatchBg: 'bg-indigo-600',
    ringClass: 'ring-indigo-300',
    accentBar: 'bg-indigo-600',
  },
  emerald: {
    tileBg: 'bg-emerald-600 border-emerald-700/25 text-white',
    swatchBg: 'bg-emerald-600',
    ringClass: 'ring-emerald-300',
    accentBar: 'bg-emerald-500',
  },
  amber: {
    tileBg: 'bg-amber-500 border-amber-600/25 text-white',
    swatchBg: 'bg-amber-500',
    ringClass: 'ring-amber-300',
    accentBar: 'bg-amber-500',
  },
  rose: {
    tileBg: 'bg-rose-600 border-rose-700/25 text-white',
    swatchBg: 'bg-rose-600',
    ringClass: 'ring-rose-300',
    accentBar: 'bg-rose-600',
  },
  sky: {
    tileBg: 'bg-sky-600 border-sky-700/25 text-white',
    swatchBg: 'bg-sky-600',
    ringClass: 'ring-sky-300',
    accentBar: 'bg-sky-600',
  },
  violet: {
    tileBg: 'bg-violet-600 border-violet-700/25 text-white',
    swatchBg: 'bg-violet-600',
    ringClass: 'ring-violet-300',
    accentBar: 'bg-violet-600',
  },
  teal: {
    tileBg: 'bg-teal-600 border-teal-700/25 text-white',
    swatchBg: 'bg-teal-600',
    ringClass: 'ring-teal-300',
    accentBar: 'bg-teal-600',
  },
  orange: {
    tileBg: 'bg-orange-500 border-orange-600/25 text-white',
    swatchBg: 'bg-orange-500',
    ringClass: 'ring-orange-300',
    accentBar: 'bg-orange-500',
  },
};

export interface GroupVectorIconOption {
  token: string;
  Icon: React.ComponentType<{ className?: string }>;
}

export const GROUP_VECTOR_ICONS: GroupVectorIconOption[] = [
  { token: 'icon:users', Icon: Users },
  { token: 'icon:mic', Icon: Mic },
  { token: 'icon:book', Icon: BookOpen },
  { token: 'icon:sparkles', Icon: Sparkles },
  { token: 'icon:star', Icon: Star },
  { token: 'icon:trophy', Icon: Trophy },
  { token: 'icon:music', Icon: Music },
  { token: 'icon:heart', Icon: Heart },
  { token: 'icon:puzzle', Icon: Puzzle },
  { token: 'icon:graduation', Icon: GraduationCap },
];

const VECTOR_ICON_MAP = new Map(GROUP_VECTOR_ICONS.map((item) => [item.token, item.Icon]));

export const GROUP_EMOJI_OPTIONS = [
  '🌟',
  '🗣️',
  '🎯',
  '🌈',
  '📚',
  '🦁',
  '🦉',
  '👨‍👩‍👧',
  '💬',
  '🚀',
  '🎨',
  '👥',
];

export function resolveAutoGroupColor(
  seed: string,
  audienceType?: GroupAudienceType
): GroupAvatarColor {
  const clean = (seed || '').trim();
  if (!clean) {
    if (audienceType === 'students') return 'emerald';
    if (audienceType === 'parents') return 'indigo';
    return 'amber';
  }
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return GROUP_AVATAR_COLORS[hash % GROUP_AVATAR_COLORS.length];
}

export function getGroupInitials(name: string): string {
  const cleaned = (name || '')
    .replace(/[‘’'`"]/g, '')
    .trim();
  if (!cleaned) return 'GR';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function generateAutoGroupAvatar(
  name: string,
  audienceType: GroupAudienceType,
  nonce: number = 0
): { avatarEmoji: string; avatarColor: GroupAvatarColor } {
  const seed = `${name.trim() || audienceType}-${nonce}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 37 + seed.charCodeAt(i)) >>> 0;
  }
  const color = GROUP_AVATAR_COLORS[(hash + nonce) % GROUP_AVATAR_COLORS.length];

  // Cycle cleanly between Monogram initials and curated vector icons for variety
  const candidates = [
    'initials',
    'icon:sparkles',
    'icon:mic',
    'icon:book',
    'icon:star',
    'icon:users',
    'icon:trophy',
    'icon:graduation',
  ];
  const avatarEmoji =
    nonce === 0 ? 'initials' : candidates[(hash + nonce) % candidates.length];

  return { avatarEmoji, avatarColor: color };
}

/* ==================== GROUP AVATAR DISPLAY ==================== */

interface GroupAvatarProps {
  name: string;
  avatarEmoji?: string;
  avatarColor?: GroupAvatarColor;
  audienceType?: GroupAudienceType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GroupAvatar: React.FC<GroupAvatarProps> = ({
  name,
  avatarEmoji,
  avatarColor,
  audienceType,
  size = 'md',
  className = '',
}) => {
  const resolvedColor = avatarColor || resolveAutoGroupColor(name, audienceType);
  const palette = GROUP_AVATAR_PALETTE[resolvedColor] || GROUP_AVATAR_PALETTE.indigo;
  const token = (avatarEmoji || 'initials').trim();

  const sizeClasses =
    size === 'sm'
      ? 'w-8 h-8 rounded-xl text-xs'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl text-lg'
        : 'w-10 h-10 rounded-2xl text-sm';

  const iconSizeClasses =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  const emojiSizeClasses =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  const VectorIcon = VECTOR_ICON_MAP.get(token);

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 border shadow-2xs select-none font-display font-extrabold tracking-tight ${palette.tileBg} ${sizeClasses} ${className}`}
      aria-hidden="true"
    >
      {token === 'initials' ? (
        <span>{getGroupInitials(name)}</span>
      ) : VectorIcon ? (
        <VectorIcon className={iconSizeClasses} />
      ) : (
        <span className={`${emojiSizeClasses} leading-none`}>{token}</span>
      )}
    </div>
  );
};

/* ==================== GROUP AVATAR PICKER ==================== */

const PICKER_COPY: Record<
  AppLanguage,
  {
    sectionTitle: string;
    autoBtn: string;
    colorLabel: string;
    modeInitials: string;
    modeIcons: string;
    modeEmojis: string;
    initialsHint: string;
    previewSubtitle: string;
  }
> = {
  uz: {
    sectionTitle: 'Guruh avatari va rangi',
    autoBtn: 'Avto generatsiya',
    colorLabel: 'Fon rangi',
    modeInitials: 'Harflar',
    modeIcons: 'Ikonkalar',
    modeEmojis: 'Belgilar',
    initialsHint: 'Guruh nomining bosh harflari asosida avtomatik ko‘rinish',
    previewSubtitle: 'Jonli ko‘rinish',
  },
  ru: {
    sectionTitle: 'Аватар и цвет группы',
    autoBtn: 'Авто-подбор',
    colorLabel: 'Цвет фона',
    modeInitials: 'Буквы',
    modeIcons: 'Иконки',
    modeEmojis: 'Эмодзи',
    initialsHint: 'Автоматический монограмм из первых букв названия группы',
    previewSubtitle: 'Предпросмотр',
  },
  en: {
    sectionTitle: 'Group avatar & color',
    autoBtn: 'Auto-generate',
    colorLabel: 'Accent color',
    modeInitials: 'Initials',
    modeIcons: 'Icons',
    modeEmojis: 'Emojis',
    initialsHint: 'Automatically generated monogram from the group name',
    previewSubtitle: 'Live preview',
  },
  kaa: {
    sectionTitle: 'Топар аватары ҳәм реңи',
    autoBtn: 'Авто-таңлаў',
    colorLabel: 'Фон реңи',
    modeInitials: 'Ҳәриплер',
    modeIcons: 'Иконкалар',
    modeEmojis: 'Белгилер',
    initialsHint: 'Топар атының бас ҳәриплеринен автоматлы көринис',
    previewSubtitle: 'Жанлы көринис',
  },
};

interface GroupAvatarPickerProps {
  name: string;
  avatarEmoji: string;
  avatarColor: GroupAvatarColor;
  audienceType: GroupAudienceType;
  lang: AppLanguage;
  onChange: (next: { avatarEmoji: string; avatarColor: GroupAvatarColor }) => void;
}

export const GroupAvatarPicker: React.FC<GroupAvatarPickerProps> = ({
  name,
  avatarEmoji,
  avatarColor,
  audienceType,
  lang,
  onChange,
}) => {
  const c = PICKER_COPY[lang];
  const [autoCounter, setAutoCounter] = useState(1);

  const initialTab = useMemo<'initials' | 'icons' | 'emojis'>(() => {
    if (avatarEmoji === 'initials') return 'initials';
    if (avatarEmoji.startsWith('icon:')) return 'icons';
    return 'emojis';
  }, [avatarEmoji]);

  const [tab, setTab] = useState<'initials' | 'icons' | 'emojis'>(initialTab);

  const handleAutoGenerate = () => {
    const next = generateAutoGroupAvatar(name, audienceType, autoCounter);
    setAutoCounter((n) => n + 1);
    onChange(next);
    setTab(next.avatarEmoji === 'initials' ? 'initials' : 'icons');
  };

  return (
    <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-3">
      {/* Preview Row + One-Click Auto-Generate */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <GroupAvatar
            name={name || 'Guruh'}
            avatarEmoji={avatarEmoji}
            avatarColor={avatarColor}
            audienceType={audienceType}
            size="lg"
          />
          <div className="min-w-0">
            <span className="text-xs font-bold text-slate-900 block truncate">
              {c.sectionTitle}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              {name.trim() || c.previewSubtitle}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAutoGenerate}
          className="h-9 px-3 rounded-xl bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <Wand2 className="w-3.5 h-3.5 text-indigo-600" />
          <span>{c.autoBtn}</span>
        </button>
      </div>

      {/* Color Swatches */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-slate-600 block">{c.colorLabel}</span>
        <div className="flex flex-wrap items-center gap-2">
          {GROUP_AVATAR_COLORS.map((col) => {
            const pal = GROUP_AVATAR_PALETTE[col];
            const active = avatarColor === col;
            return (
              <button
                key={col}
                type="button"
                onClick={() => onChange({ avatarEmoji, avatarColor: col })}
                aria-label={col}
                className={`w-7 h-7 rounded-full ${pal.swatchBg} flex items-center justify-center cursor-pointer transition-transform ${
                  active ? `ring-2 ring-offset-2 ${pal.ringClass} scale-105` : 'hover:scale-105'
                }`}
              >
                {active && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Tabs (Initials | Vector Icons | Emojis) */}
      <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => {
            setTab('initials');
            onChange({ avatarEmoji: 'initials', avatarColor });
          }}
          className={`h-8 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
            tab === 'initials'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {c.modeInitials}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('icons');
            if (!avatarEmoji.startsWith('icon:')) {
              onChange({ avatarEmoji: 'icon:sparkles', avatarColor });
            }
          }}
          className={`h-8 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
            tab === 'icons'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {c.modeIcons}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('emojis');
            if (avatarEmoji === 'initials' || avatarEmoji.startsWith('icon:')) {
              onChange({ avatarEmoji: '🌟', avatarColor });
            }
          }}
          className={`h-8 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
            tab === 'emojis'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {c.modeEmojis}
        </button>
      </div>

      {/* Mode Content */}
      {tab === 'initials' ? (
        <p className="text-[11px] text-slate-500 leading-relaxed">{c.initialsHint}</p>
      ) : tab === 'icons' ? (
        <div className="flex flex-wrap gap-1.5">
          {GROUP_VECTOR_ICONS.map(({ token, Icon }) => {
            const active = avatarEmoji === token;
            return (
              <button
                key={token}
                type="button"
                onClick={() => onChange({ avatarEmoji: token, avatarColor })}
                className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                  active
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-2 ring-indigo-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {GROUP_EMOJI_OPTIONS.map((emoji) => {
            const active = avatarEmoji === emoji;
            return (
              <button
                key={emoji}
                type="button"
                onClick={() => onChange({ avatarEmoji: emoji, avatarColor })}
                className={`w-9 h-9 rounded-xl border text-base flex items-center justify-center cursor-pointer transition-colors ${
                  active
                    ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200'
                    : 'bg-white border-slate-200 hover:bg-slate-100'
                }`}
              >
                {emoji}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
