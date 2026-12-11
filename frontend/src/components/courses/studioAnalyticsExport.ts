import type { AppLanguage } from '../../i18n/types';
import type { StudentProfile } from '../../types';
import type {
  CourseDetailView,
  CourseEnrollmentMemberView,
  CourseModuleRecord,
} from '../../services/coursesApi';
import type {
  AnalyticsFilterState,
  CourseMasteryStats,
  MasteryTierDatum,
  MasteryTierKey,
  SoundMasteryBarDatum,
  StudentLeaderboardEntry,
  StudioCourseAnalyticsRow,
  StudioMasteryStats,
  WeeklyTrendPoint,
} from './courseMasteryAnalytics';
import { createDefaultPdfBranding, PdfReportBranding } from './pdfBrandingStore';

const PAGE_W = 1240;
const PAGE_H = 1754;
const HEADER_H = 218;
const FONT_SANS =
  '"Plus Jakarta Sans", "Nunito", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

interface ExportLocale {
  brandSub: string;
  studioReportTitle: string;
  courseReportTitle: string;
  teacherLabel: string;
  dateLabel: string;
  filterLabel: string;
  allClasses: string;
  allStudents: string;
  allTime: string;
  sheetSummary: string;
  sheetLeaderboard: string;
  sheetSounds: string;
  sheetTrend: string;
  sheetStudents: string;
  sheetCourses: string;
  sheetModules: string;
  sheetLessons: string;
  kpiStudents: string;
  kpiAvgMastery: string;
  kpiMasteredCount: string;
  kpiPeriodExercises: string;
  kpiAvgProgress: string;
  kpiAvgScore: string;
  kpiLessons: string;
  tierChartTitle: string;
  soundChartTitle: string;
  trendChartTitle: string;
  courseChartTitle: string;
  moduleChartTitle: string;
  leaderboardTableTitle: string;
  studentsTableTitle: string;
  lessonsTableTitle: string;
  tierLabels: Record<MasteryTierKey, string>;
  colMetric: string;
  colValue: string;
  colRank: string;
  colStars: string;
  colActivity: string;
  colActiveDays: string;
  colSound: string;
  colAvgAcc: string;
  colStudentCount: string;
  colCourseCount: string;
  colStatus: string;
  colPeriod: string;
  colExercises: string;
  colActiveStudents: string;
  colStudentName: string;
  colGrade: string;
  colAge: string;
  colCompleted: string;
  colProgress: string;
  colScore: string;
  colUpdated: string;
  colCourseTitle: string;
  colVisibility: string;
  colLessons: string;
  colAttendance: string;
  colModule: string;
  colLessonTitle: string;
  colDuration: string;
  colTargetSound: string;
  statusStrong: string;
  statusModerate: string;
  statusSupport: string;
  visOpen: string;
  visClosed: string;
  weakestNote: string;
  noDataNote: string;
  footerPrefix: string;
  signatureLabel: string;
  verifiedReportTag: string;
  target80: string;
}

const EXPORT_COPY: Record<AppLanguage, ExportLocale> = {
  uz: {
    brandSub: 'Notiq-Kids · Ustoz Studiyasi Analitik Hisoboti',
    studioReportTitle: 'O‘quvchilar umumiy o‘zlashtirish tahlili',
    courseReportTitle: 'Kurs o‘zlashtirish va darslar hisoboti',
    teacherLabel: 'Ustoz',
    dateLabel: 'Sana',
    filterLabel: 'Filtr',
    allClasses: 'Barcha sinflar',
    allStudents: 'Barcha o‘quvchilar',
    allTime: 'Barcha vaqt',
    sheetSummary: 'Umumiy xulosa',
    sheetLeaderboard: 'Reyting jadvali',
    sheetSounds: 'Tovushlar tahlili',
    sheetTrend: 'Faollik dinamikasi',
    sheetStudents: 'Oquvchilar jadvali',
    sheetCourses: 'Kurslar va davomat',
    sheetModules: 'Modullar tahlili',
    sheetLessons: 'Darslar bajarilishi',
    kpiStudents: 'Tahlil qilingan o‘quvchi',
    kpiAvgMastery: 'O‘rtacha o‘zlashtirish',
    kpiMasteredCount: 'Yuqori daraja (80%+)',
    kpiPeriodExercises: 'Davrdagi mashqlar',
    kpiAvgProgress: 'O‘rtacha progress',
    kpiAvgScore: 'O‘rtacha ball',
    kpiLessons: 'Jami darslar',
    tierChartTitle: 'O‘zlashtirish darajasi taqsimoti',
    soundChartTitle: 'Tovushlar bo‘yicha aniqlik (%)',
    trendChartTitle: 'Progress va faollik dinamikasi',
    courseChartTitle: 'Kurslar kesimida progress va davomat (%)',
    moduleChartTitle: 'Modullar bo‘yicha yakunlash (%)',
    leaderboardTableTitle: 'O‘quvchilar yulduzlar va faollik reytingi',
    studentsTableTitle: 'O‘quvchilar kesimidagi batafsil natijalar',
    lessonsTableTitle: 'Darslar bo‘yicha bajarilish jadvali',
    tierLabels: {
      mastered: 'Yuqori (80%+)',
      inProgress: 'Jarayonda (50–79%)',
      needsSupport: 'E’tibor kerak (<50%)',
    },
    colMetric: 'Ko‘rsatkich',
    colValue: 'Qiymat',
    colRank: '#',
    colStars: 'Yulduzlar',
    colActivity: 'Faollik',
    colActiveDays: 'Faol kun',
    colSound: 'Tovush',
    colAvgAcc: 'O‘rtacha aniqlik (%)',
    colStudentCount: 'O‘quvchilar soni',
    colCourseCount: 'Kurslar soni',
    colStatus: 'Holat',
    colPeriod: 'Sana / Davr',
    colExercises: 'Mashqlar soni',
    colActiveStudents: 'Faol o‘quvchilar',
    colStudentName: 'O‘quvchi F.I.Sh.',
    colGrade: 'Sinf',
    colAge: 'Yosh',
    colCompleted: 'Bajarilgan',
    colProgress: 'Progress (%)',
    colScore: 'Ball (%)',
    colUpdated: 'Oxirgi faollik',
    colCourseTitle: 'Kurs nomi',
    colVisibility: 'Turi',
    colLessons: 'Darslar',
    colAttendance: 'Davomat (%)',
    colModule: 'Modul',
    colLessonTitle: 'Dars mavzusi',
    colDuration: 'Davomiyligi (daq)',
    colTargetSound: 'Maqsad tovush',
    statusStrong: 'Yuqori',
    statusModerate: 'O‘rta',
    statusSupport: 'E’tibor kerak',
    visOpen: 'Ochiq',
    visClosed: 'Yopiq',
    weakestNote: 'Ustuvor mashq kerak',
    noDataNote: 'Tanlangan filtr bo‘yicha ma’lumot topilmadi',
    footerPrefix: 'Notiq-Kids Logopedik Ta’lim Platformasi',
    signatureLabel: 'Imzo',
    verifiedReportTag: 'RASMIY TAHLIL HISOBOTI',
    target80: '80% maqsad',
  },
  ru: {
    brandSub: 'Notiq-Kids · Аналитический отчёт Студии педагога',
    studioReportTitle: 'Общая аналитика усвоения учеников',
    courseReportTitle: 'Отчёт по усвоению курса и уроков',
    teacherLabel: 'Педагог',
    dateLabel: 'Дата',
    filterLabel: 'Фильтр',
    allClasses: 'Все классы',
    allStudents: 'Все ученики',
    allTime: 'Весь период',
    sheetSummary: 'Общая сводка',
    sheetLeaderboard: 'Рейтинг учеников',
    sheetSounds: 'Анализ звуков',
    sheetTrend: 'Динамика активности',
    sheetStudents: 'Таблица учеников',
    sheetCourses: 'Курсы и посещаемость',
    sheetModules: 'Анализ модулей',
    sheetLessons: 'Выполнение уроков',
    kpiStudents: 'Оценено учеников',
    kpiAvgMastery: 'Среднее усвоение',
    kpiMasteredCount: 'Высокий уровень (80%+)',
    kpiPeriodExercises: 'Упражнений за период',
    kpiAvgProgress: 'Средний прогресс',
    kpiAvgScore: 'Средний балл',
    kpiLessons: 'Всего уроков',
    tierChartTitle: 'Распределение по уровням усвоения',
    soundChartTitle: 'Точность по звукам (%)',
    trendChartTitle: 'Динамика прогресса и активности',
    courseChartTitle: 'Прогресс и посещаемость по курсам (%)',
    moduleChartTitle: 'Завершение по модулям (%)',
    leaderboardTableTitle: 'Рейтинг звёзд и активности учеников',
    studentsTableTitle: 'Детальные результаты по ученикам',
    lessonsTableTitle: 'Таблица выполнения уроков',
    tierLabels: {
      mastered: 'Высокий (80%+)',
      inProgress: 'В процессе (50–79%)',
      needsSupport: 'Нужна помощь (<50%)',
    },
    colMetric: 'Показатель',
    colValue: 'Значение',
    colRank: '#',
    colStars: 'Звёзды',
    colActivity: 'Активность',
    colActiveDays: 'Акт. дней',
    colSound: 'Звук',
    colAvgAcc: 'Средняя точность (%)',
    colStudentCount: 'Учеников',
    colCourseCount: 'Курсов',
    colStatus: 'Статус',
    colPeriod: 'Дата / Период',
    colExercises: 'Упражнений',
    colActiveStudents: 'Активных уч.',
    colStudentName: 'Ученик',
    colGrade: 'Класс',
    colAge: 'Возраст',
    colCompleted: 'Выполнено',
    colProgress: 'Прогресс (%)',
    colScore: 'Балл (%)',
    colUpdated: 'Обновлено',
    colCourseTitle: 'Название курса',
    colVisibility: 'Доступ',
    colLessons: 'Уроков',
    colAttendance: 'Посещаемость (%)',
    colModule: 'Модуль',
    colLessonTitle: 'Тема урока',
    colDuration: 'Длит. (мин)',
    colTargetSound: 'Целевой звук',
    statusStrong: 'Высокий',
    statusModerate: 'Средний',
    statusSupport: 'Нужна помощь',
    visOpen: 'Открытый',
    visClosed: 'Закрытый',
    weakestNote: 'Приоритетный звук',
    noDataNote: 'Нет данных по выбранному фильтру',
    footerPrefix: 'Notiq-Kids · Логопедическая платформа',
    signatureLabel: 'Подпись',
    verifiedReportTag: 'ОФИЦИАЛЬНЫЙ ОТЧЁТ',
    target80: 'Цель 80%',
  },
  en: {
    brandSub: 'Notiq-Kids · Teacher Studio Analytics Report',
    studioReportTitle: 'Overall Student Mastery Analytics',
    courseReportTitle: 'Course Mastery & Lesson Completion Report',
    teacherLabel: 'Teacher',
    dateLabel: 'Generated',
    filterLabel: 'Filter',
    allClasses: 'All classes',
    allStudents: 'All students',
    allTime: 'All time',
    sheetSummary: 'Executive Summary',
    sheetLeaderboard: 'Leaderboard',
    sheetSounds: 'Sound Mastery',
    sheetTrend: 'Activity Trend',
    sheetStudents: 'Students Table',
    sheetCourses: 'Courses & Attendance',
    sheetModules: 'Modules Breakdown',
    sheetLessons: 'Lesson Completion',
    kpiStudents: 'Students Evaluated',
    kpiAvgMastery: 'Average Mastery',
    kpiMasteredCount: 'Mastered (80%+)',
    kpiPeriodExercises: 'Period Exercises',
    kpiAvgProgress: 'Avg Progress',
    kpiAvgScore: 'Avg Score',
    kpiLessons: 'Total Lessons',
    tierChartTitle: 'Student Mastery Tier Distribution',
    soundChartTitle: 'Accuracy by Target Sound (%)',
    trendChartTitle: 'Progress & Practice Activity Trend',
    courseChartTitle: 'Course Progress & Attendance (%)',
    moduleChartTitle: 'Completion by Module (%)',
    leaderboardTableTitle: 'Student Stars & Activity Leaderboard',
    studentsTableTitle: 'Filtered Student Performance Breakdown',
    lessonsTableTitle: 'Per-Lesson Completion Table',
    tierLabels: {
      mastered: 'Mastered (80%+)',
      inProgress: 'In Progress (50–79%)',
      needsSupport: 'Needs Support (<50%)',
    },
    colMetric: 'Metric',
    colValue: 'Value',
    colRank: '#',
    colStars: 'Stars',
    colActivity: 'Activity',
    colActiveDays: 'Active Days',
    colSound: 'Sound',
    colAvgAcc: 'Avg Accuracy (%)',
    colStudentCount: 'Students',
    colCourseCount: 'Courses',
    colStatus: 'Status',
    colPeriod: 'Date / Period',
    colExercises: 'Exercises',
    colActiveStudents: 'Active Students',
    colStudentName: 'Student Name',
    colGrade: 'Class',
    colAge: 'Age',
    colCompleted: 'Completed',
    colProgress: 'Progress (%)',
    colScore: 'Score (%)',
    colUpdated: 'Last Active',
    colCourseTitle: 'Course Title',
    colVisibility: 'Visibility',
    colLessons: 'Lessons',
    colAttendance: 'Attendance (%)',
    colModule: 'Module',
    colLessonTitle: 'Lesson Title',
    colDuration: 'Duration (min)',
    colTargetSound: 'Target Sound',
    statusStrong: 'Strong',
    statusModerate: 'Moderate',
    statusSupport: 'Needs Support',
    visOpen: 'Open',
    visClosed: 'Closed',
    weakestNote: 'Focus priority',
    noDataNote: 'No records matched the active filter',
    footerPrefix: 'Notiq-Kids Speech Therapy Platform',
    signatureLabel: 'Signature',
    verifiedReportTag: 'OFFICIAL ANALYTICS REPORT',
    target80: '80% goal',
  },
  kaa: {
    brandSub: 'Notiq-Kids · Устаз Студиясы Аналитикалық Есабаты',
    studioReportTitle: 'Оқыўшылардың улыўма өзлестириў таҳлили',
    courseReportTitle: 'Курс өзлестириў ҳәм сабақлар есабаты',
    teacherLabel: 'Устаз',
    dateLabel: 'Сәне',
    filterLabel: 'Фильтр',
    allClasses: 'Барлық класслар',
    allStudents: 'Барлық оқыўшылар',
    allTime: 'Барлық ўақыт',
    sheetSummary: 'Улыўма жуўмақ',
    sheetLeaderboard: 'Рейтинг кестеси',
    sheetSounds: 'Сеслер таҳлили',
    sheetTrend: 'Белсендилик динамикасы',
    sheetStudents: 'Оқыўшылар кестеси',
    sheetCourses: 'Курслар ҳәм қатнасыў',
    sheetModules: 'Модуллер таҳлили',
    sheetLessons: 'Сабақлар орынланыўы',
    kpiStudents: 'Таҳлил етилген оқыўшы',
    kpiAvgMastery: 'Орташа өзлестириў',
    kpiMasteredCount: 'Жоқары дәреже (80%+)',
    kpiPeriodExercises: 'Дәўирдеги шынығыўлар',
    kpiAvgProgress: 'Орташа прогресс',
    kpiAvgScore: 'Орташа балл',
    kpiLessons: 'Жәми сабақлар',
    tierChartTitle: 'Өзлестириў дәрежеси бөлистирилиўи',
    soundChartTitle: 'Сеслер бойынша анықлық (%)',
    trendChartTitle: 'Прогресс ҳәм белсендилик динамикасы',
    courseChartTitle: 'Курслар бойынша прогресс ҳәм қатнасыў (%)',
    moduleChartTitle: 'Модуллер бойынша жуўмақлаў (%)',
    leaderboardTableTitle: 'Оқыўшылар жулдызлар ҳәм белсендилик рейтинги',
    studentsTableTitle: 'Оқыўшылар бойынша толық нәтийжелер',
    lessonsTableTitle: 'Сабақлар орынланыў кестеси',
    tierLabels: {
      mastered: 'Жоқары (80%+)',
      inProgress: 'Процессте (50–79%)',
      needsSupport: 'Итибар керек (<50%)',
    },
    colMetric: 'Көрсеткиш',
    colValue: 'Мәни',
    colRank: '#',
    colStars: 'Жулдызлар',
    colActivity: 'Белсендилик',
    colActiveDays: 'Белсенди күн',
    colSound: 'Сес',
    colAvgAcc: 'Орташа анықлық (%)',
    colStudentCount: 'Оқыўшы саны',
    colCourseCount: 'Курс саны',
    colStatus: 'Жағдай',
    colPeriod: 'Сәне / Дәўир',
    colExercises: 'Шынығыўлар',
    colActiveStudents: 'Белсенди оқыўшы',
    colStudentName: 'Оқыўшы Ф.А.Ә.',
    colGrade: 'Класс',
    colAge: 'Жас',
    colCompleted: 'Орынланған',
    colProgress: 'Прогресс (%)',
    colScore: 'Балл (%)',
    colUpdated: 'Соңғы белсендилик',
    colCourseTitle: 'Курс атамасы',
    colVisibility: 'Түри',
    colLessons: 'Сабақлар',
    colAttendance: 'Қатнасыў (%)',
    colModule: 'Модул',
    colLessonTitle: 'Сабақ темасы',
    colDuration: 'Ўақты (мин)',
    colTargetSound: 'Мақсет сес',
    statusStrong: 'Жоқары',
    statusModerate: 'Орташа',
    statusSupport: 'Итибар керек',
    visOpen: 'Ашық',
    visClosed: 'Жабық',
    weakestNote: 'Тийкарғы дыққат',
    noDataNote: 'Танланған фильтр бойынша мағлыўмат жоқ',
    footerPrefix: 'Notiq-Kids Логопедиялық Платформасы',
    signatureLabel: 'Имза',
    verifiedReportTag: 'РӘСМИЙ ТАҲЛИЛ ЕСАБАТЫ',
    target80: '80% мақсет',
  },
};

function sanitizeSlug(raw: string): string {
  return (
    (raw || 'report')
      .trim()
      .replace(/[^\p{L}\p{N}_-]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || 'report'
  );
}

function sanitizeSheetName(raw: string): string {
  return raw.replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Sheet';
}

export function formatFilterSummaryText(
  filter: AnalyticsFilterState,
  lang: AppLanguage,
  studentName?: string
): string {
  const copy = EXPORT_COPY[lang] || EXPORT_COPY.uz;
  const gradePart = filter.grade === 'ALL' ? copy.allClasses : filter.grade;
  const studentPart =
    filter.studentId === 'ALL' ? copy.allStudents : studentName || filter.studentId;
  const datePart =
    filter.datePreset === 'all' || (!filter.dateFrom && !filter.dateTo)
      ? copy.allTime
      : `${filter.dateFrom || '...'} — ${filter.dateTo || '...'}`;
  return `${gradePart} · ${studentPart} · ${datePart}`;
}

function autoSizeSheetColumns(rows: Array<Array<string | number>>): Array<{ wch: number }> {
  const widths: number[] = [];
  for (const row of rows) {
    row.forEach((cell, idx) => {
      const len = String(cell ?? '').length + 3;
      widths[idx] = Math.min(44, Math.max(widths[idx] || 10, len));
    });
  }
  return widths.map((wch) => ({ wch }));
}

// ---------------------------------------------------------------------------
// 1. MULTI-SHEET EXCEL (.xlsx) WORKBOOK BUILDERS
// ---------------------------------------------------------------------------

export interface StudioExportInput {
  lang: AppLanguage;
  teacherName: string;
  branding?: PdfReportBranding;
  filter: AnalyticsFilterState;
  selectedStudentName?: string;
  stats: StudioMasteryStats;
  leaderboard?: StudentLeaderboardEntry[];
  students: StudentProfile[];
  courseRows: StudioCourseAnalyticsRow[];
}

export async function buildStudioWorkbook(input: StudioExportInput) {
  const XLSX = await import('xlsx');
  const copy = EXPORT_COPY[input.lang] || EXPORT_COPY.uz;
  const branding = input.branding || createDefaultPdfBranding(input.lang);
  const todayIso = new Date().toISOString().slice(0, 10);
  const filterSummary = formatFilterSummaryText(
    input.filter,
    input.lang,
    input.selectedStudentName
  );
  const totalExercises = input.stats.weeklyTrend.reduce((s, p) => s + p.exercisesCount, 0);

  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary
  const summaryRows: Array<Array<string | number>> = [
    [branding.organizationName],
    [copy.studioReportTitle],
    [],
    [copy.teacherLabel, `${input.teacherName}${branding.teacherRoleTitle ? ` (${branding.teacherRoleTitle})` : ''}`],
    [copy.dateLabel, todayIso],
    [copy.filterLabel, filterSummary],
    [],
    [copy.colMetric, copy.colValue],
    [copy.kpiStudents, input.stats.totalStudentsEvaluated],
    [copy.kpiAvgMastery, `${input.stats.overallMasteryPct}%`],
    [copy.kpiMasteredCount, input.stats.masteredStudentsCount],
    [copy.kpiPeriodExercises, totalExercises],
    [],
    [copy.tierChartTitle, copy.colStudentCount, '%'],
    ...input.stats.tierDistribution.map((t) => [
      copy.tierLabels[t.key],
      t.count,
      `${t.pct}%`,
    ]),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = autoSizeSheetColumns(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, sanitizeSheetName(copy.sheetSummary));

  // Sheet 2: Student Stars & Activity Leaderboard
  const leaderboardEntries = input.leaderboard || [];
  const lbRows: Array<Array<string | number>> = [
    [
      copy.colRank,
      copy.colStudentName,
      copy.colGrade,
      copy.colStars,
      copy.colActivity,
      copy.colLessons,
      copy.colActiveDays,
      copy.colAvgAcc,
      copy.colUpdated,
    ],
    ...leaderboardEntries.map((e) => [
      e.rank,
      e.name,
      e.grade,
      e.stars,
      e.activityCount,
      e.completedLessons,
      e.activeDays,
      e.accuracyRate,
      e.lastActiveDate || '—',
    ]),
  ];
  const wsLb = XLSX.utils.aoa_to_sheet(lbRows);
  wsLb['!cols'] = autoSizeSheetColumns(lbRows);
  XLSX.utils.book_append_sheet(wb, wsLb, sanitizeSheetName(copy.sheetLeaderboard));

  // Sheet 3: Sounds
  const statusLabel = (s: SoundMasteryBarDatum['status']) =>
    s === 'strong' ? copy.statusStrong : s === 'moderate' ? copy.statusModerate : copy.statusSupport;
  const soundRows: Array<Array<string | number>> = [
    [copy.colSound, copy.colAvgAcc, copy.colStudentCount, copy.colCourseCount, copy.colStatus],
    ...input.stats.soundMasteryBars.map((s) => [
      s.sound,
      s.avgAccuracy,
      s.studentCount,
      s.courseCount,
      s.studentCount > 0 ? statusLabel(s.status) : '—',
    ]),
  ];
  const wsSounds = XLSX.utils.aoa_to_sheet(soundRows);
  wsSounds['!cols'] = autoSizeSheetColumns(soundRows);
  XLSX.utils.book_append_sheet(wb, wsSounds, sanitizeSheetName(copy.sheetSounds));

  // Sheet 4: Activity Trend
  const trendRows: Array<Array<string | number>> = [
    [copy.colPeriod, copy.colExercises, copy.colAvgAcc, copy.colActiveStudents],
    ...input.stats.weeklyTrend.map((p) => [
      p.endDateKey && p.endDateKey !== p.dateKey
        ? `${p.dateKey}..${p.endDateKey}`
        : `${p.dateKey} (${p.dayLabel})`,
      p.exercisesCount,
      p.avgAccuracy,
      p.activeStudents,
    ]),
  ];
  const wsTrend = XLSX.utils.aoa_to_sheet(trendRows);
  wsTrend['!cols'] = autoSizeSheetColumns(trendRows);
  XLSX.utils.book_append_sheet(wb, wsTrend, sanitizeSheetName(copy.sheetTrend));

  // Sheet 5: Students Table
  const studentRows: Array<Array<string | number>> = [
    [
      copy.colStudentName,
      copy.colGrade,
      copy.colAge,
      copy.colAvgAcc,
      copy.colCompleted,
      'R (%)',
      'L (%)',
      'S (%)',
      'SH (%)',
      'CH (%)',
      'Q (%)',
    ],
    ...input.students.map((st) => [
      st.name,
      st.grade || '—',
      st.age || '',
      st.accuracyRate ?? 0,
      st.totalExercisesCompleted ?? 0,
      st.pronunciationScores?.R ?? '',
      st.pronunciationScores?.L ?? '',
      st.pronunciationScores?.S ?? '',
      st.pronunciationScores?.SH ?? '',
      st.pronunciationScores?.CH ?? '',
      st.pronunciationScores?.Q ?? '',
    ]),
  ];
  const wsStudents = XLSX.utils.aoa_to_sheet(studentRows);
  wsStudents['!cols'] = autoSizeSheetColumns(studentRows);
  XLSX.utils.book_append_sheet(wb, wsStudents, sanitizeSheetName(copy.sheetStudents));

  // Sheet 6: Courses & Attendance
  const courseRows: Array<Array<string | number>> = [
    [
      copy.colCourseTitle,
      copy.colVisibility,
      copy.colTargetSound,
      copy.colGrade,
      copy.colStudentCount,
      copy.colLessons,
      copy.colProgress,
      copy.colAttendance,
    ],
    ...input.courseRows.map((c) => [
      c.title,
      c.visibility === 'closed' ? copy.visClosed : copy.visOpen,
      c.targetSound || 'ALL',
      c.gradeLevel || '—',
      c.enrolledCount,
      c.lessonCount,
      c.avgProgress,
      c.attendancePct !== null ? c.attendancePct : '—',
    ]),
  ];
  const wsCourses = XLSX.utils.aoa_to_sheet(courseRows);
  wsCourses['!cols'] = autoSizeSheetColumns(courseRows);
  XLSX.utils.book_append_sheet(wb, wsCourses, sanitizeSheetName(copy.sheetCourses));

  const fileName = `Notiq-Kids-Studio-Analytics-${todayIso}.xlsx`;
  return { XLSX, wb, fileName };
}

export async function exportStudioAnalyticsExcel(input: StudioExportInput): Promise<string> {
  const { XLSX, wb, fileName } = await buildStudioWorkbook(input);
  XLSX.writeFile(wb, fileName);
  return fileName;
}

export interface CourseExportInput {
  lang: AppLanguage;
  teacherName: string;
  branding?: PdfReportBranding;
  course: CourseDetailView;
  modules: CourseModuleRecord[];
  enrollments: CourseEnrollmentMemberView[];
  studentGradeMap: Record<string, string>;
  filter: AnalyticsFilterState;
  selectedStudentName?: string;
  stats: CourseMasteryStats;
}

export async function buildCourseWorkbook(input: CourseExportInput) {
  const XLSX = await import('xlsx');
  const copy = EXPORT_COPY[input.lang] || EXPORT_COPY.uz;
  const branding = input.branding || createDefaultPdfBranding(input.lang);
  const todayIso = new Date().toISOString().slice(0, 10);
  const filterSummary = formatFilterSummaryText(
    input.filter,
    input.lang,
    input.selectedStudentName
  );

  const wb = XLSX.utils.book_new();

  // Sheet 1: Course Summary
  const summaryRows: Array<Array<string | number>> = [
    [branding.organizationName],
    [input.course.title],
    [],
    [copy.teacherLabel, input.teacherName || input.course.teacherName],
    [copy.dateLabel, todayIso],
    [copy.filterLabel, filterSummary],
    [copy.colTargetSound, input.course.targetSound || 'ALL'],
    [copy.colVisibility, input.course.visibility === 'closed' ? copy.visClosed : copy.visOpen],
    [],
    [copy.colMetric, copy.colValue],
    [copy.kpiStudents, input.stats.totalEnrolled],
    [copy.kpiAvgProgress, `${input.stats.overallAvgProgress}%`],
    [copy.kpiAvgScore, input.stats.overallAvgScore !== null ? `${input.stats.overallAvgScore}%` : '—'],
    [copy.kpiLessons, input.stats.totalLessons],
    [],
    [copy.tierChartTitle, copy.colStudentCount, '%'],
    ...input.stats.tierDistribution.map((t) => [
      copy.tierLabels[t.key],
      t.count,
      `${t.pct}%`,
    ]),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = autoSizeSheetColumns(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, sanitizeSheetName(copy.sheetSummary));

  // Sheet 2: Modules Breakdown
  const modRows: Array<Array<string | number>> = [
    ['#', copy.colModule, copy.colLessons, copy.colCompleted, copy.colProgress],
    ...input.stats.moduleBars.map((m) => [
      m.indexLabel,
      m.title,
      m.lessonCount,
      `${m.completedTotal}/${m.possibleTotal}`,
      m.avgCompletionPct,
    ]),
  ];
  const wsMod = XLSX.utils.aoa_to_sheet(modRows);
  wsMod['!cols'] = autoSizeSheetColumns(modRows);
  XLSX.utils.book_append_sheet(wb, wsMod, sanitizeSheetName(copy.sheetModules));

  // Sheet 3: Per-Lesson Completion
  const lessonRows: Array<Array<string | number>> = [
    [
      copy.colModule,
      copy.colLessonTitle,
      copy.colTargetSound,
      copy.colDuration,
      copy.colCompleted,
      copy.colProgress,
    ],
    ...input.modules.flatMap((mod, mIdx) =>
      mod.lessons.map((les, lIdx) => {
        const metric = input.stats.lessonCompletionMap[les.id];
        return [
          `M${mIdx + 1}: ${mod.title}`,
          `${mIdx + 1}.${lIdx + 1} ${les.title}`,
          les.targetSound || input.course.targetSound || 'ALL',
          les.durationMin,
          metric ? `${metric.completedCount}/${metric.totalEnrolled}` : '0/0',
          metric ? metric.completionPct : 0,
        ];
      })
    ),
  ];
  const wsLessons = XLSX.utils.aoa_to_sheet(lessonRows);
  wsLessons['!cols'] = autoSizeSheetColumns(lessonRows);
  XLSX.utils.book_append_sheet(wb, wsLessons, sanitizeSheetName(copy.sheetLessons));

  // Sheet 4: Enrolled Students Progress
  const enrRows: Array<Array<string | number>> = [
    [
      copy.colStudentName,
      copy.colGrade,
      copy.colCompleted,
      copy.colProgress,
      copy.colScore,
      copy.colUpdated,
    ],
    ...input.enrollments.map((e) => [
      e.studentName,
      input.studentGradeMap[e.studentId] || '—',
      `${(e.completedLessonIds || []).length}/${input.stats.totalLessons}`,
      e.progressPercent ?? 0,
      typeof e.averageScore === 'number' ? e.averageScore : '—',
      (e.updatedAt || e.enrolledAt || '').slice(0, 10) || '—',
    ]),
  ];
  const wsEnr = XLSX.utils.aoa_to_sheet(enrRows);
  wsEnr['!cols'] = autoSizeSheetColumns(enrRows);
  XLSX.utils.book_append_sheet(wb, wsEnr, sanitizeSheetName(copy.sheetStudents));

  const fileName = `Notiq-Kids-Course-${sanitizeSlug(input.course.title)}-${todayIso}.xlsx`;
  return { XLSX, wb, fileName };
}

export async function exportCourseAnalyticsExcel(input: CourseExportInput): Promise<string> {
  const { XLSX, wb, fileName } = await buildCourseWorkbook(input);
  XLSX.writeFile(wb, fileName);
  return fileName;
}

// ---------------------------------------------------------------------------
// 2. HIGH-DPI CANVAS2D + jsPDF BRANDED INSTITUTIONAL REPORT BUILDERS
// ---------------------------------------------------------------------------

function createA4Canvas() {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return { canvas, ctx };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function loadCanvasImage(dataUrl: string): Promise<HTMLImageElement | null> {
  if (!dataUrl || typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function drawDefaultNotiqCrest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  // Emerald crest shield inside white logo frame
  drawRoundedRect(ctx, x + 8, y + 8, size - 16, size - 16, 16);
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, '#059669');
  grad.addColorStop(1, '#047857');
  ctx.fillStyle = grad;
  ctx.fill();

  // Inner subtle ring
  drawRoundedRect(ctx, x + 13, y + 13, size - 26, size - 26, 12);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Acoustic wave arcs at top
  const cx = x + size / 2;
  const cy = y + size * 0.42;
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  [12, 20].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.82, -Math.PI * 0.18);
    ctx.stroke();
  });

  // Star dot accent
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Bold NK monogram
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 26px ${FONT_SANS}`;
  const text = 'NK';
  ctx.fillText(text, cx - ctx.measureText(text).width / 2, y + size - 24);
}

function drawBrandedHeaderBand(
  ctx: CanvasRenderingContext2D,
  branding: PdfReportBranding,
  logoImg: HTMLImageElement | null,
  reportTitle: string,
  metaLine: string,
  filterLine: string,
  reportTag: string
) {
  // Deep institutional slate header with subtle radial emerald wash
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, PAGE_W, HEADER_H);

  const glow = ctx.createLinearGradient(0, 0, PAGE_W, HEADER_H);
  glow.addColorStop(0, 'rgba(5, 150, 105, 0.24)');
  glow.addColorStop(0.55, 'rgba(15, 23, 42, 0)');
  glow.addColorStop(1, 'rgba(2, 132, 199, 0.14)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, PAGE_W, HEADER_H);

  // Top emerald accent bar + bottom hairline
  ctx.fillStyle = '#059669';
  ctx.fillRect(0, 0, PAGE_W, 8);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, HEADER_H - 2, PAGE_W, 2);

  const mx = 64;
  const logoSize = 112;
  const logoX = mx;
  const logoY = 38;

  // White rounded emblem frame
  drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 18);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (logoImg) {
    const pad = 10;
    const box = logoSize - pad * 2;
    const ratio = Math.min(box / (logoImg.width || 1), box / (logoImg.height || 1));
    const dw = (logoImg.width || box) * ratio;
    const dh = (logoImg.height || box) * ratio;
    const dx = logoX + (logoSize - dw) / 2;
    const dy = logoY + (logoSize - dh) / 2;
    ctx.drawImage(logoImg, dx, dy, dw, dh);
  } else {
    drawDefaultNotiqCrest(ctx, logoX, logoY, logoSize);
  }

  // Right text column
  const tx = logoX + logoSize + 28;
  const maxW = PAGE_W - tx - mx;

  // Organization Name + right-aligned official report tag
  ctx.fillStyle = '#34d399';
  ctx.font = `700 13px ${FONT_SANS}`;
  const tagW = ctx.measureText(reportTag).width;
  ctx.fillText(reportTag, PAGE_W - mx - tagW, 52);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 26px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, branding.organizationName, maxW - tagW - 24), tx, 58);

  if (branding.organizationSubtitle) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = `500 15px ${FONT_SANS}`;
    ctx.fillText(fitText(ctx, branding.organizationSubtitle, maxW), tx, 84);
  }

  // Subtle horizontal divider inside header
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(tx, 98);
  ctx.lineTo(PAGE_W - mx, 98);
  ctx.stroke();

  // Main Report Title
  ctx.fillStyle = '#f8fafc';
  ctx.font = `800 24px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, reportTitle, maxW), tx, 132);

  // Meta & Filter Lines
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `600 14px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, metaLine, maxW), tx, 162);

  ctx.fillStyle = '#94a3b8';
  ctx.font = `500 14px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, filterLine, maxW), tx, 188);
}

function drawSignatureConfirmationBlock(
  ctx: CanvasRenderingContext2D,
  branding: PdfReportBranding,
  teacherName: string,
  dateIso: string,
  signatureLabel: string
) {
  if (!branding.showSignatureBlock) return;
  const mx = 64;
  const contentW = PAGE_W - mx * 2;
  const blockH = 92;
  const blockY = PAGE_H - 86 - blockH;

  drawRoundedRect(ctx, mx, blockY, contentW, blockH, 12);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Left: Organization Name & Address
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 15px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, branding.organizationName, contentW * 0.48), mx + 20, blockY + 34);

  if (branding.addressLine) {
    ctx.fillStyle = '#475569';
    ctx.font = `500 13px ${FONT_SANS}`;
    ctx.fillText(fitText(ctx, branding.addressLine, contentW * 0.48), mx + 20, blockY + 60);
  }

  // Right: Teacher name, role, signature line & date
  const rightX = mx + contentW * 0.52;
  const rightW = contentW * 0.48 - 20;

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 15px ${FONT_SANS}`;
  ctx.fillText(
    fitText(
      ctx,
      `${teacherName}${branding.teacherRoleTitle ? ` · ${branding.teacherRoleTitle}` : ''}`,
      rightW
    ),
    rightX,
    blockY + 34
  );

  ctx.fillStyle = '#475569';
  ctx.font = `600 13px ${FONT_SANS}`;
  const sigText = `${signatureLabel}: ________________________   ·   ${dateIso}`;
  ctx.fillText(fitText(ctx, sigText, rightW), rightX, blockY + 62);
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  prefix: string,
  pageNum: number,
  totalPages: number
) {
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, PAGE_H - 66);
  ctx.lineTo(PAGE_W - 64, PAGE_H - 66);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = `500 13px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, prefix, PAGE_W - 220), 64, PAGE_H - 38);

  const pageText = `${pageNum} / ${totalPages}`;
  const tw = ctx.measureText(pageText).width;
  ctx.fillText(pageText, PAGE_W - 64 - tw, PAGE_H - 38);
}

function drawKpiRow(
  ctx: CanvasRenderingContext2D,
  y: number,
  items: Array<{ label: string; value: string; accent?: string }>
) {
  const mx = 64;
  const gap = 18;
  const cardW = (PAGE_W - mx * 2 - gap * (items.length - 1)) / items.length;
  const cardH = 100;

  items.forEach((item, idx) => {
    const x = mx + idx * (cardW + gap);
    drawRoundedRect(ctx, x, y, cardW, cardH, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = `600 15px ${FONT_SANS}`;
    ctx.fillText(fitText(ctx, item.label, cardW - 36), x + 18, y + 34);

    ctx.fillStyle = item.accent || '#0f172a';
    ctx.font = `800 30px ${FONT_SANS}`;
    ctx.fillText(fitText(ctx, item.value, cardW - 36), x + 18, y + 76);
  });
}

function drawDonutSection(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  centerValue: string,
  tiers: MasteryTierDatum[],
  tierLabels: Record<MasteryTierKey, string>
) {
  drawRoundedRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 19px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, title, w - 40), x + 24, y + 38);

  const cx = x + 124;
  const cy = y + h / 2 + 16;
  const outerR = 78;
  const innerR = 50;

  const total = tiers.reduce((s, t) => s + t.count, 0);
  if (total === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerR, Math.PI * 2, 0, true);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
  } else {
    let startAngle = -Math.PI / 2;
    for (const tier of tiers) {
      if (tier.count <= 0) continue;
      const slice = (tier.count / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, startAngle, startAngle + slice);
      ctx.arc(cx, cy, innerR, startAngle + slice, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = tier.color;
      ctx.fill();
      startAngle += slice;
    }
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = `800 25px ${FONT_SANS}`;
  const cvW = ctx.measureText(centerValue).width;
  ctx.fillText(centerValue, cx - cvW / 2, cy + 8);

  const lx = x + 230;
  const lw = w - 254;
  let ly = y + 88;
  for (const tier of tiers) {
    ctx.fillStyle = tier.color;
    drawRoundedRect(ctx, lx, ly - 11, 12, 12, 3);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.font = `600 14px ${FONT_SANS}`;
    ctx.fillText(fitText(ctx, tierLabels[tier.key], lw - 84), lx + 20, ly);

    const valText = `${tier.count} (${tier.pct}%)`;
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 14px ${FONT_SANS}`;
    const vw = ctx.measureText(valText).width;
    ctx.fillText(valText, lx + lw - vw, ly);

    drawRoundedRect(ctx, lx, ly + 10, lw, 8, 4);
    ctx.fillStyle = '#f1f5f9';
    ctx.fill();
    if (tier.pct > 0) {
      drawRoundedRect(ctx, lx, ly + 10, Math.max(8, (lw * tier.pct) / 100), 8, 4);
      ctx.fillStyle = tier.color;
      ctx.fill();
    }

    ly += 52;
  }
}

function drawVerticalBarChart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  targetLabel: string,
  bars: Array<{ label: string; value: number; color: string }>,
  emptyNote: string,
  footerCallout?: string
) {
  drawRoundedRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 19px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, title, w - 48), x + 24, y + 38);

  if (bars.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = `500 15px ${FONT_SANS}`;
    ctx.fillText(emptyNote, x + 24, y + h / 2);
    return;
  }

  const plotX = x + 64;
  const plotY = y + 64;
  const plotW = w - 92;
  const plotH = h - (footerCallout ? 138 : 110);

  for (const pct of [0, 50, 80, 100]) {
    const gy = plotY + plotH - (plotH * pct) / 100;
    ctx.save();
    ctx.strokeStyle = pct === 80 ? '#059669' : '#e2e8f0';
    ctx.lineWidth = pct === 80 ? 1.5 : 1;
    if (pct === 80) ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = pct === 80 ? '#059669' : '#64748b';
    ctx.font = `600 13px ${FONT_SANS}`;
    const tick = `${pct}%`;
    ctx.fillText(tick, plotX - ctx.measureText(tick).width - 10, gy + 4);
  }

  const y80 = plotY + plotH - plotH * 0.8;
  ctx.fillStyle = '#059669';
  ctx.font = `600 12px ${FONT_SANS}`;
  const tw = ctx.measureText(targetLabel).width;
  ctx.fillText(targetLabel, plotX + plotW - tw, y80 - 6);

  const slotW = plotW / bars.length;
  const barW = Math.min(46, Math.max(18, slotW * 0.56));

  bars.forEach((b, idx) => {
    const bx = plotX + idx * slotW + (slotW - barW) / 2;
    const bh = Math.max(2, (plotH * Math.max(0, Math.min(100, b.value))) / 100);
    const by = plotY + plotH - bh;

    drawRoundedRect(ctx, bx, by, barW, bh, 6);
    ctx.fillStyle = b.color;
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = `700 13px ${FONT_SANS}`;
    const valStr = `${b.value}%`;
    ctx.fillText(valStr, bx + barW / 2 - ctx.measureText(valStr).width / 2, by - 7);

    ctx.fillStyle = '#334155';
    ctx.font = `700 13px ${FONT_SANS}`;
    const lbl = fitText(ctx, b.label, slotW - 4);
    ctx.fillText(lbl, bx + barW / 2 - ctx.measureText(lbl).width / 2, plotY + plotH + 22);
  });

  if (footerCallout) {
    drawRoundedRect(ctx, x + 24, y + h - 40, w - 48, 28, 8);
    ctx.fillStyle = '#fffbeb';
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#92400e';
    ctx.font = `600 13px ${FONT_SANS}`;
    ctx.fillText(fitText(ctx, footerCallout, w - 76), x + 36, y + h - 21);
  }
}

function drawTrendChart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  points: WeeklyTrendPoint[],
  accLabel: string,
  exLabel: string,
  emptyNote: string
) {
  drawRoundedRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 19px ${FONT_SANS}`;
  ctx.fillText(fitText(ctx, title, w - 310), x + 24, y + 38);

  ctx.fillStyle = '#059669';
  ctx.fillRect(x + w - 295, y + 26, 12, 12);
  ctx.fillStyle = '#334155';
  ctx.font = `600 13px ${FONT_SANS}`;
  ctx.fillText(accLabel, x + w - 277, y + 37);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + w - 140, y + 26, 12, 12);
  ctx.fillStyle = '#334155';
  ctx.fillText(exLabel, x + w - 122, y + 37);

  if (points.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = `500 15px ${FONT_SANS}`;
    ctx.fillText(emptyNote, x + 24, y + h / 2);
    return;
  }

  const plotX = x + 64;
  const plotY = y + 64;
  const plotW = w - 108;
  const plotH = h - 110;
  const maxEx = Math.max(4, ...points.map((p) => p.exercisesCount));

  for (const pct of [0, 50, 100]) {
    const gy = plotY + plotH - (plotH * pct) / 100;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = `600 13px ${FONT_SANS}`;
    const tick = `${pct}%`;
    ctx.fillText(tick, plotX - ctx.measureText(tick).width - 10, gy + 4);
  }

  const stepX = points.length > 1 ? plotW / (points.length - 1) : 0;
  const getX = (idx: number) =>
    points.length > 1 ? plotX + idx * stepX : plotX + plotW / 2;

  ctx.beginPath();
  points.forEach((p, idx) => {
    const px = getX(idx);
    const py = plotY + plotH - (plotH * p.exercisesCount) / maxEx;
    if (idx === 0) ctx.moveTo(px, plotY + plotH);
    ctx.lineTo(px, py);
  });
  ctx.lineTo(getX(points.length - 1), plotY + plotH);
  ctx.closePath();
  ctx.fillStyle = 'rgba(2, 132, 199, 0.16)';
  ctx.fill();

  ctx.beginPath();
  points.forEach((p, idx) => {
    const px = getX(idx);
    const py = plotY + plotH - (plotH * p.exercisesCount) / maxEx;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  points.forEach((p, idx) => {
    const px = getX(idx);
    const py = plotY + plotH - (plotH * Math.max(0, Math.min(100, p.avgAccuracy))) / 100;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 3;
  ctx.stroke();

  points.forEach((p, idx) => {
    const px = getX(idx);
    const py = plotY + plotH - (plotH * Math.max(0, Math.min(100, p.avgAccuracy))) / 100;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#059669';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = `600 13px ${FONT_SANS}`;
    const lbl = fitText(ctx, p.dayLabel, 68);
    ctx.fillText(lbl, px - ctx.measureText(lbl).width / 2, plotY + plotH + 22);
  });
}

function drawTableSection(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  maxH: number,
  title: string,
  headers: string[],
  colWidths: number[],
  rows: string[][],
  emptyNote: string
) {
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 19px ${FONT_SANS}`;
  ctx.fillText(title, x, y + 22);

  const tableY = y + 36;
  const headerH = 38;
  const rowH = 36;

  drawRoundedRect(ctx, x, tableY, w, headerH, 8);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  let cx = x + 14;
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 13px ${FONT_SANS}`;
  headers.forEach((h, idx) => {
    const cw = colWidths[idx] * w;
    ctx.fillText(fitText(ctx, h, cw - 14), cx, tableY + 24);
    cx += cw;
  });

  if (rows.length === 0) {
    drawRoundedRect(ctx, x, tableY + headerH + 6, w, 48, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = `500 14px ${FONT_SANS}`;
    ctx.fillText(emptyNote, x + 18, tableY + headerH + 35);
    return tableY + headerH + 60;
  }

  const maxRows = Math.max(1, Math.floor((maxH - 36 - headerH) / rowH));
  const slice = rows.slice(0, maxRows);

  slice.forEach((row, rIdx) => {
    const ry = tableY + headerH + rIdx * rowH;
    ctx.fillStyle = rIdx % 2 === 0 ? '#ffffff' : '#f8fafc';
    ctx.fillRect(x, ry, w, rowH);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, ry + rowH);
    ctx.lineTo(x + w, ry + rowH);
    ctx.stroke();

    let rx = x + 14;
    row.forEach((cell, cIdx) => {
      const cw = colWidths[cIdx] * w;
      ctx.fillStyle = cIdx === 0 ? '#0f172a' : '#334155';
      ctx.font = cIdx === 0 ? `700 13px ${FONT_SANS}` : `500 13px ${FONT_SANS}`;
      ctx.fillText(fitText(ctx, cell, cw - 14), rx, ry + 23);
      rx += cw;
    });
  });

  return tableY + headerH + slice.length * rowH + 14;
}

export async function exportStudioAnalyticsPdf(input: StudioExportInput): Promise<string> {
  const copy = EXPORT_COPY[input.lang] || EXPORT_COPY.uz;
  const branding = input.branding || createDefaultPdfBranding(input.lang);
  const logoImg = await loadCanvasImage(branding.logoDataUrl);
  const todayIso = new Date().toISOString().slice(0, 10);
  const filterSummary = formatFilterSummaryText(
    input.filter,
    input.lang,
    input.selectedStudentName
  );
  const totalExercises = input.stats.weeklyTrend.reduce((s, p) => s + p.exercisesCount, 0);
  const metaLine = `${copy.teacherLabel}: ${input.teacherName}${branding.teacherRoleTitle ? ` (${branding.teacherRoleTitle})` : ''}  ·  ${copy.dateLabel}: ${todayIso}`;
  const filterLine = `${copy.filterLabel}: ${filterSummary}`;
  const footerLine = branding.addressLine
    ? `${branding.organizationName}  ·  ${branding.addressLine}`
    : `${branding.organizationName}  ·  ${copy.footerPrefix}`;

  // PAGE 1: Branded Institutional Header + 4 KPIs + Donut + Sound Mastery + Trend + Course Progress
  const page1 = createA4Canvas();
  const c1 = page1.ctx;

  drawBrandedHeaderBand(
    c1,
    branding,
    logoImg,
    copy.studioReportTitle,
    metaLine,
    filterLine,
    copy.verifiedReportTag
  );

  drawKpiRow(c1, HEADER_H + 24, [
    { label: copy.kpiStudents, value: String(input.stats.totalStudentsEvaluated) },
    {
      label: copy.kpiAvgMastery,
      value: `${input.stats.overallMasteryPct}%`,
      accent: '#059669',
    },
    {
      label: copy.kpiMasteredCount,
      value: String(input.stats.masteredStudentsCount),
      accent: '#059669',
    },
    {
      label: copy.kpiPeriodExercises,
      value: String(totalExercises),
      accent: '#0284c7',
    },
  ]);

  const mx = 64;
  const contentW = PAGE_W - mx * 2;
  const halfGap = 20;
  const leftW = Math.floor(contentW * 0.47);
  const rightW = contentW - leftW - halfGap;

  drawDonutSection(
    c1,
    mx,
    HEADER_H + 148,
    leftW,
    348,
    copy.tierChartTitle,
    `${input.stats.overallMasteryPct}%`,
    input.stats.tierDistribution,
    copy.tierLabels
  );

  const soundBars = input.stats.soundMasteryBars.map((s) => ({
    label: s.sound,
    value: s.avgAccuracy,
    color:
      s.studentCount === 0
        ? '#cbd5e1'
        : s.status === 'strong'
          ? '#059669'
          : s.status === 'moderate'
            ? '#d97706'
            : '#e11d48',
  }));
  const weakestCallout =
    input.stats.weakestSound && input.stats.weakestSound.avgAccuracy < 80
      ? `${copy.weakestNote}: ${input.stats.weakestSound.sound} (${input.stats.weakestSound.avgAccuracy}%)`
      : undefined;

  drawVerticalBarChart(
    c1,
    mx + leftW + halfGap,
    HEADER_H + 148,
    rightW,
    348,
    copy.soundChartTitle,
    copy.target80,
    input.stats.hasRealSoundData ? soundBars : [],
    copy.noDataNote,
    weakestCallout
  );

  drawTrendChart(
    c1,
    mx,
    HEADER_H + 518,
    contentW,
    344,
    copy.trendChartTitle,
    input.stats.hasRealWeeklyData ? input.stats.weeklyTrend : [],
    copy.colAvgAcc,
    copy.colExercises,
    copy.noDataNote
  );

  const courseBars = input.courseRows.slice(0, 7).map((c) => ({
    label: c.title,
    value: c.avgProgress,
    color: c.avgProgress >= 80 ? '#059669' : c.avgProgress >= 50 ? '#d97706' : '#0284c7',
  }));

  drawVerticalBarChart(
    c1,
    mx,
    HEADER_H + 884,
    contentW,
    340,
    copy.courseChartTitle,
    copy.target80,
    courseBars,
    copy.noDataNote
  );

  drawFooter(c1, footerLine, 1, 2);

  // PAGE 2: Student Stars & Activity Leaderboard + Courses Summary + Official Signature Block
  const page2 = createA4Canvas();
  const c2 = page2.ctx;

  drawBrandedHeaderBand(
    c2,
    branding,
    logoImg,
    copy.leaderboardTableTitle,
    metaLine,
    filterLine,
    copy.verifiedReportTag
  );

  const lbEntries = input.leaderboard || [];
  const lbTableRows =
    lbEntries.length > 0
      ? lbEntries.map((e) => [
          `#${e.rank}`,
          e.name,
          e.grade,
          `★ ${e.stars}`,
          String(e.activityCount),
          String(e.activeDays),
          `${e.accuracyRate}%`,
        ])
      : input.students.map((st, idx) => [
          `#${idx + 1}`,
          st.name,
          st.grade || '—',
          '—',
          String(st.totalExercisesCompleted ?? 0),
          '—',
          `${st.accuracyRate ?? 0}%`,
        ]);

  const bottomLimit = branding.showSignatureBlock ? PAGE_H - 200 : PAGE_H - 96;

  const afterLbY = drawTableSection(
    c2,
    mx,
    HEADER_H + 24,
    contentW,
    720,
    `${copy.leaderboardTableTitle} (${lbTableRows.length})`,
    [
      copy.colRank,
      copy.colStudentName,
      copy.colGrade,
      copy.colStars,
      copy.colActivity,
      copy.colActiveDays,
      copy.colAvgAcc,
    ],
    [0.07, 0.31, 0.13, 0.13, 0.12, 0.11, 0.13],
    lbTableRows,
    copy.noDataNote
  );

  const courseTableRows = input.courseRows.map((row) => [
    row.title,
    row.visibility === 'closed' ? copy.visClosed : copy.visOpen,
    String(row.enrolledCount),
    `${row.avgProgress}%`,
    row.attendancePct !== null ? `${row.attendancePct}%` : '—',
  ]);

  const courseStartY = Math.min(afterLbY + 22, bottomLimit - 240);
  drawTableSection(
    c2,
    mx,
    courseStartY,
    contentW,
    Math.max(220, bottomLimit - courseStartY),
    `${copy.sheetCourses} (${input.courseRows.length})`,
    [
      copy.colCourseTitle,
      copy.colVisibility,
      copy.colStudentCount,
      copy.colProgress,
      copy.colAttendance,
    ],
    [0.42, 0.14, 0.14, 0.15, 0.15],
    courseTableRows,
    copy.noDataNote
  );

  drawSignatureConfirmationBlock(c2, branding, input.teacherName, todayIso, copy.signatureLabel);
  drawFooter(c2, footerLine, 2, 2);

  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  pdf.addImage(page1.canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  pdf.addPage();
  pdf.addImage(page2.canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  const fileName = `Notiq-Kids-Studio-Analytics-${todayIso}.pdf`;
  pdf.save(fileName);
  return fileName;
}

export async function exportCourseAnalyticsPdf(input: CourseExportInput): Promise<string> {
  const copy = EXPORT_COPY[input.lang] || EXPORT_COPY.uz;
  const branding = input.branding || createDefaultPdfBranding(input.lang);
  const logoImg = await loadCanvasImage(branding.logoDataUrl);
  const todayIso = new Date().toISOString().slice(0, 10);
  const filterSummary = formatFilterSummaryText(
    input.filter,
    input.lang,
    input.selectedStudentName
  );
  const mx = 64;
  const contentW = PAGE_W - mx * 2;
  const resolvedTeacher = input.teacherName || input.course.teacherName;
  const metaLine = `${copy.teacherLabel}: ${resolvedTeacher}${branding.teacherRoleTitle ? ` (${branding.teacherRoleTitle})` : ''}  ·  ${copy.colTargetSound}: ${input.course.targetSound}  ·  ${copy.dateLabel}: ${todayIso}`;
  const filterLine = `${copy.filterLabel}: ${filterSummary}`;
  const footerLine = branding.addressLine
    ? `${branding.organizationName}  ·  ${branding.addressLine}`
    : `${branding.organizationName}  ·  ${copy.footerPrefix}`;

  // PAGE 1: Branded Header + KPIs + Module Bar Chart + Tier Donut + Modules Table
  const page1 = createA4Canvas();
  const c1 = page1.ctx;

  drawBrandedHeaderBand(
    c1,
    branding,
    logoImg,
    `${copy.courseReportTitle} · ${input.course.title}`,
    metaLine,
    filterLine,
    copy.verifiedReportTag
  );

  drawKpiRow(c1, HEADER_H + 24, [
    { label: copy.kpiStudents, value: String(input.stats.totalEnrolled) },
    {
      label: copy.kpiAvgProgress,
      value: `${input.stats.overallAvgProgress}%`,
      accent: '#059669',
    },
    {
      label: copy.kpiAvgScore,
      value: input.stats.overallAvgScore !== null ? `${input.stats.overallAvgScore}%` : '—',
      accent: '#0284c7',
    },
    { label: copy.kpiLessons, value: String(input.stats.totalLessons) },
  ]);

  const halfGap = 20;
  const leftW = Math.floor(contentW * 0.54);
  const rightW = contentW - leftW - halfGap;

  const moduleBars = input.stats.moduleBars.map((m) => ({
    label: m.indexLabel,
    value: m.avgCompletionPct,
    color:
      m.avgCompletionPct >= 80 ? '#059669' : m.avgCompletionPct >= 50 ? '#d97706' : '#e11d48',
  }));

  drawVerticalBarChart(
    c1,
    mx,
    HEADER_H + 148,
    leftW,
    360,
    copy.moduleChartTitle,
    copy.target80,
    moduleBars,
    copy.noDataNote
  );

  drawDonutSection(
    c1,
    mx + leftW + halfGap,
    HEADER_H + 148,
    rightW,
    360,
    copy.tierChartTitle,
    `${input.stats.overallAvgProgress}%`,
    input.stats.tierDistribution,
    copy.tierLabels
  );

  const moduleTableRows = input.stats.moduleBars.map((m) => [
    `${m.indexLabel} · ${m.title}`,
    String(m.lessonCount),
    `${m.completedTotal}/${m.possibleTotal}`,
    `${m.avgCompletionPct}%`,
  ]);

  drawTableSection(
    c1,
    mx,
    HEADER_H + 534,
    contentW,
    680,
    copy.sheetModules,
    [copy.colModule, copy.colLessons, copy.colCompleted, copy.colProgress],
    [0.52, 0.14, 0.18, 0.16],
    moduleTableRows,
    copy.noDataNote
  );

  drawFooter(c1, footerLine, 1, 2);

  // PAGE 2: Per-Lesson Breakdown + Enrolled Students Progress + Official Signature Block
  const page2 = createA4Canvas();
  const c2 = page2.ctx;

  drawBrandedHeaderBand(
    c2,
    branding,
    logoImg,
    `${input.course.title} · ${copy.lessonsTableTitle}`,
    metaLine,
    filterLine,
    copy.verifiedReportTag
  );

  const lessonTableRows = input.modules.flatMap((mod, mIdx) =>
    mod.lessons.map((les, lIdx) => {
      const m = input.stats.lessonCompletionMap[les.id];
      return [
        `${mIdx + 1}.${lIdx + 1} ${les.title}`,
        mod.title,
        les.targetSound || input.course.targetSound || 'ALL',
        m ? `${m.completedCount}/${m.totalEnrolled}` : '0/0',
        `${m ? m.completionPct : 0}%`,
      ];
    })
  );

  const bottomLimit = branding.showSignatureBlock ? PAGE_H - 200 : PAGE_H - 96;

  const afterLessonsY = drawTableSection(
    c2,
    mx,
    HEADER_H + 24,
    contentW,
    680,
    `${copy.lessonsTableTitle} (${input.stats.totalLessons})`,
    [copy.colLessonTitle, copy.colModule, copy.colTargetSound, copy.colCompleted, copy.colProgress],
    [0.34, 0.28, 0.12, 0.13, 0.13],
    lessonTableRows,
    copy.noDataNote
  );

  const studentRows = input.enrollments.map((e) => [
    e.studentName,
    input.studentGradeMap[e.studentId] || '—',
    `${(e.completedLessonIds || []).length}/${input.stats.totalLessons}`,
    `${e.progressPercent ?? 0}%`,
    typeof e.averageScore === 'number' ? `${e.averageScore}%` : '—',
  ]);

  const studentStartY = Math.min(afterLessonsY + 22, bottomLimit - 240);
  drawTableSection(
    c2,
    mx,
    studentStartY,
    contentW,
    Math.max(220, bottomLimit - studentStartY),
    `${copy.sheetStudents} (${input.enrollments.length})`,
    [copy.colStudentName, copy.colGrade, copy.colCompleted, copy.colProgress, copy.colScore],
    [0.34, 0.16, 0.18, 0.16, 0.16],
    studentRows,
    copy.noDataNote
  );

  drawSignatureConfirmationBlock(c2, branding, resolvedTeacher, todayIso, copy.signatureLabel);
  drawFooter(c2, footerLine, 2, 2);

  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  pdf.addImage(page1.canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  pdf.addPage();
  pdf.addImage(page2.canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  const fileName = `Notiq-Kids-Course-${sanitizeSlug(input.course.title)}-${todayIso}.pdf`;
  pdf.save(fileName);
  return fileName;
}
