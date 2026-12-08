'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  Link2,
  Loader2,
  Plus,
  Search,
  Unlink,
  UserCheck,
  Users,
} from 'lucide-react';
import type { User } from '../../types';
import { LANGUAGE_OPTIONS, getLanguageOption, useAppLanguage } from '../../i18n';
import type { AppLanguage } from '../../i18n/types';
import {
  linkStudentsToTeacherApi,
  unlinkStudentFromTeacherApi,
  updateUserLanguageApi,
} from '../../services/authApi';

interface LogopedRelationsWorkspaceProps {
  users: User[];
  onRefreshUsers: () => Promise<void>;
  onNotice: (type: 'success' | 'error', text: string) => void;
  onQuickAddTeacher: (defaultLang: AppLanguage) => void;
}

interface WorkspaceCopy {
  heading: string;
  subtitle: string;
  addLogoped: string;
  allLanguages: string;
  logopedsUnit: string;
  unassignedUnit: string;
  searchTeachersPlaceholder: string;
  searchStudentsPlaceholder: string;
  noTeachersTitle: string;
  noTeachersSub: string;
  selectedTargetLabel: string;
  selectAsTarget: string;
  inactiveLabel: string;
  activeLabel: string;
  languageLabel: string;
  studentsCountLabel: (count: number) => string;
  showRoster: string;
  hideRoster: string;
  noAssignedStudents: string;
  unlinkAction: string;
  queueTitle: string;
  queueHintNoTeacher: string;
  queueTargetPrefix: string;
  filterUnassigned: string;
  filterAllInLang: string;
  selectAll: string;
  clearSelection: string;
  assignSelectedBtn: (count: number) => string;
  noUnassignedTitle: string;
  noUnassignedSub: string;
  showAllStudentsBtn: string;
  noMatchingStudents: string;
  assignedToPrefix: string;
  unassignedTag: string;
  linkedSuccess: (count: number, teacherName: string) => string;
  unlinkedSuccess: (studentName: string) => string;
  langUpdatedSuccess: (teacherName: string, langName: string) => string;
}

const COPY_BY_LANG: Record<AppLanguage, WorkspaceCopy> = {
  uz: {
    heading: 'Logopedlar va o‘quvchilarni til bo‘yicha biriktirish',
    subtitle:
      'Tilni tanlang, logoped kartasini belgilang va shu tildagi bir nechta o‘quvchini bir yo‘la biriktiring.',
    addLogoped: 'Logoped qo‘shish',
    allLanguages: 'Barcha tillar',
    logopedsUnit: 'logoped',
    unassignedUnit: 'biriktirilmagan',
    searchTeachersPlaceholder: 'Logoped ismi yoki email bo‘yicha qidirish...',
    searchStudentsPlaceholder: 'O‘quvchi ismi yoki email bo‘yicha qidirish...',
    noTeachersTitle: 'Ushbu til bo‘yicha logoped topilmadi',
    noTeachersSub:
      'Yangi logoped qo‘shing yoki boshqa til filtrini tanlang.',
    selectedTargetLabel: 'Tanlangan',
    selectAsTarget: 'Biriktirish uchun tanlash',
    inactiveLabel: 'Nofaol',
    activeLabel: 'Faol',
    languageLabel: 'Ish tili',
    studentsCountLabel: (n) => `${n} o‘quvchi`,
    showRoster: 'O‘quvchilar ro‘yxati',
    hideRoster: 'Ro‘yxatni yopish',
    noAssignedStudents: 'Hozircha biriktirilgan o‘quvchi yo‘q.',
    unlinkAction: 'Ajratish',
    queueTitle: 'O‘quvchilarni biriktirish navbati',
    queueHintNoTeacher:
      'Chap tarafdan faol logoped kartasini bosing — shu tildagi o‘quvchilarni bir yo‘la tanlab biriktirishingiz mumkin.',
    queueTargetPrefix: 'Maqsadli logoped:',
    filterUnassigned: 'Biriktirilmaganlar',
    filterAllInLang: 'Shu tildagi barchasi',
    selectAll: 'Barchasini tanlash',
    clearSelection: 'Tozalash',
    assignSelectedBtn: (n) =>
      n > 0 ? `Tanlanganlarni biriktirish (${n})` : 'O‘quvchilarni tanlang',
    noUnassignedTitle: 'Biriktirilmagan o‘quvchi qolmadi',
    noUnassignedSub:
      'Ushbu tildagi barcha o‘quvchilar logopedlarga biriktirilgan. Qayta taqsimlash uchun barcha o‘quvchilarni ko‘ring.',
    showAllStudentsBtn: 'Barcha o‘quvchilarni ko‘rish',
    noMatchingStudents: 'Qidiruv bo‘yicha o‘quvchi topilmadi.',
    assignedToPrefix: 'Logoped:',
    unassignedTag: 'Biriktirilmagan',
    linkedSuccess: (count, teacherName) =>
      `${count} ta o‘quvchi «${teacherName}» ga muvaffaqiyatli biriktirildi.`,
    unlinkedSuccess: (studentName) =>
      `«${studentName}» logoped ro‘yxatidan ajratildi.`,
    langUpdatedSuccess: (teacherName, langName) =>
      `«${teacherName}» ish tili «${langName}» qilib yangilandi.`,
  },
  ru: {
    heading: 'Назначение учеников логопедам по языкам',
    subtitle:
      'Выберите язык, нажмите на карточку логопеда и прикрепите сразу нескольких учеников этого языка.',
    addLogoped: 'Добавить логопеда',
    allLanguages: 'Все языки',
    logopedsUnit: 'логопедов',
    unassignedUnit: 'без логопеда',
    searchTeachersPlaceholder: 'Поиск логопеда по имени или email...',
    searchStudentsPlaceholder: 'Поиск ученика по имени или email...',
    noTeachersTitle: 'Логопеды для этого языка не найдены',
    noTeachersSub:
      'Добавьте нового логопеда или переключите языковой фильтр.',
    selectedTargetLabel: 'Выбран',
    selectAsTarget: 'Выбрать для назначения',
    inactiveLabel: 'Неактивен',
    activeLabel: 'Активен',
    languageLabel: 'Язык работы',
    studentsCountLabel: (n) => `${n} уч.`,
    showRoster: 'Список учеников',
    hideRoster: 'Скрыть список',
    noAssignedStudents: 'Пока нет прикреплённых учеников.',
    unlinkAction: 'Открепить',
    queueTitle: 'Очередь учеников на назначение',
    queueHintNoTeacher:
      'Нажмите на карточку активного логопеда слева, чтобы пакетно прикрепить учеников этого языка.',
    queueTargetPrefix: 'Выбранный логопед:',
    filterUnassigned: 'Без логопеда',
    filterAllInLang: 'Все на этом языке',
    selectAll: 'Выбрать всех',
    clearSelection: 'Сбросить',
    assignSelectedBtn: (n) =>
      n > 0 ? `Прикрепить выбранных (${n})` : 'Выберите учеников',
    noUnassignedTitle: 'Нет нераспределённых учеников',
    noUnassignedSub:
      'Все ученики этого языка уже прикреплены. Переключитесь на полный список для переназначения.',
    showAllStudentsBtn: 'Показать всех учеников',
    noMatchingStudents: 'Ученики по запросу не найдены.',
    assignedToPrefix: 'Логопед:',
    unassignedTag: 'Не назначен',
    linkedSuccess: (count, teacherName) =>
      `Успешно прикреплено учеников: ${count} → «${teacherName}».`,
    unlinkedSuccess: (studentName) =>
      `«${studentName}» откреплён от логопеда.`,
    langUpdatedSuccess: (teacherName, langName) =>
      `Язык работы «${teacherName}» изменён на «${langName}».`,
  },
  en: {
    heading: 'Language-Scoped Therapist & Batch Student Assignment',
    subtitle:
      'Filter by language, pick a therapist card, and batch-assign multiple matching students in one step.',
    addLogoped: 'Add therapist',
    allLanguages: 'All languages',
    logopedsUnit: 'therapists',
    unassignedUnit: 'unassigned',
    searchTeachersPlaceholder: 'Search therapist by name or email...',
    searchStudentsPlaceholder: 'Search student by name or email...',
    noTeachersTitle: 'No therapists found for this language',
    noTeachersSub:
      'Add a specialist for this language or switch the filter above.',
    selectedTargetLabel: 'Selected',
    selectAsTarget: 'Select as target',
    inactiveLabel: 'Inactive',
    activeLabel: 'Active',
    languageLabel: 'Language',
    studentsCountLabel: (n) => `${n} ${n === 1 ? 'student' : 'students'}`,
    showRoster: 'Assigned roster',
    hideRoster: 'Hide roster',
    noAssignedStudents: 'No students assigned yet.',
    unlinkAction: 'Unlink',
    queueTitle: 'Batch student assignment queue',
    queueHintNoTeacher:
      'Select an active therapist card on the left to batch-assign students in that language.',
    queueTargetPrefix: 'Target therapist:',
    filterUnassigned: 'Unassigned',
    filterAllInLang: 'All in language',
    selectAll: 'Select all',
    clearSelection: 'Clear',
    assignSelectedBtn: (n) =>
      n > 0 ? `Assign selected (${n})` : 'Select students',
    noUnassignedTitle: 'All students are assigned',
    noUnassignedSub:
      'Every student in this language already has a therapist. Switch to All to reassign.',
    showAllStudentsBtn: 'View all students',
    noMatchingStudents: 'No students match your search.',
    assignedToPrefix: 'Therapist:',
    unassignedTag: 'Unassigned',
    linkedSuccess: (count, teacherName) =>
      `Assigned ${count} student(s) to ${teacherName}.`,
    unlinkedSuccess: (studentName) =>
      `Unlinked ${studentName} from their therapist.`,
    langUpdatedSuccess: (teacherName, langName) =>
      `Updated ${teacherName}’s working language to ${langName}.`,
  },
  kaa: {
    heading: 'Логопедлер ҳәм оқыўшыларды тил бойынша бириктириў',
    subtitle:
      'Тилди таңлаң, логопед картасын белгилең ҳәм сол тилдеги бир неше оқыўшыны бирден бириктириң.',
    addLogoped: 'Логопед қосыў',
    allLanguages: 'Барлық тиллер',
    logopedsUnit: 'логопед',
    unassignedUnit: 'бириктирилмеген',
    searchTeachersPlaceholder: 'Логопед аты ямаса email бойынша излеў...',
    searchStudentsPlaceholder: 'Оқыўшы аты ямаса email бойынша излеў...',
    noTeachersTitle: 'Бул тил бойынша логопед табылмады',
    noTeachersSub:
      'Жаңа логопед қосың ямаса басқа тил фильтрин таңлаң.',
    selectedTargetLabel: 'Таңланған',
    selectAsTarget: 'Бириктириў ушын таңлаў',
    inactiveLabel: 'Белсенди емес',
    activeLabel: 'Белсенди',
    languageLabel: 'Жумыс тили',
    studentsCountLabel: (n) => `${n} оқыўшы`,
    showRoster: 'Оқыўшылар дизими',
    hideRoster: 'Дизимди жабыў',
    noAssignedStudents: 'Ҳәзирше бириктирилген оқыўшы жоқ.',
    unlinkAction: 'Ажыратыў',
    queueTitle: 'Оқыўшыларды бириктириў гезеги',
    queueHintNoTeacher:
      'Шеп тәрептен белсенди логопед картасын басың — сол тилдеги оқыўшыларды бирден бириктире аласыз.',
    queueTargetPrefix: 'Таңланған логопед:',
    filterUnassigned: 'Бириктирилмегенлер',
    filterAllInLang: 'Усы тилдеги барлығы',
    selectAll: 'Барлығын таңлаў',
    clearSelection: 'Тазалаў',
    assignSelectedBtn: (n) =>
      n > 0 ? `Таңланғанларды бириктириў (${n})` : 'Оқыўшыларды таңлаң',
    noUnassignedTitle: 'Бириктирилмеген оқыўшы қалмады',
    noUnassignedSub:
      'Бул тилдеги барлық оқыўшылар бириктирилген. Қайта бөлистириў ушын барлық оқыўшыларды көриң.',
    showAllStudentsBtn: 'Барлық оқыўшыларды көриў',
    noMatchingStudents: 'Излеў бойынша оқыўшы табылмады.',
    assignedToPrefix: 'Логопед:',
    unassignedTag: 'Бириктирилмеген',
    linkedSuccess: (count, teacherName) =>
      `${count} оқыўшы «${teacherName}» ға табыслы бириктирилди.`,
    unlinkedSuccess: (studentName) =>
      `«${studentName}» логопед дизиминен ажыратылды.`,
    langUpdatedSuccess: (teacherName, langName) =>
      `«${teacherName}» жумыс тили «${langName}» етип жаңаланды.`,
  },
};

function getUserLang(u: User): AppLanguage {
  return u.preferredLang || 'uz';
}

export const LogopedRelationsWorkspace: React.FC<LogopedRelationsWorkspaceProps> = ({
  users,
  onRefreshUsers,
  onNotice,
  onQuickAddTeacher,
}) => {
  const { lang } = useAppLanguage();
  const copy = COPY_BY_LANG[lang] || COPY_BY_LANG.uz;

  const [relationsLangFilter, setRelationsLangFilter] = useState<'all' | AppLanguage>('all');
  const [teacherSearch, setTeacherSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentQueueFilter, setStudentQueueFilter] = useState<'unassigned' | 'all'>('unassigned');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [expandedTeacherIds, setExpandedTeacherIds] = useState<Record<string, boolean>>({});

  const [isLinkingBatch, setIsLinkingBatch] = useState(false);
  const [busyLangTeacherId, setBusyLangTeacherId] = useState<string | null>(null);
  const [busyUnlinkStudentId, setBusyUnlinkStudentId] = useState<string | null>(null);

  const allTeachers = useMemo(
    () => users.filter((u) => u.role === 'teacher'),
    [users]
  );
  const allStudents = useMemo(
    () => users.filter((u) => u.role === 'student'),
    [users]
  );

  const teacherById = useMemo(() => {
    const map = new Map<string, User>();
    for (const t of allTeachers) {
      map.set(t.id, t);
    }
    return map;
  }, [allTeachers]);

  // Map each teacher -> their resolved student records (handles either side of relational pointers)
  const studentsByTeacherId = useMemo(() => {
    const map = new Map<string, User[]>();
    for (const t of allTeachers) {
      map.set(t.id, []);
    }
    for (const s of allStudents) {
      const assignedTid =
        (s.assignedTeacherId && teacherById.has(s.assignedTeacherId)
          ? s.assignedTeacherId
          : allTeachers.find((t) => (t.assignedStudentIds || []).includes(s.id))?.id) || '';
      if (assignedTid && map.has(assignedTid)) {
        map.get(assignedTid)!.push(s);
      }
    }
    return map;
  }, [allTeachers, allStudents, teacherById]);

  const isStudentAssigned = (student: User): boolean => {
    if (student.assignedTeacherId && teacherById.has(student.assignedTeacherId)) {
      return true;
    }
    return allTeachers.some((t) => (t.assignedStudentIds || []).includes(student.id));
  };

  const getAssignedTeacherForStudent = (student: User): User | null => {
    if (student.assignedTeacherId && teacherById.has(student.assignedTeacherId)) {
      return teacherById.get(student.assignedTeacherId) || null;
    }
    return allTeachers.find((t) => (t.assignedStudentIds || []).includes(student.id)) || null;
  };

  // Filtered Logopeds for left column
  const visibleTeachers = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase();
    return allTeachers.filter((t) => {
      if (relationsLangFilter !== 'all' && getUserLang(t) !== relationsLangFilter) {
        return false;
      }
      if (q) {
        return (
          t.name.toLowerCase().includes(q) ||
          t.email.toLowerCase().includes(q) ||
          (t.organization || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allTeachers, relationsLangFilter, teacherSearch]);

  const selectedTeacher = useMemo(
    () => visibleTeachers.find((t) => t.id === selectedTeacherId) || null,
    [visibleTeachers, selectedTeacherId]
  );

  // Auto-clear selectedTeacherId if filtered out or deactivated
  useEffect(() => {
    if (selectedTeacherId && !visibleTeachers.some((t) => t.id === selectedTeacherId)) {
      setSelectedTeacherId('');
      setSelectedStudentIds([]);
    }
  }, [visibleTeachers, selectedTeacherId]);

  // Effective language scoping for student queue:
  // If a target Logoped is selected, strictly match that Logoped's language.
  // Otherwise, match the active language filter (or show all if 'all').
  const effectiveStudentLang: 'all' | AppLanguage = selectedTeacher
    ? getUserLang(selectedTeacher)
    : relationsLangFilter;

  const languageScopedStudents = useMemo(() => {
    return allStudents.filter((s) => {
      if (effectiveStudentLang !== 'all' && getUserLang(s) !== effectiveStudentLang) {
        return false;
      }
      return true;
    });
  }, [allStudents, effectiveStudentLang]);

  const unassignedScopedCount = useMemo(
    () => languageScopedStudents.filter((s) => !isStudentAssigned(s)).length,
    [languageScopedStudents, allTeachers, teacherById]
  );

  const visibleStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return languageScopedStudents.filter((s) => {
      if (studentQueueFilter === 'unassigned' && isStudentAssigned(s)) {
        return false;
      }
      // When assigning to a chosen teacher, hide students already assigned to that exact teacher
      if (selectedTeacher && getAssignedTeacherForStudent(s)?.id === selectedTeacher.id) {
        return false;
      }
      if (q) {
        return s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
      }
      return true;
    });
  }, [
    languageScopedStudents,
    studentQueueFilter,
    selectedTeacher,
    studentSearch,
    allTeachers,
    teacherById,
  ]);

  // Keep selectedStudentIds strictly synced with currently visible students
  useEffect(() => {
    const visibleSet = new Set(visibleStudents.map((s) => s.id));
    setSelectedStudentIds((prev) => {
      const next = prev.filter((id) => visibleSet.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [visibleStudents]);

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAllVisibleStudents = () => {
    setSelectedStudentIds(visibleStudents.map((s) => s.id));
  };

  const handleClearStudentSelection = () => {
    setSelectedStudentIds([]);
  };

  const handleBatchAssign = async () => {
    if (!selectedTeacher || selectedStudentIds.length === 0) return;
    setIsLinkingBatch(true);
    try {
      const result = await linkStudentsToTeacherApi(selectedStudentIds, selectedTeacher.id);
      await onRefreshUsers();
      setSelectedStudentIds([]);
      setExpandedTeacherIds((prev) => ({ ...prev, [selectedTeacher.id]: true }));
      onNotice('success', copy.linkedSuccess(result.linkedCount, result.teacher.name));
    } catch (err: any) {
      onNotice('error', err?.message || 'Biriktirishda xatolik yuz berdi');
    } finally {
      setIsLinkingBatch(false);
    }
  };

  const handleUnlinkStudent = async (student: User, teacherId: string) => {
    setBusyUnlinkStudentId(student.id);
    try {
      await unlinkStudentFromTeacherApi(student.id, teacherId);
      await onRefreshUsers();
      onNotice('success', copy.unlinkedSuccess(student.name));
    } catch (err: any) {
      onNotice('error', err?.message || 'O‘quvchini ajratishda xatolik yuz berdi');
    } finally {
      setBusyUnlinkStudentId(null);
    }
  };

  const handleChangeTeacherLanguage = async (teacher: User, nextLang: AppLanguage) => {
    if (getUserLang(teacher) === nextLang) return;
    setBusyLangTeacherId(teacher.id);
    try {
      await updateUserLanguageApi(teacher.id, nextLang);
      await onRefreshUsers();
      const opt = getLanguageOption(nextLang);
      onNotice('success', copy.langUpdatedSuccess(teacher.name, opt.nativeName));
      if (selectedTeacherId === teacher.id) {
        setSelectedStudentIds([]);
      }
    } catch (err: any) {
      onNotice('error', err?.message || 'Logoped tilini o‘zgartirishda xatolik yuz berdi');
    } finally {
      setBusyLangTeacherId(null);
    }
  };

  const totalUnassignedCount = useMemo(
    () => allStudents.filter((s) => !isStudentAssigned(s)).length,
    [allStudents, allTeachers, teacherById]
  );

  return (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="min-w-0">
          <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
            {copy.heading}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <button
          type="button"
          id="btn-relations-add-logoped"
          onClick={() =>
            onQuickAddTeacher(relationsLangFilter === 'all' ? lang : relationsLangFilter)
          }
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{copy.addLogoped}</span>
        </button>
      </div>

      {/* 4-Language Cohort Segmented Filter Bar */}
      <div
        role="group"
        aria-label={copy.languageLabel}
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          id="relations-lang-filter-all"
          onClick={() => {
            setRelationsLangFilter('all');
            setSelectedStudentIds([]);
          }}
          className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums inline-flex items-center gap-1.5 ${
            relationsLangFilter === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <span>{copy.allLanguages}</span>
          <span
            className={
              relationsLangFilter === 'all' ? 'text-slate-300' : 'text-slate-400'
            }
          >
            ·
          </span>
          <span>
            {allTeachers.length} / {totalUnassignedCount}
          </span>
        </button>

        {LANGUAGE_OPTIONS.map((opt) => {
          const tCount = allTeachers.filter((t) => getUserLang(t) === opt.code).length;
          const uCount = allStudents.filter(
            (s) => getUserLang(s) === opt.code && !isStudentAssigned(s)
          ).length;
          const active = relationsLangFilter === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              id={`relations-lang-filter-${opt.code}`}
              onClick={() => {
                setRelationsLangFilter(opt.code);
                setSelectedStudentIds([]);
              }}
              className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>{opt.shortCode}</span>
              <span className="hidden sm:inline">{opt.nativeName}</span>
              <span className={active ? 'text-amber-200' : 'text-slate-400'}>·</span>
              <span>
                {tCount} {copy.logopedsUnit}
              </span>
              {uCount > 0 && (
                <>
                  <span className={active ? 'text-amber-200' : 'text-slate-400'}>·</span>
                  <span className={active ? 'text-amber-100' : 'text-rose-600'}>
                    {uCount} {copy.unassignedUnit}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Operational Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7 cols): Filtered Logoped Directory Cards */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={teacherSearch}
              onChange={(e) => setTeacherSearch(e.target.value)}
              placeholder={copy.searchTeachersPlaceholder}
              className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {visibleTeachers.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800">{copy.noTeachersTitle}</p>
                <p className="text-xs text-slate-500">{copy.noTeachersSub}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onQuickAddTeacher(relationsLangFilter === 'all' ? lang : relationsLangFilter)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{copy.addLogoped}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTeachers.map((teacher) => {
                const tLang = getUserLang(teacher);
                const tLangOpt = getLanguageOption(tLang);
                const assignedList = studentsByTeacherId.get(teacher.id) || [];
                const isSelected = selectedTeacherId === teacher.id;
                const isExpanded = Boolean(expandedTeacherIds[teacher.id]);
                const isInactive = teacher.status !== 'active';
                const isUpdatingLang = busyLangTeacherId === teacher.id;

                return (
                  <div
                    key={teacher.id}
                    className={`rounded-2xl border transition-colors ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50/80 ring-1 ring-slate-900/10'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    {/* Card Header & Quick Controls */}
                    <div className="p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-xl shrink-0"
                            aria-hidden="true"
                          >
                            {teacher.avatar}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <h4 className="font-bold text-sm text-slate-900 truncate">
                                {teacher.name}
                              </h4>
                              <span
                                className={`text-[11px] font-bold ${
                                  isInactive ? 'text-slate-400' : 'text-emerald-700'
                                }`}
                              >
                                {isInactive ? copy.inactiveLabel : copy.activeLabel}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 truncate">{teacher.email}</p>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-slate-500 tabular-nums">
                              <span className="font-bold text-amber-700">
                                {tLangOpt.shortCode} · {tLangOpt.nativeName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-slate-700">
                                {copy.studentsCountLabel(assignedList.length)}
                              </span>
                              {teacher.organization && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate max-w-[160px]">
                                    {teacher.organization}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isInactive}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedTeacherId('');
                              setSelectedStudentIds([]);
                            } else {
                              setSelectedTeacherId(teacher.id);
                              setSelectedStudentIds([]);
                            }
                          }}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                            isInactive
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              : isSelected
                                ? 'bg-slate-900 text-white cursor-pointer'
                                : 'bg-white border border-slate-200 hover:border-slate-400 text-slate-800 cursor-pointer'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{copy.selectedTargetLabel}</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{copy.selectAsTarget}</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Inline Action Row: Language Selector + Roster Toggle */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={`teacher-lang-${teacher.id}`}
                            className="text-[11px] font-semibold text-slate-500 whitespace-nowrap"
                          >
                            {copy.languageLabel}:
                          </label>
                          <div className="inline-flex items-center gap-1.5">
                            <select
                              id={`teacher-lang-${teacher.id}`}
                              value={tLang}
                              disabled={isUpdatingLang}
                              onChange={(e) =>
                                void handleChangeTeacherLanguage(
                                  teacher,
                                  e.target.value as AppLanguage
                                )
                              }
                              className="min-h-[34px] px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-60 cursor-pointer"
                            >
                              {LANGUAGE_OPTIONS.map((opt) => (
                                <option key={opt.code} value={opt.code}>
                                  {opt.shortCode} · {opt.nativeName}
                                </option>
                              ))}
                            </select>
                            {isUpdatingLang && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600 shrink-0" />
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedTeacherIds((prev) => ({
                              ...prev,
                              [teacher.id]: !prev[teacher.id],
                            }))
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Users className="w-3.5 h-3.5 shrink-0" />
                          <span className="tabular-nums">
                            {isExpanded ? copy.hideRoster : copy.showRoster} ({assignedList.length})
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Assigned Students Roster */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
                        {assignedList.length === 0 ? (
                          <p className="py-3 text-xs text-slate-500">
                            {copy.noAssignedStudents}
                          </p>
                        ) : (
                          <ul className="divide-y divide-slate-200/70">
                            {assignedList.map((student) => {
                              const isUnlinking = busyUnlinkStudentId === student.id;
                              return (
                                <li
                                  key={student.id}
                                  className="py-2.5 flex items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="text-base shrink-0" aria-hidden="true">
                                      {student.avatar}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-slate-900 truncate">
                                        {student.name}
                                      </p>
                                      <p className="text-[11px] text-slate-500 truncate">
                                        {student.email}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={isUnlinking}
                                    onClick={() => void handleUnlinkStudent(student, teacher.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-slate-200 bg-white hover:border-rose-300 hover:text-rose-700 text-[11px] font-bold text-slate-600 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                                  >
                                    {isUnlinking ? (
                                      <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                                    ) : (
                                      <Unlink className="w-3 h-3 shrink-0" />
                                    )}
                                    <span>{copy.unlinkAction}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5 cols): Sticky Batch Student Assignment Workbench */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3.5">
          {/* Workbench Header */}
          <div className="space-y-1">
            <h4 className="font-display font-bold text-sm text-slate-900">
              {copy.queueTitle}
            </h4>
            {selectedTeacher ? (
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-600">
                <span>{copy.queueTargetPrefix}</span>
                <strong className="text-slate-900">{selectedTeacher.name}</strong>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-amber-700">
                  {getLanguageOption(getUserLang(selectedTeacher)).shortCode} ·{' '}
                  {getLanguageOption(getUserLang(selectedTeacher)).nativeName}
                </span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                {copy.queueHintNoTeacher}
              </p>
            )}
          </div>

          {/* Queue Filter Tabs (Unassigned | All in language) */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-white rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setStudentQueueFilter('unassigned')}
              className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                studentQueueFilter === 'unassigned'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {copy.filterUnassigned} ({unassignedScopedCount})
            </button>
            <button
              type="button"
              onClick={() => setStudentQueueFilter('all')}
              className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                studentQueueFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {copy.filterAllInLang} ({languageScopedStudents.length})
            </button>
          </div>

          {/* Student Search + Select All / Clear */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder={copy.searchStudentsPlaceholder}
                className="w-full min-h-[38px] pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {selectedTeacher && visibleStudents.length > 0 && (
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={handleSelectAllVisibleStudents}
                  className="text-slate-700 hover:text-slate-950 underline cursor-pointer"
                >
                  {copy.selectAll} ({visibleStudents.length})
                </button>
                {selectedStudentIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearStudentSelection}
                    className="text-rose-600 hover:text-rose-800 cursor-pointer"
                  >
                    {copy.clearSelection}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Multi-Select Student Checklist */}
          <div className="bg-white rounded-xl border border-slate-200 max-h-[340px] overflow-y-auto divide-y divide-slate-100">
            {visibleStudents.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-bold text-slate-800">
                  {studentSearch.trim()
                    ? copy.noMatchingStudents
                    : copy.noUnassignedTitle}
                </p>
                {!studentSearch.trim() && studentQueueFilter === 'unassigned' && (
                  <>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {copy.noUnassignedSub}
                    </p>
                    <button
                      type="button"
                      onClick={() => setStudentQueueFilter('all')}
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer"
                    >
                      {copy.showAllStudentsBtn}
                    </button>
                  </>
                )}
              </div>
            ) : (
              visibleStudents.map((student) => {
                const checked = selectedStudentIds.includes(student.id);
                const currentTeacher = getAssignedTeacherForStudent(student);
                const sLangOpt = getLanguageOption(getUserLang(student));
                const canToggle = Boolean(selectedTeacher);

                return (
                  <label
                    key={student.id}
                    className={`flex items-start gap-2.5 p-3 transition-colors ${
                      canToggle
                        ? checked
                          ? 'bg-amber-50/70 cursor-pointer'
                          : 'hover:bg-slate-50 cursor-pointer'
                        : 'opacity-80 cursor-default'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!canToggle}
                      checked={checked}
                      onChange={() => toggleStudentSelection(student.id)}
                      className="mt-0.5 w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {student.name}
                        </span>
                        <span className="text-[11px] font-extrabold text-amber-700 shrink-0">
                          {sLangOpt.shortCode}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{student.email}</p>
                      <p className="text-[11px] mt-0.5 text-slate-500 truncate">
                        {currentTeacher ? (
                          <>
                            {copy.assignedToPrefix}{' '}
                            <span className="font-semibold text-slate-700">
                              {currentTeacher.name}
                            </span>
                          </>
                        ) : (
                          <span className="font-semibold text-rose-600">
                            {copy.unassignedTag}
                          </span>
                        )}
                      </p>
                    </div>
                    {checked && (
                      <Check className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                  </label>
                );
              })
            )}
          </div>

          {/* Primary Batch Assign Button */}
          <button
            type="button"
            id="btn-batch-assign-students"
            disabled={!selectedTeacher || selectedStudentIds.length === 0 || isLinkingBatch}
            onClick={() => void handleBatchAssign()}
            className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap tabular-nums"
          >
            {isLinkingBatch ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <Link2 className="w-4 h-4 shrink-0" />
            )}
            <span>{copy.assignSelectedBtn(selectedStudentIds.length)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
