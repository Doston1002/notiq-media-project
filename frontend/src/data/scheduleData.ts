import { LogopedLesson } from '../types';

const SCHEDULE_STORAGE_KEY = 'notiq_kids_schedule_lessons_v1';

export const DEFAULT_LOGOPED_LESSONS: LogopedLesson[] = [
  {
    id: 'lesson-1',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    teacherName: 'Dilnoza Karimova',
    teacherTitle: 'Oliy toifali defektolog-logoped',
    title: '«R» tovushi artikulyatsiyasi va nutqda mustahkamlash',
    topic: 'Til motorikasi, nafas mashqlari va R tovushini so‘z boshida ravon aytish',
    targetSound: 'R',
    dayOfWeek: 'Dushanba',
    dateStr: 'Dushanba, 23-mart',
    startTime: '15:00',
    endTime: '15:45',
    durationMinutes: 45,
    format: 'offline',
    locationOrLink: '12-sonli maktab, 304-logopediya xonasi',
    status: 'today',
    materialsNeeded: ['Kichik qo‘l oynasi', 'Paxta sharchasi (nafas mashqi uchun)', '«R» tovushli kartochkalar'],
    notesForParent: 'Iltimos, mashg‘ulotdan 10 daqiqa oldin keling. Bola to‘q va yaxshi kayfiyatda bo‘lishi muhim.',
    reminderSet: true,
  },
  {
    id: 'lesson-2',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    teacherName: 'Dilnoza Karimova',
    teacherTitle: 'Oliy toifali defektolog-logoped',
    title: 'Fonematik eshitish: «R» va «L» tovushlarini ajratish',
    topic: 'Quloq orqali o‘xshash tovushlarni farqlash, adashtirmasdan to‘g‘ri talaffuz qilish',
    targetSound: 'R',
    dayOfWeek: 'Chorshanba',
    dateStr: 'Chorshanba, 25-mart',
    startTime: '16:30',
    endTime: '17:15',
    durationMinutes: 45,
    format: 'online',
    locationOrLink: 'Notiq-Kids Onlayn Video Xona (Havola faol)',
    status: 'upcoming',
    materialsNeeded: ['Quloqchinlar', 'Ovoz yozish imkoniyati', 'Notiq-Kids ilovasi'],
    notesForParent: 'Video-aloqada bolaning atrofida shovqin bo‘lmasligiga e’tibor bering. Ota-ona birga kuzatishi mumkin.',
    reminderSet: true,
  },
  {
    id: 'lesson-3',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    teacherName: 'Dilnoza Karimova',
    teacherTitle: 'Oliy toifali defektolog-logoped',
    title: 'Bog‘lanishli nutq: Ketma-ket rasmlar asosida hikoya',
    topic: 'Gaplarni bir-biriga mantiqan ulash, yangi lug‘at so‘zlarini qo‘llash',
    targetSound: 'SH',
    dayOfWeek: 'Juma',
    dateStr: 'Juma, 27-mart',
    startTime: '14:00',
    endTime: '14:45',
    durationMinutes: 45,
    format: 'offline',
    locationOrLink: '12-sonli maktab, 304-logopediya xonasi',
    status: 'upcoming',
    materialsNeeded: ['«Rasmlar kuni» kitobchasi', 'Rangli qalamlar'],
    notesForParent: 'Farzandingiz bugun darsda o‘rgangan hikoyasini kechqurun sizga aytib beradi, uni diqqat bilan eshiting.',
    reminderSet: false,
  },
  {
    id: 'lesson-4',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    teacherName: 'Dilnoza Karimova',
    teacherTitle: 'Oliy toifali defektolog-logoped',
    title: 'Ota-ona bilan individual konsultatsiya va haftalik tahlil',
    topic: 'Hafta davomida erishilgan natijalar, talaffuz diagrammasi va uy mashqlari rejasi',
    dayOfWeek: 'Shanba',
    dateStr: 'Shanba, 28-mart',
    startTime: '11:00',
    endTime: '11:30',
    durationMinutes: 30,
    format: 'online',
    locationOrLink: 'Google Meet / Notiq-Kids Ota-onalar xonasi',
    status: 'upcoming',
    materialsNeeded: ['Farzandning haftalik reytingi', 'Savollar ro‘yxati'],
    notesForParent: 'Ota-onaning o‘zi bilan 30 daqiqalik qisqa suhbat. Uy sharoitidagi mashg‘ulotlar bo‘yicha individual ko‘rsatmalar beriladi.',
    reminderSet: false,
  },
];

export function loadScheduleLessons(): LogopedLesson[] {
  if (typeof window === 'undefined') return DEFAULT_LOGOPED_LESSONS;
  try {
    const raw = localStorage.getItem(SCHEDULE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_LOGOPED_LESSONS;
  } catch {
    return DEFAULT_LOGOPED_LESSONS;
  }
}

export function saveScheduleLessons(lessons: LogopedLesson[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(lessons));
  } catch (e) {
    console.error('Error saving schedule lessons:', e);
  }
}
