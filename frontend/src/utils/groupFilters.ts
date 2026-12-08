/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  ChatGroupSummary,
  GroupAudienceType,
  GroupGradeLevel,
} from '../types';
import type { AppLanguage } from '../i18n/types';
import { getGroupGradeLabel, GROUP_GRADE_OPTIONS } from '../components/ChatGroupModals';

export type GroupActivityFilter = 'active' | 'unread' | 'archived' | 'all';

export interface GroupFilterCriteria {
  searchQuery: string;
  activityFilter: GroupActivityFilter;
  gradeFilter: 'all' | GroupGradeLevel;
  audienceFilter: 'all' | GroupAudienceType;
  isTeacherLike: boolean;
  nonTeacherUnreadOnly?: boolean;
}

export interface GroupFilterCounts {
  status: {
    active: number;
    unread: number;
    archived: number;
    all: number;
  };
  grade: Record<'all' | GroupGradeLevel, number>;
  audience: {
    all: number;
    students: number;
    parents: number;
    mixed: number;
  };
  totalUnread: number;
}

export type GroupEntryLifecycleState = 'archived' | 'unread' | 'active';

export function getGroupEntryLifecycleState(group: ChatGroupSummary): GroupEntryLifecycleState {
  if (group.isArchived) return 'archived';
  if ((group.unreadCount || 0) > 0) return 'unread';
  return 'active';
}

export function normalizeGroupGradeValue(grade?: GroupGradeLevel): GroupGradeLevel {
  return grade && GROUP_GRADE_OPTIONS.includes(grade) ? grade : 'mixed';
}

export function computeGroupFilterCounts(
  groups: ChatGroupSummary[],
  activeActivityFilter?: GroupActivityFilter
): GroupFilterCounts {
  let active = 0;
  let archived = 0;
  let unread = 0;
  let totalUnread = 0;

  let students = 0;
  let parents = 0;
  let mixedAudience = 0;

  const grade: Record<'all' | GroupGradeLevel, number> = {
    all: 0,
    preschool: 0,
    '1-sinf': 0,
    '2-sinf': 0,
    '3-sinf': 0,
    '4-sinf': 0,
    mixed: 0,
  };

  for (const g of groups) {
    const isArch = Boolean(g.isArchived);
    if (isArch) archived += 1;
    else active += 1;

    const uCount = g.unreadCount || 0;
    if (uCount > 0) unread += 1;
    totalUnread += uCount;

    if (g.audienceType === 'students') students += 1;
    else if (g.audienceType === 'parents') parents += 1;
    else mixedAudience += 1;

    // Count grade distribution within the currently selected activity scope (or all if omitted)
    const matchesScope =
      !activeActivityFilter ||
      activeActivityFilter === 'all' ||
      (activeActivityFilter === 'active' && !isArch) ||
      (activeActivityFilter === 'archived' && isArch) ||
      (activeActivityFilter === 'unread' && uCount > 0);

    if (matchesScope) {
      grade.all += 1;
      const gKey = normalizeGroupGradeValue(g.grade);
      grade[gKey] += 1;
    }
  }

  return {
    status: {
      active,
      unread,
      archived,
      all: groups.length,
    },
    grade,
    audience: {
      all: groups.length,
      students,
      parents,
      mixed: mixedAudience,
    },
    totalUnread,
  };
}

export function filterTeacherGroups(
  groups: ChatGroupSummary[],
  criteria: GroupFilterCriteria,
  lang: AppLanguage
): ChatGroupSummary[] {
  const q = criteria.searchQuery.trim().toLowerCase();

  return groups.filter((g) => {
    if (criteria.isTeacherLike) {
      if (criteria.activityFilter === 'active' && g.isArchived) return false;
      if (criteria.activityFilter === 'archived' && !g.isArchived) return false;
      if (criteria.activityFilter === 'unread' && (g.unreadCount || 0) === 0) return false;
      if (
        criteria.gradeFilter !== 'all' &&
        normalizeGroupGradeValue(g.grade) !== criteria.gradeFilter
      ) {
        return false;
      }
      if (criteria.audienceFilter !== 'all' && g.audienceType !== criteria.audienceFilter) {
        return false;
      }
    } else if (criteria.nonTeacherUnreadOnly && (g.unreadCount || 0) === 0) {
      return false;
    }

    if (!q) return true;

    const gradeText = getGroupGradeLabel(g.grade, lang).toLowerCase();
    return (
      g.name.toLowerCase().includes(q) ||
      (g.description || '').toLowerCase().includes(q) ||
      gradeText.includes(q) ||
      (g.lastMessageText || '').toLowerCase().includes(q)
    );
  });
}
