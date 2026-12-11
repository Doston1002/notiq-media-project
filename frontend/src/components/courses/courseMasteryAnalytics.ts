import type { AppLanguage } from '../../i18n/types';
import type { StudentActivityEvent, StudentProfile } from '../../types';
import type {
  CourseDetailView,
  CourseEnrollmentMemberView,
  CourseModuleRecord,
} from '../../services/coursesApi';

export type MasteryTierKey = 'mastered' | 'inProgress' | 'needsSupport';
export type DateRangePreset = '7d' | '30d' | '90d' | 'all' | 'custom';

export interface AnalyticsFilterState {
  grade: string; // 'ALL' or e.g. '1-sinf'
  studentId: string; // 'ALL' or student ID
  datePreset: DateRangePreset;
  dateFrom: string; // 'YYYY-MM-DD' or ''
  dateTo: string; // 'YYYY-MM-DD' or ''
}

export interface MasteryTierDatum {
  key: MasteryTierKey;
  count: number;
  pct: number;
  color: string;
}

export interface ModuleMasteryBarDatum {
  moduleId: string;
  indexLabel: string;
  title: string;
  lessonCount: number;
  avgCompletionPct: number;
  completedTotal: number;
  possibleTotal: number;
}

export interface LessonCompletionMetric {
  lessonId: string;
  completedCount: number;
  totalEnrolled: number;
  completionPct: number;
}

export interface CourseMasteryStats {
  totalEnrolled: number;
  totalLessons: number;
  overallAvgProgress: number;
  overallAvgScore: number | null;
  moduleBars: ModuleMasteryBarDatum[];
  lessonCompletionMap: Record<string, LessonCompletionMetric>;
  tierDistribution: MasteryTierDatum[];
}

export interface SoundMasteryBarDatum {
  sound: string;
  avgAccuracy: number;
  studentCount: number;
  courseCount: number;
  status: 'strong' | 'moderate' | 'needs_support';
}

export interface WeeklyTrendPoint {
  dateKey: string;
  endDateKey?: string;
  dayLabel: string;
  exercisesCount: number;
  avgAccuracy: number;
  activeStudents: number;
}

export interface StudioCourseAnalyticsRow {
  id: string;
  title: string;
  visibility: 'open' | 'closed';
  targetSound: string;
  gradeLevel?: string;
  enrolledCount: number;
  lessonCount: number;
  avgProgress: number;
  attendancePct: number | null;
}

export interface StudioMasteryStats {
  totalStudentsEvaluated: number;
  overallMasteryPct: number;
  masteredStudentsCount: number;
  tierDistribution: MasteryTierDatum[];
  soundMasteryBars: SoundMasteryBarDatum[];
  weakestSound: { sound: string; avgAccuracy: number } | null;
  weeklyTrend: WeeklyTrendPoint[];
  hasRealTierData: boolean;
  hasRealSoundData: boolean;
  hasRealWeeklyData: boolean;
}

export interface FilteredStudioDataset {
  courses: CourseDetailView[];
  students: StudentProfile[];
  activities: StudentActivityEvent[];
  courseAnalyticsRows: StudioCourseAnalyticsRow[];
  isFiltered: boolean;
}

const TARGET_SOUNDS = ['R', 'L', 'S', 'SH', 'CH', 'Q'] as const;

const WEEKDAY_SHORT: Record<AppLanguage, string[]> = {
  uz: ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  kaa: ['Жек', 'Дүй', 'Сей', 'Сәр', 'Пей', 'Жум', 'Шем'],
};

function toIsoDate(d: Date): string {
  const copy = new Date(d);
  copy.setHours(12, 0, 0, 0);
  return copy.toISOString().slice(0, 10);
}

function shiftDays(base: Date, deltaDays: number): Date {
  const copy = new Date(base);
  copy.setHours(12, 0, 0, 0);
  copy.setDate(copy.getDate() + deltaDays);
  return copy;
}

function parseIsoMidday(iso: string): Date {
  const parts = iso.slice(0, 10).split('-').map((n) => Number(n));
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
  }
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d;
}

export function applyDatePreset(
  preset: DateRangePreset,
  nowDate: Date = new Date()
): Pick<AnalyticsFilterState, 'datePreset' | 'dateFrom' | 'dateTo'> {
  const today = toIsoDate(nowDate);
  if (preset === '7d') {
    return { datePreset: '7d', dateFrom: toIsoDate(shiftDays(nowDate, -6)), dateTo: today };
  }
  if (preset === '30d') {
    return { datePreset: '30d', dateFrom: toIsoDate(shiftDays(nowDate, -29)), dateTo: today };
  }
  if (preset === '90d') {
    return { datePreset: '90d', dateFrom: toIsoDate(shiftDays(nowDate, -89)), dateTo: today };
  }
  if (preset === 'all') {
    return { datePreset: 'all', dateFrom: '', dateTo: '' };
  }
  return { datePreset: 'custom', dateFrom: toIsoDate(shiftDays(nowDate, -6)), dateTo: today };
}

export function createDefaultAnalyticsFilter(
  defaultPreset: DateRangePreset = '7d',
  nowDate: Date = new Date()
): AnalyticsFilterState {
  return {
    grade: 'ALL',
    studentId: 'ALL',
    ...applyDatePreset(defaultPreset, nowDate),
  };
}

export function normalizeDateBounds(
  dateFrom?: string,
  dateTo?: string
): { from: string; to: string } {
  const f = (dateFrom || '').trim().slice(0, 10);
  const t = (dateTo || '').trim().slice(0, 10);
  if (f && t && f > t) {
    return { from: t, to: f };
  }
  return { from: f, to: t };
}

export function isDateWithinBounds(isoDate: string | undefined, from: string, to: string): boolean {
  if (!from && !to) return true;
  const key = (isoDate || '').slice(0, 10);
  if (!key) return false;
  if (from && key < from) return false;
  if (to && key > to) return false;
  return true;
}

export function isFilterActive(
  filter: AnalyticsFilterState,
  defaultPreset: DateRangePreset = '7d'
): boolean {
  return (
    filter.grade !== 'ALL' ||
    filter.studentId !== 'ALL' ||
    filter.datePreset !== defaultPreset
  );
}

export function countActiveFilterDimensions(
  filter: AnalyticsFilterState,
  defaultPreset: DateRangePreset = '7d'
): number {
  let count = 0;
  if (filter.grade !== 'ALL') count += 1;
  if (filter.studentId !== 'ALL') count += 1;
  if (filter.datePreset !== defaultPreset) count += 1;
  return count;
}

export function extractAvailableGrades(
  students: Array<{ grade?: string }>,
  extraGrades: Array<string | undefined> = []
): string[] {
  const set = new Set<string>();
  for (const s of students) {
    const g = (s.grade || '').trim();
    if (g) set.add(g);
  }
  for (const g of extraGrades) {
    const trimmed = (g || '').trim();
    if (trimmed) set.add(trimmed);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function filterStudentsByGrade<T extends { id: string; grade?: string }>(
  students: T[],
  grade: string
): T[] {
  if (!grade || grade === 'ALL') return students;
  return students.filter((s) => (s.grade || '').trim() === grade);
}

/**
 * Filter a course's enrollment list by class/grade, studentId, and date bounds.
 */
export function filterCourseEnrollments(
  enrollments: CourseEnrollmentMemberView[],
  filter: AnalyticsFilterState,
  studentGradeMap: Record<string, string> = {}
): CourseEnrollmentMemberView[] {
  const { from, to } =
    filter.datePreset === 'all'
      ? { from: '', to: '' }
      : normalizeDateBounds(filter.dateFrom, filter.dateTo);

  return enrollments.filter((enr) => {
    if (filter.studentId !== 'ALL' && enr.studentId !== filter.studentId) {
      return false;
    }
    if (filter.grade !== 'ALL') {
      const studentGrade = (studentGradeMap[enr.studentId] || '').trim();
      if (studentGrade !== filter.grade) return false;
    }
    if (from || to) {
      const stamp = (enr.updatedAt || enr.enrolledAt || '').slice(0, 10);
      if (stamp && !isDateWithinBounds(stamp, from, to)) return false;
    }
    return true;
  });
}

/**
 * Filter the full Studio dataset (students, activities, courses, enrollments, sessions)
 * consistently by grade, student, and date range.
 */
export function filterStudioDataset(
  courses: CourseDetailView[],
  students: StudentProfile[],
  recentActivities: StudentActivityEvent[],
  filter: AnalyticsFilterState
): FilteredStudioDataset {
  const { from, to } =
    filter.datePreset === 'all'
      ? { from: '', to: '' }
      : normalizeDateBounds(filter.dateFrom, filter.dateTo);

  const restrictStudents = filter.grade !== 'ALL' || filter.studentId !== 'ALL';

  const filteredStudents = students.filter((st) => {
    if (filter.grade !== 'ALL' && (st.grade || '').trim() !== filter.grade) return false;
    if (filter.studentId !== 'ALL' && st.id !== filter.studentId) return false;
    return true;
  });

  const allowedStudentIds = new Set(filteredStudents.map((s) => s.id));
  if (filter.studentId !== 'ALL') {
    allowedStudentIds.add(filter.studentId);
  }

  const filteredActivities = recentActivities.filter((ev) => {
    if (restrictStudents && !allowedStudentIds.has(ev.studentId)) return false;
    if ((from || to) && !isDateWithinBounds(ev.createdAt, from, to)) return false;
    return true;
  });

  const filteredCourses: CourseDetailView[] = courses.map((course) => {
    const matchingEnrollments = (course.enrollments || []).filter((enr) => {
      if (restrictStudents && !allowedStudentIds.has(enr.studentId)) return false;
      return true;
    });

    const matchingSessions = (course.sessions || []).filter((ses) => {
      if ((from || to) && !isDateWithinBounds(ses.scheduledDate, from, to)) return false;
      return true;
    });

    return {
      ...course,
      enrollments: matchingEnrollments,
      enrolledCount: restrictStudents ? matchingEnrollments.length : course.enrolledCount,
      sessions: matchingSessions,
    };
  });

  const studentGradeLookup = new Map<string, string>();
  for (const st of students) {
    if (st.grade) studentGradeLookup.set(st.id, st.grade);
  }

  const visibleCourses = restrictStudents
    ? filteredCourses.filter((c) => Boolean(c.enrollments && c.enrollments.length > 0))
    : filteredCourses;

  const courseAnalyticsRows: StudioCourseAnalyticsRow[] = visibleCourses.map((c) => {
    const enr = c.enrollments || [];
    const avgProgress =
      enr.length > 0
        ? Math.round(enr.reduce((sum, item) => sum + (item.progressPercent || 0), 0) / enr.length)
        : 0;
    let presentOrLate = 0;
    let totalMarks = 0;
    for (const ses of c.sessions || []) {
      for (const [sid, st] of Object.entries(ses.attendance || {})) {
        if (restrictStudents && !allowedStudentIds.has(sid)) continue;
        totalMarks += 1;
        if (st === 'present' || st === 'late') presentOrLate += 1;
      }
    }
    const attendancePct = totalMarks > 0 ? Math.round((presentOrLate / totalMarks) * 100) : null;
    const courseGrades = Array.from(
      new Set(
        enr
          .map((item) => studentGradeLookup.get(item.studentId))
          .filter((g): g is string => Boolean(g))
      )
    ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    return {
      id: c.id,
      title: c.title,
      visibility: c.visibility,
      targetSound: c.targetSound,
      gradeLevel: courseGrades.length > 0 ? courseGrades.join(', ') : undefined,
      enrolledCount: enr.length,
      lessonCount: c.lessonCount,
      avgProgress,
      attendancePct,
    };
  });

  return {
    courses: visibleCourses,
    students: filteredStudents,
    activities: filteredActivities,
    courseAnalyticsRows,
    isFiltered: isFilterActive(filter, '7d'),
  };
}

function buildTierDistribution(values: number[]): MasteryTierDatum[] {
  const total = values.length;
  let mastered = 0;
  let inProgress = 0;
  let needsSupport = 0;

  for (const val of values) {
    if (val >= 80) mastered += 1;
    else if (val >= 50) inProgress += 1;
    else needsSupport += 1;
  }

  return [
    {
      key: 'mastered',
      count: mastered,
      pct: total > 0 ? Math.round((mastered / total) * 100) : 0,
      color: '#059669',
    },
    {
      key: 'inProgress',
      count: inProgress,
      pct: total > 0 ? Math.round((inProgress / total) * 100) : 0,
      color: '#D97706',
    },
    {
      key: 'needsSupport',
      count: needsSupport,
      pct: total > 0 ? Math.round((needsSupport / total) * 100) : 0,
      color: '#E11D48',
    },
  ];
}

/**
 * Pure aggregation of per-module and per-lesson mastery metrics for a single course.
 * Driven strictly by real enrollment records and module/lesson definitions.
 */
export function computeCourseMasteryStats(
  modules: CourseModuleRecord[],
  enrollments: CourseEnrollmentMemberView[] = []
): CourseMasteryStats {
  const totalEnrolled = enrollments.length;
  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);

  const completedSets = enrollments.map((e) => new Set(e.completedLessonIds || []));
  const lessonCompletionMap: Record<string, LessonCompletionMetric> = {};

  const moduleBars: ModuleMasteryBarDatum[] = modules.map((mod, mIdx) => {
    let completedTotal = 0;
    const possibleTotal = mod.lessons.length * totalEnrolled;

    for (const les of mod.lessons) {
      let lessonCompleted = 0;
      for (const set of completedSets) {
        if (set.has(les.id)) lessonCompleted += 1;
      }
      completedTotal += lessonCompleted;
      lessonCompletionMap[les.id] = {
        lessonId: les.id,
        completedCount: lessonCompleted,
        totalEnrolled,
        completionPct: totalEnrolled > 0 ? Math.round((lessonCompleted / totalEnrolled) * 100) : 0,
      };
    }

    const avgCompletionPct =
      possibleTotal > 0 ? Math.round((completedTotal / possibleTotal) * 100) : 0;

    return {
      moduleId: mod.id,
      indexLabel: `M${mIdx + 1}`,
      title: mod.title || `${mIdx + 1}-modul`,
      lessonCount: mod.lessons.length,
      avgCompletionPct,
      completedTotal,
      possibleTotal,
    };
  });

  const progressValues = enrollments.map((e) => Math.max(0, Math.min(100, e.progressPercent || 0)));
  const overallAvgProgress =
    totalEnrolled > 0
      ? Math.round(progressValues.reduce((s, v) => s + v, 0) / totalEnrolled)
      : 0;

  const scoredEnrollments = enrollments.filter(
    (e) => typeof e.averageScore === 'number' && Number.isFinite(e.averageScore)
  );
  const overallAvgScore =
    scoredEnrollments.length > 0
      ? Math.round(
          scoredEnrollments.reduce((s, e) => s + (e.averageScore || 0), 0) /
            scoredEnrollments.length
        )
      : null;

  return {
    totalEnrolled,
    totalLessons,
    overallAvgProgress,
    overallAvgScore,
    moduleBars,
    lessonCompletionMap,
    tierDistribution: buildTierDistribution(progressValues),
  };
}

interface TrendBucketSpec {
  startKey: string;
  endKey: string;
  label: string;
}

function buildTrendBuckets(
  lang: AppLanguage,
  nowDate: Date,
  dateRange?: { preset?: DateRangePreset; from?: string; to?: string },
  activityDates: string[] = []
): TrendBucketSpec[] {
  const dayNames = WEEKDAY_SHORT[lang] || WEEKDAY_SHORT.uz;
  const preset = dateRange?.preset || '7d';

  let startDate: Date;
  let endDate: Date;

  if (preset === 'all') {
    const validDates = activityDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
    endDate = parseIsoMidday(toIsoDate(nowDate));
    if (validDates.length > 0) {
      const earliest = parseIsoMidday(validDates[0]);
      const spanDays = Math.max(
        6,
        Math.round((endDate.getTime() - earliest.getTime()) / (24 * 60 * 60 * 1000))
      );
      startDate = spanDays > 180 ? shiftDays(endDate, -179) : earliest;
    } else {
      startDate = shiftDays(endDate, -29);
    }
  } else {
    const { from, to } = normalizeDateBounds(dateRange?.from, dateRange?.to);
    endDate = to ? parseIsoMidday(to) : parseIsoMidday(toIsoDate(nowDate));
    if (from) {
      startDate = parseIsoMidday(from);
    } else if (preset === '30d') {
      startDate = shiftDays(endDate, -29);
    } else if (preset === '90d') {
      startDate = shiftDays(endDate, -89);
    } else {
      startDate = shiftDays(endDate, -6);
    }
  }

  const totalDays = Math.max(
    1,
    Math.round((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)) + 1
  );

  // Daily buckets up to 14 days
  if (totalDays <= 14) {
    const specs: TrendBucketSpec[] = [];
    for (let i = 0; i < totalDays; i += 1) {
      const d = shiftDays(startDate, i);
      const key = toIsoDate(d);
      const label = totalDays <= 7 ? dayNames[d.getDay()] : key.slice(5);
      specs.push({ startKey: key, endKey: key, label });
    }
    return specs;
  }

  // Group longer ranges into 7–10 clean evenly sized intervals so XAxis stays readable
  const targetBuckets = totalDays <= 35 ? 10 : 9;
  const step = Math.ceil(totalDays / targetBuckets);
  const specs: TrendBucketSpec[] = [];
  for (let i = 0; i < totalDays; i += step) {
    const bStart = shiftDays(startDate, i);
    const bEnd = shiftDays(startDate, Math.min(totalDays - 1, i + step - 1));
    const startKey = toIsoDate(bStart);
    const endKey = toIsoDate(bEnd);
    specs.push({
      startKey,
      endKey,
      label: startKey.slice(5),
    });
  }
  return specs;
}

/**
 * Pure aggregation of Studio-wide student mastery metrics:
 * - Mastery tier distribution (Donut)
 * - Sound-by-sound pronunciation accuracy across R, L, S, SH, CH, Q (Bar)
 * - Dynamic period progress & activity trend (Line/Area)
 */
export function computeStudioMasteryStats(
  courses: CourseDetailView[],
  students: StudentProfile[],
  recentActivities: StudentActivityEvent[],
  lang: AppLanguage,
  nowDate: Date = new Date(),
  dateRange?: { preset?: DateRangePreset; from?: string; to?: string }
): StudioMasteryStats {
  // 1. Overall student mastery scores (combine each student's accuracyRate with course enrollment averages)
  const studentCourseProgressMap = new Map<string, number[]>();
  for (const c of courses) {
    for (const enr of c.enrollments || []) {
      const list = studentCourseProgressMap.get(enr.studentId) || [];
      list.push(Math.max(0, Math.min(100, enr.progressPercent || 0)));
      studentCourseProgressMap.set(enr.studentId, list);
    }
  }

  const evaluatedScores: number[] = [];
  const seenStudentIds = new Set<string>();

  for (const st of students) {
    seenStudentIds.add(st.id);
    const courseProgs = studentCourseProgressMap.get(st.id);
    const hasAccuracy = typeof st.accuracyRate === 'number' && st.accuracyRate > 0;
    if (hasAccuracy && courseProgs && courseProgs.length > 0) {
      const avgCourse = courseProgs.reduce((a, b) => a + b, 0) / courseProgs.length;
      evaluatedScores.push(Math.round((st.accuracyRate + avgCourse) / 2));
    } else if (hasAccuracy) {
      evaluatedScores.push(Math.round(st.accuracyRate));
    } else if (courseProgs && courseProgs.length > 0) {
      evaluatedScores.push(
        Math.round(courseProgs.reduce((a, b) => a + b, 0) / courseProgs.length)
      );
    }
  }

  // Include enrolled course students not yet in assigned students list
  for (const [studentId, progs] of studentCourseProgressMap.entries()) {
    if (seenStudentIds.has(studentId) || progs.length === 0) continue;
    evaluatedScores.push(Math.round(progs.reduce((a, b) => a + b, 0) / progs.length));
  }

  const tierDistribution = buildTierDistribution(evaluatedScores);
  const overallMasteryPct =
    evaluatedScores.length > 0
      ? Math.round(evaluatedScores.reduce((s, v) => s + v, 0) / evaluatedScores.length)
      : 0;
  const masteredStudentsCount = tierDistribution[0]?.count || 0;

  // 2. Sound-by-sound mastery across R, L, S, SH, CH, Q
  const soundCourseCounts = new Map<string, number>();
  const soundFallbackScores = new Map<string, number[]>();

  for (const c of courses) {
    const snd = (c.targetSound || '').toUpperCase();
    if (snd && snd !== 'ALL') {
      soundCourseCounts.set(snd, (soundCourseCounts.get(snd) || 0) + 1);
      for (const enr of c.enrollments || []) {
        const score =
          typeof enr.averageScore === 'number' ? enr.averageScore : enr.progressPercent || 0;
        const arr = soundFallbackScores.get(snd) || [];
        arr.push(score);
        soundFallbackScores.set(snd, arr);
      }
    }
  }

  let hasRealSoundData = false;
  const soundMasteryBars: SoundMasteryBarDatum[] = TARGET_SOUNDS.map((sound) => {
    const scores: number[] = [];
    for (const st of students) {
      const val = st.pronunciationScores?.[sound];
      if (typeof val === 'number' && Number.isFinite(val)) {
        scores.push(Math.max(0, Math.min(100, val)));
      }
    }
    const fallback = soundFallbackScores.get(sound) || [];
    const combined = scores.length > 0 ? scores : fallback;
    if (combined.length > 0) hasRealSoundData = true;
    const avgAccuracy =
      combined.length > 0
        ? Math.round(combined.reduce((sum, v) => sum + v, 0) / combined.length)
        : 0;

    return {
      sound,
      avgAccuracy,
      studentCount: combined.length,
      courseCount: soundCourseCounts.get(sound) || 0,
      status: avgAccuracy >= 80 ? 'strong' : avgAccuracy >= 55 ? 'moderate' : 'needs_support',
    };
  });

  const populatedSounds = soundMasteryBars.filter((s) => s.studentCount > 0);
  const weakestSound =
    populatedSounds.length > 0
      ? populatedSounds.reduce((min, item) =>
          item.avgAccuracy < min.avgAccuracy ? item : min
        )
      : null;

  // 3. Dynamic Period Progress & Activity Trend
  const activityDates: string[] = [];
  for (const ev of recentActivities) {
    if (ev.createdAt) activityDates.push(ev.createdAt.slice(0, 10));
  }
  for (const c of courses) {
    for (const enr of c.enrollments || []) {
      const dt = (enr.updatedAt || enr.enrolledAt || '').slice(0, 10);
      if (dt) activityDates.push(dt);
    }
  }

  const bucketSpecs = buildTrendBuckets(lang, nowDate, dateRange, activityDates);
  const buckets = bucketSpecs.map((spec) => ({
    ...spec,
    exercisesCount: 0,
    accuracySum: 0,
    accuracyCount: 0,
    studentIds: new Set<string>(),
  }));

  const findBucketForKey = (key: string) =>
    buckets.find((b) => key >= b.startKey && key <= b.endKey);

  let hasRealWeeklyData = false;

  for (const ev of recentActivities) {
    const key = (ev.createdAt || '').slice(0, 10);
    const bucket = findBucketForKey(key);
    if (!bucket) continue;
    hasRealWeeklyData = true;
    bucket.exercisesCount += 1;
    bucket.studentIds.add(ev.studentId);
    if (typeof ev.score === 'number' && Number.isFinite(ev.score)) {
      bucket.accuracySum += Math.max(0, Math.min(100, ev.score));
      bucket.accuracyCount += 1;
    } else if (typeof ev.isSuccess === 'boolean') {
      bucket.accuracySum += ev.isSuccess ? 100 : 40;
      bucket.accuracyCount += 1;
    }
  }

  // Fold in recent course enrollment completions if no activity events exist for that bucket
  for (const c of courses) {
    for (const enr of c.enrollments || []) {
      const key = (enr.updatedAt || enr.enrolledAt || '').slice(0, 10);
      const bucket = findBucketForKey(key);
      if (!bucket) continue;
      if (enr.completedLessonIds.length > 0) {
        hasRealWeeklyData = true;
        bucket.studentIds.add(enr.studentId);
        if (bucket.exercisesCount === 0) {
          bucket.exercisesCount += enr.completedLessonIds.length;
        }
        if (bucket.accuracyCount === 0) {
          const val =
            typeof enr.averageScore === 'number' ? enr.averageScore : enr.progressPercent;
          if (val > 0) {
            bucket.accuracySum += val;
            bucket.accuracyCount += 1;
          }
        }
      }
    }
  }

  const weeklyTrend: WeeklyTrendPoint[] = buckets.map((b) => ({
    dateKey: b.startKey,
    endDateKey: b.endKey,
    dayLabel: b.label,
    exercisesCount: b.exercisesCount,
    avgAccuracy: b.accuracyCount > 0 ? Math.round(b.accuracySum / b.accuracyCount) : 0,
    activeStudents: b.studentIds.size,
  }));

  return {
    totalStudentsEvaluated: evaluatedScores.length,
    overallMasteryPct,
    masteredStudentsCount,
    tierDistribution,
    soundMasteryBars,
    weakestSound: weakestSound
      ? { sound: weakestSound.sound, avgAccuracy: weakestSound.avgAccuracy }
      : null,
    weeklyTrend,
    hasRealTierData: evaluatedScores.length > 0,
    hasRealSoundData,
    hasRealWeeklyData,
  };
}

export type LeaderboardSortKey = 'stars' | 'activityCount' | 'accuracyRate' | 'activeDays';
export type LeaderboardSortDir = 'desc' | 'asc';

export interface StudentLeaderboardEntry {
  rank: number;
  studentId: string;
  name: string;
  avatar: string;
  grade: string;
  isOnline: boolean;
  stars: number;
  activityCount: number;
  completedLessons: number;
  activeDays: number;
  accuracyRate: number;
  lastActiveDate: string;
}

/**
 * Pure computation of the Teacher Studio Student Stars & Activity Leaderboard,
 * synchronized with active Class, Student, and Date Range filters.
 */
export function computeStudentLeaderboard(
  students: StudentProfile[],
  courses: CourseDetailView[],
  activities: StudentActivityEvent[],
  filter: AnalyticsFilterState,
  onlineStudentIds?: Set<string>
): StudentLeaderboardEntry[] {
  const { from, to } =
    filter.datePreset === 'all'
      ? { from: '', to: '' }
      : normalizeDateBounds(filter.dateFrom, filter.dateTo);
  const isBoundedPeriod = filter.datePreset !== 'all' && Boolean(from || to);

  // Index activities per student
  const activityMap = new Map<string, StudentActivityEvent[]>();
  for (const ev of activities) {
    const list = activityMap.get(ev.studentId) || [];
    list.push(ev);
    activityMap.set(ev.studentId, list);
  }

  // Index completed course lessons per student
  const courseLessonStats = new Map<
    string,
    { completedLessons: number; boundedLessons: number; latestDate: string; dates: Set<string> }
  >();
  for (const c of courses) {
    for (const enr of c.enrollments || []) {
      const existing = courseLessonStats.get(enr.studentId) || {
        completedLessons: 0,
        boundedLessons: 0,
        latestDate: '',
        dates: new Set<string>(),
      };
      const doneCount = (enr.completedLessonIds || []).length;
      const stamp = (enr.updatedAt || enr.enrolledAt || '').slice(0, 10);
      existing.completedLessons += doneCount;
      if (doneCount > 0 && stamp) {
        if (!isBoundedPeriod || isDateWithinBounds(stamp, from, to)) {
          existing.boundedLessons += doneCount;
          existing.dates.add(stamp);
        }
        if (stamp > existing.latestDate) existing.latestDate = stamp;
      }
      courseLessonStats.set(enr.studentId, existing);
    }
  }

  const rawEntries: StudentLeaderboardEntry[] = students.map((st) => {
    const evs = activityMap.get(st.id) || [];
    const lessonInfo = courseLessonStats.get(st.id);

    let periodStars = 0;
    const activeDates = new Set<string>();
    const periodScores: number[] = [];
    let latestEventDate = '';

    for (const ev of evs) {
      if (typeof ev.starsEarned === 'number' && Number.isFinite(ev.starsEarned)) {
        periodStars += Math.max(0, Math.round(ev.starsEarned));
      } else if (ev.isSuccess) {
        periodStars += 2;
      }
      const dKey = (ev.createdAt || '').slice(0, 10);
      if (dKey) {
        activeDates.add(dKey);
        if (dKey > latestEventDate) latestEventDate = dKey;
      }
      if (typeof ev.score === 'number' && Number.isFinite(ev.score)) {
        periodScores.push(Math.max(0, Math.min(100, Math.round(ev.score))));
      }
    }

    if (lessonInfo) {
      for (const d of lessonInfo.dates) activeDates.add(d);
    }

    const totalCompletedLessons = lessonInfo?.completedLessons || 0;
    const boundedLessons = lessonInfo?.boundedLessons || 0;

    let stars: number;
    let activityCount: number;
    let activeDays: number;
    let accuracyRate: number;

    if (isBoundedPeriod) {
      stars = periodStars + (evs.length === 0 ? boundedLessons * 3 : 0);
      activityCount = evs.length + (evs.length === 0 ? boundedLessons : 0);
      activeDays = activeDates.size;
      accuracyRate =
        periodScores.length > 0
          ? Math.round(periodScores.reduce((s, n) => s + n, 0) / periodScores.length)
          : st.accuracyRate || 0;
    } else {
      const baseExercises = st.totalExercisesCompleted || 0;
      const effectiveExercises = Math.max(evs.length, baseExercises);
      stars = Math.max(periodStars, baseExercises * 2) + totalCompletedLessons * 3;
      activityCount = effectiveExercises + totalCompletedLessons;
      activeDays = Math.max(activeDates.size, effectiveExercises > 0 ? 1 : 0);
      accuracyRate = st.accuracyRate || 0;
    }

    const lastActiveDate =
      latestEventDate || lessonInfo?.latestDate || st.lastSession || '';

    return {
      rank: 0,
      studentId: st.id,
      name: st.name,
      avatar: st.avatar || '👦',
      grade: st.grade || '—',
      isOnline: Boolean(onlineStudentIds?.has(st.id)),
      stars,
      activityCount,
      completedLessons: isBoundedPeriod ? boundedLessons : totalCompletedLessons,
      activeDays,
      accuracyRate,
      lastActiveDate,
    };
  });

  // Assign canonical rank by Stars -> Activity -> Accuracy -> Name
  rawEntries.sort((a, b) => {
    if (b.stars !== a.stars) return b.stars - a.stars;
    if (b.activityCount !== a.activityCount) return b.activityCount - a.activityCount;
    if (b.accuracyRate !== a.accuracyRate) return b.accuracyRate - a.accuracyRate;
    return a.name.localeCompare(b.name);
  });

  return rawEntries.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function sortLeaderboardEntries(
  entries: StudentLeaderboardEntry[],
  sortKey: LeaderboardSortKey,
  sortDir: LeaderboardSortDir = 'desc'
): StudentLeaderboardEntry[] {
  const dir = sortDir === 'desc' ? -1 : 1;
  return [...entries].sort((a, b) => {
    const diff = (a[sortKey] - b[sortKey]) * dir;
    if (diff !== 0) return diff;
    if (a.rank !== b.rank) return a.rank - b.rank;
    return a.name.localeCompare(b.name);
  });
}
