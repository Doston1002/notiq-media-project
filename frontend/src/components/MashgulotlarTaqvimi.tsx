'use client';

import React, { useState } from 'react';
import { Assignment, LogopedLesson, ViewMode, NotificationItem } from '../types';
import { audioManager } from '../utils/audio';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle2, 
  Video, 
  MapPin, 
  Bell, 
  BellRing, 
  Volume2, 
  Sparkles, 
  ChevronRight, 
  PlusCircle, 
  HelpCircle, 
  CalendarDays, 
  UserCheck, 
  BookOpen, 
  Award, 
  X, 
  Send,
  Info
} from 'lucide-react';

interface MashgulotlarTaqvimiProps {
  assignments: Assignment[];
  onToggleAssignment: (id: string) => void;
  onNavigate: (view: ViewMode) => void;
  lessons: LogopedLesson[];
  onUpdateLessons: (lessons: LogopedLesson[]) => void;
  onSendScheduleRequest?: (message: string, day: string, time: string) => void;
  studentName?: string;
}

type DayFilter = 'Barchasi' | 'Dushanba' | 'Seshanba' | 'Chorshanba' | 'Payshanba' | 'Juma' | 'Shanba' | 'Yakshanba';
type CategoryFilter = 'all' | 'lessons' | 'exercises';

const DAYS_OF_WEEK: { id: DayFilter; short: string; label: string; dateNum: string }[] = [
  { id: 'Dushanba', short: 'Du', label: 'Dushanba', dateNum: '23-mart' },
  { id: 'Seshanba', short: 'Se', label: 'Seshanba', dateNum: '24-mart' },
  { id: 'Chorshanba', short: 'Cho', label: 'Chorshanba', dateNum: '25-mart' },
  { id: 'Payshanba', short: 'Pay', label: 'Payshanba', dateNum: '26-mart' },
  { id: 'Juma', short: 'Ju', label: 'Juma', dateNum: '27-mart' },
  { id: 'Shanba', short: 'Sha', label: 'Shanba', dateNum: '28-mart' },
  { id: 'Yakshanba', short: 'Ya', label: 'Yakshanba', dateNum: '29-mart' },
];

export const MashgulotlarTaqvimi: React.FC<MashgulotlarTaqvimiProps> = ({
  assignments,
  onToggleAssignment,
  onNavigate,
  lessons,
  onUpdateLessons,
  onSendScheduleRequest,
  studentName = 'Ali Valiyev',
}) => {
  const [selectedDay, setSelectedDay] = useState<DayFilter>('Dushanba');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [selectedLessonModal, setSelectedLessonModal] = useState<LogopedLesson | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form state for scheduling request
  const [reqDay, setReqDay] = useState<'Dushanba' | 'Seshanba' | 'Chorshanba' | 'Payshanba' | 'Juma' | 'Shanba'>('Shanba');
  const [reqTime, setReqTime] = useState('11:00');
  const [reqFormat, setReqFormat] = useState<'online' | 'offline'>('online');
  const [reqNote, setReqNote] = useState('');
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Toggle lesson reminder
  const handleToggleReminder = (lessonId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = lessons.map((l) => {
      if (l.id === lessonId) {
        const nextState = !l.reminderSet;
        if (nextState) {
          audioManager.playSuccessSound();
          showToast(`🔔 "${l.title}" uchun eslatma yoqildi! Dars boshlanishidan 15 daqiqa oldin xabar beriladi.`);
        } else {
          showToast(`🔕 Dars eslatmasi o‘chirildi.`);
        }
        return { ...l, reminderSet: nextState };
      }
      return l;
    });
    onUpdateLessons(updated);
  };

  // Speak Schedule in Uzbek
  const handleSpeakDaySchedule = () => {
    const dayLessons = lessons.filter((l) => l.dayOfWeek === selectedDay);
    const dayTasks = assignments.filter((a) => a.dayOfWeek === selectedDay);

    let text = `${selectedDay} kunidagi mashg‘ulotlar jadvali. `;
    if (dayLessons.length > 0) {
      text += `Logoped bilan ${dayLessons.length} ta dars rejalashtirilgan. `;
      dayLessons.forEach((l) => {
        text += `Soat ${l.startTime} da ${l.teacherName} bilan ${l.title}. `;
      });
    } else {
      text += `Ushbu kunga jonli dars belgilanmagan. `;
    }

    if (dayTasks.length > 0) {
      text += `Bundan tashqari ${dayTasks.length} ta mustaqil uy mashqi bor. `;
    }

    audioManager.speakUzbek(text);
  };

  // Speak single lesson
  const handleSpeakLesson = (lesson: LogopedLesson, e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `Logoped darsi: Soat ${lesson.startTime} dan ${lesson.endTime} gacha. O‘qituvchi: ${lesson.teacherName}. Mavzu: ${lesson.title}. Joyi: ${lesson.locationOrLink}.`;
    audioManager.speakUzbek(text);
  };

  // Submit new time request
  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReq(true);

    setTimeout(() => {
      // Create new tentative lesson entry
      const newLesson: LogopedLesson = {
        id: `req-lesson-${Date.now()}`,
        studentId: 'student-1',
        teacherId: 'user-teacher-1',
        teacherName: 'Dilnoza Karimova',
        teacherTitle: 'Oliy toifali defektolog-logoped',
        title: reqNote ? `Qo‘shimcha mashg‘ulot: ${reqNote.slice(0, 30)}...` : 'Yangi taklif etilgan mashg‘ulot',
        topic: reqNote || 'Ota-ona taklifi bo‘yicha individual ko‘rik va talaffuz mashqi',
        dayOfWeek: reqDay,
        dateStr: `${reqDay}, 28-mart`,
        startTime: reqTime,
        endTime: `${parseInt(reqTime.split(':')[0]) + 1}:${reqTime.split(':')[1]}`,
        durationMinutes: 45,
        format: reqFormat,
        locationOrLink: reqFormat === 'online' ? 'Notiq-Kids Onlayn xona (Tasdiqlanmoqda)' : '12-sonli maktab, 304-xona',
        status: 'upcoming',
        materialsNeeded: ['Oyna', 'Daftar va qalam'],
        notesForParent: 'Taklif logopedga yuborildi. Tez orada tasdiq xabari keladi.',
        reminderSet: true,
      };

      onUpdateLessons([newLesson, ...lessons]);

      if (onSendScheduleRequest) {
        onSendScheduleRequest(reqNote, reqDay, reqTime);
      }

      setIsSubmittingReq(false);
      setShowRequestModal(false);
      setReqNote('');
      audioManager.playSuccessSound();
      showToast(`🎉 Logoped Dilnoza Karimovaga so‘rov muvaffaqiyatli yuborildi!`);
    }, 600);
  };

  // Filter items based on selected day and category
  const filteredLessons = lessons.filter((l) => {
    if (selectedDay !== 'Barchasi' && l.dayOfWeek !== selectedDay) return false;
    if (categoryFilter === 'exercises') return false;
    return true;
  });

  const filteredAssignments = assignments.filter((a) => {
    if (selectedDay !== 'Barchasi' && a.dayOfWeek !== selectedDay) return false;
    if (categoryFilter === 'lessons') return false;
    return true;
  });

  const totalItemsCount = filteredLessons.length + filteredAssignments.length;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-16 sm:top-20 left-3 right-3 sm:left-auto sm:right-6 max-w-md z-50 bg-slate-900 text-white px-4 sm:px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-top-4">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-xs font-semibold leading-snug">{toastMessage}</span>
        </div>
      )}

      {/* Module Header */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white p-4 sm:p-6 lg:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-2xl sm:text-3xl shadow-inner shrink-0">
              📅
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-2.5 sm:px-3 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-100 mb-1">
                <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Interaktiv dars va mashqlar jadvali</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black font-display tracking-tight text-white">
                Mashg‘ulotlar taqvimi
              </h2>
              <p className="text-xs sm:text-sm text-white/90 font-medium mt-0.5 leading-relaxed">
                Logoped tomonidan belgilangan jonli dars vaqtlari va kundalik amaliy mashqlar
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={handleSpeakDaySchedule}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[40px] bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold px-3 sm:px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer border border-white/20 whitespace-nowrap"
              title="Kungi jadvalni ovozli tinglash"
            >
              <Volume2 className="w-4 h-4 text-amber-200 shrink-0" />
              <span className="truncate">Jadvalni eshitish</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRequestModal(true)}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[40px] bg-white text-slate-900 hover:bg-amber-50 font-black px-3 sm:px-4 py-2 rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-orange-950/20 active:scale-95 whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 text-orange-600 shrink-0" />
              <span className="truncate">Vaqt taklif qilish</span>
            </button>
          </div>
        </div>
      </div>

      {/* Weekday Navigator */}
      <div className="p-3.5 sm:p-6 bg-slate-50/80 border-b border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-xs font-bold text-slate-700">Hafta kunini tanlang:</span>
            <span className="text-[11px] font-medium text-slate-500">Joriy hafta (23-29 mart)</span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedDay('Barchasi')}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedDay === 'Barchasi'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Hamma kunlar
          </button>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2.5">
          {DAYS_OF_WEEK.map((day) => {
            const isSelected = selectedDay === day.id;
            const isToday = day.id === 'Dushanba'; // Active mock today
            const lessonCount = lessons.filter((l) => l.dayOfWeek === day.id).length;
            const taskCount = assignments.filter((a) => a.dayOfWeek === day.id).length;
            const totalCount = lessonCount + taskCount;

            return (
              <button
                key={day.id}
                type="button"
                onClick={() => setSelectedDay(day.id)}
                className={`relative flex flex-col items-center justify-center p-1.5 sm:p-3 rounded-xl sm:rounded-2xl border text-center transition-all cursor-pointer min-w-0 ${
                  isSelected
                    ? 'bg-white border-orange-500 ring-2 ring-orange-400/40 shadow-sm'
                    : 'bg-white/80 hover:bg-white border-slate-200 text-slate-600'
                }`}
              >
                {isToday && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-rose-500 text-white text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full tracking-wider shadow-xs">
                    Bugun
                  </span>
                )}

                <span className={`text-[10px] sm:text-xs font-bold ${isSelected ? 'text-orange-600' : 'text-slate-500'}`}>
                  {day.short}
                </span>

                <span className={`font-display font-black text-sm sm:text-base mt-0.5 ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>
                  {day.dateNum.split('-')[0]}
                </span>

                {/* Dot & Badge indicators */}
                <div className="flex items-center gap-1 mt-1.5">
                  {lessonCount > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" title={`${lessonCount} ta dars`} />
                  )}
                  {taskCount > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title={`${taskCount} ta vazifa`} />
                  )}
                  {totalCount === 0 && (
                    <span className="text-[10px] text-slate-300 font-bold">-</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="px-4 sm:px-6 py-3 bg-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              categoryFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Barchasi ({totalItemsCount})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('lessons')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              categoryFilter === 'lessons'
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <span>👩‍🏫</span>
            <span>Logoped darslari ({filteredLessons.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('exercises')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              categoryFilter === 'exercises'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <span>📝</span>
            <span>Uy mashqlari ({filteredAssignments.length})</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium shrink-0">
          Tanlangan kun: <strong className="text-slate-800">{selectedDay}</strong>
        </div>
      </div>

      {/* Content List */}
      <div className="p-4 sm:p-6 space-y-4">
        {totalItemsCount === 0 ? (
          <div className="text-center py-10 sm:py-12 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mx-auto">
              🗓️
            </div>
            <h4 className="font-display font-bold text-slate-800 text-base">
              {selectedDay} kunida hozircha mashg‘ulot belgilanmagan
            </h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Ushbu kunga yangi amaliy mashq belgilash yoki logoped bilan qo‘shimcha konsultatsiya vaqtini kelishish uchun so‘rov yuborishingiz mumkin.
            </p>
            <button
              type="button"
              onClick={() => {
                setReqDay(selectedDay === 'Barchasi' ? 'Dushanba' : (selectedDay as any));
                setShowRequestModal(true);
              }}
              className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2.5 min-h-[40px] rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>Ushbu kunga vaqt taklif qilish</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4">

            {/* 1. Logoped Lessons */}
            {filteredLessons.map((lesson) => {
              const isToday = lesson.status === 'today';
              return (
                <div
                  key={lesson.id}
                  onClick={() => setSelectedLessonModal(lesson)}
                  className={`p-3.5 sm:p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group hover:shadow-md ${
                    isToday
                      ? 'bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/50 border-indigo-300 ring-1 ring-indigo-200'
                      : 'bg-white border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3.5 sm:gap-4">
                    
                    <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 min-w-0">
                      {/* Time slot & Format icon */}
                      <div className="flex sm:flex-col items-center justify-center gap-2 sm:gap-0 w-full sm:w-20 py-2 px-3 sm:px-1 rounded-xl sm:rounded-2xl bg-indigo-900 text-white text-center shrink-0 shadow-xs">
                        <span className="text-[10px] uppercase font-bold text-indigo-300">Dars vaqti</span>
                        <span className="font-display font-black text-sm tracking-tight tabular-nums">{lesson.startTime}</span>
                        <span className="text-[10px] text-indigo-200 font-semibold tabular-nums">{lesson.durationMinutes} daq</span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 bg-indigo-100 text-indigo-900 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            👩‍🏫 Logoped darsi
                          </span>

                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            lesson.format === 'online'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}>
                            {lesson.format === 'online' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                            <span>{lesson.format === 'online' ? 'Onlayn video-dars' : 'Maktabda (Oflayn)'}</span>
                          </span>

                          {lesson.targetSound && (
                            <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                              🎯 {lesson.targetSound} tovushi
                            </span>
                          )}

                          {isToday && (
                            <span className="bg-emerald-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                              Bugungi dars
                            </span>
                          )}
                        </div>

                        <h3 className="font-display font-black text-base text-slate-900 group-hover:text-indigo-900 transition-colors">
                          {lesson.title}
                        </h3>

                        <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                          {lesson.topic}
                        </p>

                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 pt-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1.5 font-medium text-slate-700">
                            <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{lesson.teacherName} ({lesson.teacherTitle})</span>
                          </span>

                          <span className="flex items-center gap-1.5 text-slate-500">
                            {lesson.format === 'online' ? <Video className="w-3.5 h-3.5 text-sky-600" /> : <MapPin className="w-3.5 h-3.5 text-amber-600" />}
                            <span>{lesson.locationOrLink}</span>
                          </span>
                        </div>

                        {/* Materials required pill tags */}
                        {lesson.materialsNeeded && lesson.materialsNeeded.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-2">
                            <span className="text-[10px] font-bold text-slate-400">Kerakli anjomlar:</span>
                            {lesson.materialsNeeded.map((mat, idx) => (
                              <span key={idx} className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                                {mat}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => handleSpeakLesson(lesson, e)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                          title="Dars tafsilotlarini tinglash"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleToggleReminder(lesson.id, e)}
                          className={`p-2 rounded-xl transition-colors cursor-pointer ${
                            lesson.reminderSet
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                          }`}
                          title={lesson.reminderSet ? 'Eslatma yoqilgan' : 'Eslatma qo‘yish'}
                        >
                          {lesson.reminderSet ? <BellRing className="w-4 h-4 text-amber-600 animate-pulse" /> : <Bell className="w-4 h-4" />}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedLessonModal(lesson)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer pt-1"
                      >
                        <span>Tafsilotlar & Joy</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}

            {/* 2. Assigned Exercises */}
            {filteredAssignments.map((task) => {
              const isCompleted = task.completed;
              return (
                <div
                  key={task.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                    isCompleted
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    
                    <div className="flex items-start gap-3.5">
                      {/* Checkbox */}
                      <button
                        type="button"
                        onClick={() => onToggleAssignment(task.id)}
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer shrink-0 mt-0.5 ${
                          isCompleted
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white hover:bg-slate-100 text-slate-300 hover:text-slate-400 border-slate-300'
                        }`}
                        title={isCompleted ? 'Bajarilgan deb belgilangan' : 'Bajarildi deb belgilash'}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                            isCompleted ? 'bg-emerald-200 text-emerald-950' : 'bg-amber-100 text-amber-950'
                          }`}>
                            {isCompleted ? 'Bajarilgan' : 'Uy vazifasi'}
                          </span>

                          {task.scheduledTime && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span>{task.scheduledTime}</span>
                            </span>
                          )}

                          {task.targetSound && (
                            <span className="text-[11px] font-bold text-rose-600">
                              🎯 {task.targetSound} tovushi
                            </span>
                          )}

                          <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            +5 ⭐ Yulduzcha
                          </span>
                        </div>

                        <h4 className={`font-bold text-sm sm:text-base ${isCompleted ? 'text-slate-700 line-through' : 'text-slate-900'}`}>
                          {task.title}
                        </h4>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {task.description}
                        </p>

                        {task.notes && (
                          <div className="text-[11px] text-indigo-700 bg-indigo-50/60 p-2 rounded-xl border border-indigo-100">
                            <strong>Logoped eslatmasi:</strong> {task.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {task.targetModule && (
                        <button
                          type="button"
                          onClick={() => onNavigate(task.targetModule!)}
                          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer shadow-xs active:scale-95"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Mashqni bajarish →</span>
                        </button>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* Lesson Details Modal */}
      {selectedLessonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 relative animate-in zoom-in-95">
            
            <button
              type="button"
              onClick={() => setSelectedLessonModal(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center text-3xl shrink-0">
                👩‍🏫
              </div>
              <div>
                <span className="bg-indigo-100 text-indigo-900 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  Mashg‘ulot tafsilotlari
                </span>
                <h3 className="font-display font-black text-lg text-slate-900 mt-1">
                  {selectedLessonModal.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {selectedLessonModal.dateStr} • Soat {selectedLessonModal.startTime} - {selectedLessonModal.endTime} ({selectedLessonModal.durationMinutes} daqiqa)
                </p>
              </div>
            </div>

            <div className="space-y-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs">
              <div>
                <span className="font-bold text-slate-400 uppercase text-[10px]">Mavzu va maqsad:</span>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedLessonModal.topic}</p>
              </div>

              <div>
                <span className="font-bold text-slate-400 uppercase text-[10px]">O‘tkazilish shakli va joyi:</span>
                <div className="flex items-center gap-2 font-semibold text-slate-800 mt-0.5">
                  {selectedLessonModal.format === 'online' ? <Video className="w-4 h-4 text-sky-600" /> : <MapPin className="w-4 h-4 text-amber-600" />}
                  <span>{selectedLessonModal.locationOrLink}</span>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-400 uppercase text-[10px]">Mas’ul logoped:</span>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedLessonModal.teacherName} ({selectedLessonModal.teacherTitle})</p>
              </div>

              {selectedLessonModal.materialsNeeded && (
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px]">Darsga kerakli anjomlar:</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedLessonModal.materialsNeeded.map((m, i) => (
                      <span key={i} className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg font-medium text-slate-700 text-xs">
                        ✓ {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedLessonModal.notesForParent && (
                <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200 text-amber-950">
                  <strong className="block text-[11px] text-amber-900 font-bold mb-0.5">Ota-onaga eslatma:</strong>
                  <span>{selectedLessonModal.notesForParent}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={(e) => handleToggleReminder(selectedLessonModal.id, e)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                  selectedLessonModal.reminderSet
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                }`}
              >
                {selectedLessonModal.reminderSet ? <BellRing className="w-4 h-4 text-amber-600" /> : <Bell className="w-4 h-4" />}
                <span>{selectedLessonModal.reminderSet ? 'Eslatma yoqilgan' : 'Eslatma o‘rnatish'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedLessonModal(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Tushunarli
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Propose Schedule / Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 relative animate-in zoom-in-95">
            
            <button
              type="button"
              onClick={() => setShowRequestModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center text-2xl">
                ✍️
              </div>
              <div>
                <h3 className="font-display font-black text-lg text-slate-900">
                  Vaqt taklif qilish
                </h3>
                <p className="text-xs text-slate-500">
                  Logoped bilan qo‘shimcha mashg‘ulot yoki konsultatsiya vaqtini kelishish
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-4">
              
              {/* Day selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Qaysi kun ma’qul?
                </label>
                <select
                  value={reqDay}
                  onChange={(e) => setReqDay(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
                >
                  <option value="Dushanba">Dushanba</option>
                  <option value="Seshanba">Seshanba</option>
                  <option value="Chorshanba">Chorshanba</option>
                  <option value="Payshanba">Payshanba</option>
                  <option value="Juma">Juma</option>
                  <option value="Shanba">Shanba</option>
                </select>
              </div>

              {/* Time selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tavsiya etiladigan soat:
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {['10:00', '11:00', '15:00', '16:30', '17:00', '18:00'].map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setReqTime(time)}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        reqTime === time
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Format selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mashg‘ulot shakli:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReqFormat('online')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      reqFormat === 'online'
                        ? 'bg-sky-500 text-white border-sky-500'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Onlayn video</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReqFormat('offline')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      reqFormat === 'offline'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Maktabda yuzma-yuz</span>
                  </button>
                </div>
              </div>

              {/* Note / Message */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Logoped uchun izoh yoki savolingiz (ixtiyoriy):
                </label>
                <textarea
                  rows={3}
                  value={reqNote}
                  onChange={(e) => setReqNote(e.target.value)}
                  placeholder="Masalan: Shanba kuni Alining talaffuzini yana bir bor birga tekshirib olsak..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReq}
                  className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-md disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmittingReq ? 'Yuborilmoqda...' : 'Taklifni yuborish'}</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
