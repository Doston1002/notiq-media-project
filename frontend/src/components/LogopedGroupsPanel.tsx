'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  CheckCheck,
  GraduationCap,
  Loader2,
  Megaphone,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import type {
  ChatGroupSummary,
  GroupAudienceType,
  GroupGradeLevel,
} from '../types';
import type { AppLanguage } from '../i18n/types';
import { markGroupReadApi, updateChatGroupApi } from '../services/authApi';
import {
  CreateGroupModal,
  getGroupGradeLabel,
  GROUP_GRADE_OPTIONS,
} from './ChatGroupModals';
import { GroupAvatar } from './GroupAvatar';
import {
  computeGroupFilterCounts,
  filterTeacherGroups,
  getGroupEntryLifecycleState,
  GroupActivityFilter,
} from '../utils/groupFilters';

interface LogopedGroupsPanelProps {
  lang: AppLanguage;
  groups: ChatGroupSummary[];
  isLoading: boolean;
  onRefresh: () => Promise<void> | void;
  onGroupUpdated: (updated: ChatGroupSummary) => void;
  onGroupCreated: (created: ChatGroupSummary) => void;
  onOpenGroupChat: (groupId: string) => void;
}

const PANEL_COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    newGroupBtn: string;
    refreshBtn: string;
    searchPlaceholder: string;
    gradeSelectorLabel: string;
    allGrades: string;
    statusLabel: string;
    statusActive: string;
    statusUnread: string;
    statusArchived: string;
    statusAll: string;
    audienceLabel: string;
    audienceAll: string;
    audienceStudents: string;
    audienceParents: string;
    audienceMixed: string;
    resetFilters: string;
    membersUnit: string;
    onlineUnit: string;
    activeStateLabel: string;
    archivedStateLabel: string;
    unreadStateLabel: string;
    announcementLabel: string;
    noMessagesYet: string;
    markReadAction: string;
    archiveAction: string;
    restoreAction: string;
    openChatAction: string;
    noGroupsTitle: string;
    noGroupsBody: string;
    noMatchesTitle: string;
    noMatchesBody: string;
    actionError: string;
  }
> = {
  uz: {
    title: 'O‘quvchi va ota-ona guruhlari',
    subtitle: 'Guruhlarni sinf darajasi va faollik holati bo‘yicha saralab, bir bosishda chatga o‘ting',
    newGroupBtn: 'Yangi guruh',
    refreshBtn: 'Yangilash',
    searchPlaceholder: 'Guruh nomi, tavsif yoki sinf bo‘yicha qidirish...',
    gradeSelectorLabel: 'Sinf darajasi bo‘yicha filtr',
    allGrades: 'Barcha sinflar',
    statusLabel: 'Faollik holati',
    statusActive: 'Faol',
    statusUnread: 'O‘qilmagan',
    statusArchived: 'Arxivlangan',
    statusAll: 'Barchasi',
    audienceLabel: 'Tarkib',
    audienceAll: 'Barchasi',
    audienceStudents: 'Bolalar',
    audienceParents: 'Ota-onalar',
    audienceMixed: 'Aralash',
    resetFilters: 'Filtrlarni tozalash',
    membersUnit: 'a’zo',
    onlineUnit: 'onlayn',
    activeStateLabel: 'Faol',
    archivedStateLabel: 'Arxivlangan',
    unreadStateLabel: 'yangi xabar',
    announcementLabel: 'Faqat e’lonlar',
    noMessagesYet: 'Hali xabarlar yo‘q',
    markReadAction: 'O‘qildi',
    archiveAction: 'Arxivlash',
    restoreAction: 'Faollashtirish',
    openChatAction: 'Chatni ochish',
    noGroupsTitle: 'Hozircha guruhlar yaratilmagan',
    noGroupsBody:
      'Sinf yoki tovush bo‘yicha guruh oching, o‘quvchi va ota-onalarni qo‘shing hamda jonli chatda boshqaring.',
    noMatchesTitle: 'Tanlangan filtrga mos guruh topilmadi',
    noMatchesBody: 'Boshqa sinf darajasi yoki holatni tanlang yoxud filtrlarni tozalang.',
    actionError: 'Amalni bajarishda xatolik yuz berdi.',
  },
  ru: {
    title: 'Группы учеников и родителей',
    subtitle: 'Фильтруйте группы по классам и статусу активности и переходите сразу в чат',
    newGroupBtn: 'Новая группа',
    refreshBtn: 'Обновить',
    searchPlaceholder: 'Поиск по названию, описанию или классу...',
    gradeSelectorLabel: 'Фильтр по классам',
    allGrades: 'Все классы',
    statusLabel: 'Статус активности',
    statusActive: 'Активные',
    statusUnread: 'Непрочитанные',
    statusArchived: 'В архиве',
    statusAll: 'Все',
    audienceLabel: 'Состав',
    audienceAll: 'Все',
    audienceStudents: 'Дети',
    audienceParents: 'Родители',
    audienceMixed: 'Смешанные',
    resetFilters: 'Сбросить фильтры',
    membersUnit: 'участ.',
    onlineUnit: 'в сети',
    activeStateLabel: 'Активна',
    archivedStateLabel: 'В архиве',
    unreadStateLabel: 'новых',
    announcementLabel: 'Только объявления',
    noMessagesYet: 'Сообщений пока нет',
    markReadAction: 'Прочитано',
    archiveAction: 'В архив',
    restoreAction: 'Восстановить',
    openChatAction: 'Открыть чат',
    noGroupsTitle: 'Групп пока нет',
    noGroupsBody:
      'Создайте группу по классу или звуку, пригласите учеников и родителей и общайтесь в реальном времени.',
    noMatchesTitle: 'Нет групп по выбранным фильтрам',
    noMatchesBody: 'Выберите другой класс или статус активности либо сбросьте фильтры.',
    actionError: 'Не удалось выполнить действие.',
  },
  en: {
    title: 'Student & Parent Groups',
    subtitle: 'Filter therapy groups by grade level and activity status, then jump directly into chat',
    newGroupBtn: 'New Group',
    refreshBtn: 'Refresh',
    searchPlaceholder: 'Search by group name, description, or grade...',
    gradeSelectorLabel: 'Filter by grade level',
    allGrades: 'All grades',
    statusLabel: 'Activity status',
    statusActive: 'Active',
    statusUnread: 'Unread',
    statusArchived: 'Archived',
    statusAll: 'All',
    audienceLabel: 'Audience',
    audienceAll: 'All',
    audienceStudents: 'Students',
    audienceParents: 'Parents',
    audienceMixed: 'Mixed',
    resetFilters: 'Reset filters',
    membersUnit: 'members',
    onlineUnit: 'online',
    activeStateLabel: 'Active',
    archivedStateLabel: 'Archived',
    unreadStateLabel: 'unread',
    announcementLabel: 'Announcements only',
    noMessagesYet: 'No messages yet',
    markReadAction: 'Mark read',
    archiveAction: 'Archive',
    restoreAction: 'Restore',
    openChatAction: 'Open chat',
    noGroupsTitle: 'No groups created yet',
    noGroupsBody:
      'Create a grade-level or sound-focus group to coordinate students and parents in real time.',
    noMatchesTitle: 'No groups match your filters',
    noMatchesBody: 'Try choosing another grade level or activity status, or reset filters.',
    actionError: 'Could not complete the action.',
  },
  kaa: {
    title: 'Оқыўшы ҳәм ата-ана топарлары',
    subtitle: 'Топарларды класс дәрежеси ҳәм белсендилик жағдайы бойынша саралап, бир басыўда чатқа өтиң',
    newGroupBtn: 'Жаңа топар',
    refreshBtn: 'Жаңалаў',
    searchPlaceholder: 'Топар аты, сыпатлама ямаса класс бойынша излеў...',
    gradeSelectorLabel: 'Класс дәрежеси бойынша фильтр',
    allGrades: 'Барлық класслар',
    statusLabel: 'Белсендилик жағдайы',
    statusActive: 'Белсенди',
    statusUnread: 'Оқылмаған',
    statusArchived: 'Архивленген',
    statusAll: 'Ҳәммеси',
    audienceLabel: 'Қурам',
    audienceAll: 'Ҳәммеси',
    audienceStudents: 'Балалар',
    audienceParents: 'Ата-аналар',
    audienceMixed: 'Аралас',
    resetFilters: 'Фильтрлерди тазалаў',
    membersUnit: 'ағза',
    onlineUnit: 'онлайн',
    activeStateLabel: 'Белсенди',
    archivedStateLabel: 'Архивленген',
    unreadStateLabel: 'жаңа хабар',
    announcementLabel: 'Тек жәриялаў',
    noMessagesYet: 'Ҳәли хабарлар жоқ',
    markReadAction: 'Оқылды',
    archiveAction: 'Архивлеў',
    restoreAction: 'Белсендириў',
    openChatAction: 'Чатты ашыў',
    noGroupsTitle: 'Ҳәзирше топарлар жаратылмаған',
    noGroupsBody:
      'Класс ямаса сес бойынша топар ашың, оқыўшы ҳәм ата-аналарды қосып жанлы чатта басқарың.',
    noMatchesTitle: 'Таңланған фильтрге сәйкес топар табылмады',
    noMatchesBody: 'Басқа класс дәрежесин ямаса жағдайды таңлаң яки фильтрлерди тазалаң.',
    actionError: 'Әмелди орынлаўда қәтелик жүз берди.',
  },
};

function formatClock(iso?: string | null): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const LogopedGroupsPanel: React.FC<LogopedGroupsPanelProps> = ({
  lang,
  groups,
  isLoading,
  onRefresh,
  onGroupUpdated,
  onGroupCreated,
  onOpenGroupChat,
}) => {
  const c = PANEL_COPY[lang];

  const [searchQuery, setSearchQuery] = useState('');
  const [activityFilter, setActivityFilter] = useState<GroupActivityFilter>('active');
  const [gradeFilter, setGradeFilter] = useState<'all' | GroupGradeLevel>('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | GroupAudienceType>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [busyActionKey, setBusyActionKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const counts = useMemo(
    () => computeGroupFilterCounts(groups, activityFilter),
    [groups, activityFilter]
  );

  const filteredGroups = useMemo(
    () =>
      filterTeacherGroups(
        groups,
        {
          searchQuery,
          activityFilter,
          gradeFilter,
          audienceFilter,
          isTeacherLike: true,
        },
        lang
      ),
    [groups, searchQuery, activityFilter, gradeFilter, audienceFilter, lang]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activityFilter !== 'active' ||
    gradeFilter !== 'all' ||
    audienceFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setActivityFilter('active');
    setGradeFilter('all');
    setAudienceFilter('all');
  };

  const getAudienceLabel = (aud: GroupAudienceType) => {
    if (aud === 'students') return c.audienceStudents;
    if (aud === 'parents') return c.audienceParents;
    return c.audienceMixed;
  };

  const handleQuickToggleArchive = async (
    e: React.MouseEvent,
    group: ChatGroupSummary
  ) => {
    e.stopPropagation();
    const key = `archive:${group.id}`;
    setBusyActionKey(key);
    setActionError(null);
    try {
      const updated = await updateChatGroupApi(group.id, {
        isArchived: !group.isArchived,
      });
      onGroupUpdated(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : c.actionError);
    } finally {
      setBusyActionKey(null);
    }
  };

  const handleQuickMarkRead = async (
    e: React.MouseEvent,
    group: ChatGroupSummary
  ) => {
    e.stopPropagation();
    const key = `read:${group.id}`;
    setBusyActionKey(key);
    setActionError(null);
    try {
      await markGroupReadApi(group.id);
      onGroupUpdated({ ...group, unreadCount: 0 });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : c.actionError);
    } finally {
      setBusyActionKey(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
              {c.title}
            </h3>
            <p className="text-xs text-slate-500">{c.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onRefresh()}
              disabled={isLoading}
              className="h-10 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{c.refreshBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="h-10 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{c.newGroupBtn}</span>
            </button>
          </div>
        </div>

        {/* Filter Panel: Search + Activity Status + Grade Tag Selector + Audience */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5">
          {/* Row 1: Search & Activity Status */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-2.5 items-center">
            <div className="relative min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="w-full h-10 pl-9 pr-8 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={c.resetFilters}
                  className="w-6 h-6 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Activity Status Segmented Selector */}
            <div
              className="grid grid-cols-4 gap-1 bg-slate-200/70 p-1 rounded-xl"
              role="group"
              aria-label={c.statusLabel}
            >
              {(
                [
                  { key: 'active', label: c.statusActive, count: counts.status.active },
                  { key: 'unread', label: c.statusUnread, count: counts.status.unread },
                  { key: 'archived', label: c.statusArchived, count: counts.status.archived },
                  { key: 'all', label: c.statusAll, count: counts.status.all },
                ] as const
              ).map((opt) => {
                const active = activityFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setActivityFilter(opt.key)}
                    className={`h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                      active
                        ? opt.key === 'unread'
                          ? 'bg-white text-rose-700 shadow-2xs'
                          : opt.key === 'active'
                            ? 'bg-white text-emerald-700 shadow-2xs'
                            : 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label} ({opt.count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Grade Tag Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                <span>{c.gradeSelectorLabel}</span>
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 whitespace-nowrap cursor-pointer"
                >
                  {c.resetFilters}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label={c.gradeSelectorLabel}>
              <button
                type="button"
                onClick={() => setGradeFilter('all')}
                className={`h-8 px-3 rounded-xl border text-xs font-bold whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                  gradeFilter === 'all'
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {c.allGrades} ({counts.grade.all})
              </button>

              {GROUP_GRADE_OPTIONS.map((gOpt) => {
                const active = gradeFilter === gOpt;
                const count = counts.grade[gOpt] || 0;
                return (
                  <button
                    key={gOpt}
                    type="button"
                    onClick={() => setGradeFilter(gOpt)}
                    className={`h-8 px-3 rounded-xl border text-xs font-bold whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {getGroupGradeLabel(gOpt, lang)} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Audience Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
            <span className="text-[11px] font-bold text-slate-600">{c.audienceLabel}</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: 'all', label: c.audienceAll, count: counts.audience.all },
                  { key: 'students', label: c.audienceStudents, count: counts.audience.students },
                  { key: 'parents', label: c.audienceParents, count: counts.audience.parents },
                  { key: 'mixed', label: c.audienceMixed, count: counts.audience.mixed },
                ] as const
              ).map((item) => {
                const active = audienceFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setAudienceFilter(item.key)}
                    className={`h-7 px-2.5 rounded-lg border text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                      active
                        ? item.key === 'students'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : item.key === 'parents'
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                            : item.key === 'mixed'
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {item.label} ({item.count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {actionError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-center justify-between gap-2">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-rose-700 hover:text-rose-900 font-bold cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {/* Group Entries List */}
        {isLoading && groups.length === 0 ? (
          <div className="py-12 flex items-center justify-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : groups.length === 0 ? (
          <div className="py-10 px-4 text-center space-y-3 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <Users className="w-9 h-9 text-slate-300 mx-auto" />
            <div className="space-y-1 max-w-md mx-auto">
              <p className="text-sm font-bold text-slate-800">{c.noGroupsTitle}</p>
              <p className="text-xs text-slate-500 leading-relaxed">{c.noGroupsBody}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{c.newGroupBtn}</span>
            </button>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="py-10 px-4 text-center space-y-3 border border-slate-200 rounded-2xl bg-slate-50/50">
            <Search className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="space-y-1 max-w-md mx-auto">
              <p className="text-sm font-bold text-slate-800">{c.noMatchesTitle}</p>
              <p className="text-xs text-slate-500 leading-relaxed">{c.noMatchesBody}</p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-indigo-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{c.resetFilters}</span>
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 divide-y divide-slate-200/80 overflow-hidden bg-white">
            {filteredGroups.map((group) => {
              const lifecycle = getGroupEntryLifecycleState(group);
              const isUnread = lifecycle === 'unread';
              const isArchived = lifecycle === 'archived';
              const audienceTone =
                group.audienceType === 'students'
                  ? 'text-emerald-700'
                  : group.audienceType === 'parents'
                    ? 'text-indigo-700'
                    : 'text-amber-800';
              const isArchiving = busyActionKey === `archive:${group.id}`;
              const isMarkingRead = busyActionKey === `read:${group.id}`;

              return (
                <div
                  key={group.id}
                  onClick={() => onOpenGroupChat(group.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenGroupChat(group.id);
                    }
                  }}
                  className={`p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isArchived
                      ? 'bg-slate-50/80 hover:bg-slate-100/75'
                      : isUnread
                        ? 'bg-rose-50/35 hover:bg-rose-50/65'
                        : 'bg-white hover:bg-slate-50/80'
                  }`}
                >
                  {/* Left: Avatar + Name + Clean Unboxed State & Grade Metadata */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={isArchived ? 'opacity-65' : ''}>
                      <GroupAvatar
                        name={group.name}
                        avatarEmoji={group.avatarEmoji}
                        avatarColor={group.avatarColor}
                        audienceType={group.audienceType}
                        size="md"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <h4
                          className={`text-sm truncate ${
                            isArchived
                              ? 'font-bold text-slate-600'
                              : isUnread
                                ? 'font-extrabold text-slate-950'
                                : 'font-bold text-slate-900'
                          }`}
                        >
                          {group.name}
                        </h4>
                        {group.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold shrink-0 tabular-nums">
                            {group.unreadCount}
                          </span>
                        )}
                        {group.lastMessageAt && (
                          <span className="text-[11px] text-slate-400 shrink-0 tabular-nums ml-auto sm:ml-0">
                            {formatClock(group.lastMessageAt)}
                          </span>
                        )}
                      </div>

                      {/* Clean Unboxed Metadata Line (Status · Grade · Audience · Members) */}
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 tabular-nums">
                        <span
                          className={`font-bold ${
                            isArchived ? 'text-slate-600' : 'text-emerald-700'
                          }`}
                        >
                          {isArchived ? c.archivedStateLabel : c.activeStateLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-700">
                          {getGroupGradeLabel(group.grade, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${audienceTone}`}>
                          {getAudienceLabel(group.audienceType)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {group.memberCount} {c.membersUnit}
                        </span>
                        {!isArchived && group.onlineCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-600 font-semibold">
                              {group.onlineCount} {c.onlineUnit}
                            </span>
                          </>
                        )}
                        {!isArchived && group.onlyAdminsCanPost && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                              <Megaphone className="w-3 h-3 shrink-0" />
                              <span>{c.announcementLabel}</span>
                            </span>
                          </>
                        )}
                      </div>

                      <p
                        className={`text-xs truncate ${
                          isUnread ? 'text-slate-800 font-semibold' : 'text-slate-500'
                        }`}
                      >
                        {group.lastMessageText || group.description || c.noMessagesYet}
                      </p>
                    </div>
                  </div>

                  {/* Right: Inline Quick Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 sm:pl-2">
                    {group.unreadCount > 0 && (
                      <button
                        type="button"
                        disabled={isMarkingRead}
                        onClick={(e) => handleQuickMarkRead(e, group)}
                        title={c.markReadAction}
                        className="h-9 px-2.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50"
                      >
                        {isMarkingRead ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCheck className="w-3.5 h-3.5" />
                        )}
                        <span>{c.markReadAction}</span>
                      </button>
                    )}

                    {group.isAdmin && (
                      <button
                        type="button"
                        disabled={isArchiving}
                        onClick={(e) => handleQuickToggleArchive(e, group)}
                        title={isArchived ? c.restoreAction : c.archiveAction}
                        className={`h-9 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50 ${
                          isArchived
                            ? 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                            : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isArchiving ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isArchived ? (
                          <ArchiveRestore className="w-3.5 h-3.5" />
                        ) : (
                          <Archive className="w-3.5 h-3.5" />
                        )}
                        <span>{isArchived ? c.restoreAction : c.archiveAction}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenGroupChat(group.id);
                      }}
                      className="h-9 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{c.openChatAction}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CreateGroupModal
        isOpen={showCreateModal}
        lang={lang}
        onClose={() => setShowCreateModal(false)}
        onCreated={(created) => {
          onGroupCreated(created);
          setActivityFilter('active');
        }}
      />
    </div>
  );
};
