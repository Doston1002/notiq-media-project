import { 
  User, 
  StudentProfile, 
  Assignment, 
  NotificationItem, 
  PronunciationSoundProgress,
  ResourceItem
} from '../types';
import { RESOURCES_DATA } from '../data/resourcesData';
import { INITIAL_STUDENTS } from '../data/studentsData';

const USERS_STORAGE_KEY = 'notiq_kids_users_v2';
const ASSIGNMENTS_STORAGE_KEY = 'notiq_kids_assignments_v2';
const NOTIFICATIONS_STORAGE_KEY = 'notiq_kids_notifications_v2';
const ACTIVE_USER_KEY = 'notiq_kids_active_user_id_v2';
const SOUND_PROGRESS_KEY = 'notiq_kids_sound_progress_v2';
const RESOURCES_STORAGE_KEY = 'notiq_kids_resources_v2';

// Legacy keys for seamless migration
const LEGACY_USERS_KEY = 'nutqim_users_v2';
const LEGACY_ASSIGNMENTS_KEY = 'nutqim_assignments_v2';
const LEGACY_NOTIFICATIONS_KEY = 'nutqim_notifications_v2';

// Initial Relational Users
export const DEFAULT_USERS: User[] = [
  // 1. SuperAdmin
  {
    id: 'user-admin',
    name: 'Rustam Rahimov',
    email: 'admin@notiqkids.uz',
    role: 'superadmin',
    avatar: '👑',
    status: 'active',
    phone: '+998 (90) 123-45-67',
    createdAt: '2026-01-10',
    organization: 'O‘zbekiston Respublikasi Maktabgacha va maktab ta’limi vazirligi',
  },
  // 2. Teachers / Logopeds
  {
    id: 'user-teacher-1',
    name: 'Dilnoza Karimova',
    email: 'dilnoza.logoped@notiqkids.uz',
    role: 'teacher',
    avatar: '👩‍🏫',
    status: 'active',
    phone: '+998 (93) 234-56-78',
    createdAt: '2026-02-01',
    organization: '12-sonli umumta’lim maktabi (Oliy toifali defektolog-logoped)',
    assignedStudentIds: ['student-1', 'student-2', 'student-4'],
  },
  {
    id: 'user-teacher-2',
    name: 'Nodira Rahimova',
    email: 'nodira.teacher@notiqkids.uz',
    role: 'teacher',
    avatar: '👩‍💼',
    status: 'active',
    phone: '+998 (97) 345-67-89',
    createdAt: '2026-02-15',
    organization: 'Toshkent shahar logopedik korreksiya markazi',
    assignedStudentIds: ['student-3'],
  },
  // 3. Students
  {
    id: 'user-student-1',
    name: 'Ali Valiyev (Jasur)',
    email: 'ali@maktab.uz',
    role: 'student',
    avatar: '👦',
    status: 'active',
    phone: '+998 (90) 987-65-43',
    createdAt: '2026-03-01',
    studentId: 'student-1',
    assignedTeacherId: 'user-teacher-1',
    parentIds: ['user-parent-1'],
    organization: '12-sonli maktab, 2-«B» sinf',
  },
  {
    id: 'user-student-2',
    name: 'Madina Karimova',
    email: 'madina@maktab.uz',
    role: 'student',
    avatar: '👧',
    status: 'active',
    createdAt: '2026-03-05',
    studentId: 'student-2',
    assignedTeacherId: 'user-teacher-1',
    parentIds: ['user-parent-2'],
    organization: '12-sonli maktab, 1-«A» sinf',
  },
  // 4. Parents
  {
    id: 'user-parent-1',
    name: 'Botir Valiyev (Alining otasi)',
    email: 'botir.valiyev@mail.uz',
    role: 'parent',
    avatar: '👨‍💼',
    status: 'active',
    phone: '+998 (90) 555-11-22',
    createdAt: '2026-03-02',
    childrenIds: ['student-1'],
  },
  {
    id: 'user-parent-2',
    name: 'Nigora Karimova (Madinaning onasi)',
    email: 'nigora.karimova@mail.uz',
    role: 'parent',
    avatar: '👩‍⚕️',
    status: 'active',
    phone: '+998 (91) 444-33-22',
    createdAt: '2026-03-06',
    childrenIds: ['student-2'],
  },
];

// Initial Sound Pronunciation Progress
export const DEFAULT_SOUND_PROGRESS: Record<string, PronunciationSoundProgress> = {
  R: {
    sound: 'R',
    totalAttempts: 20,
    correctAttempts: 14,
    accuracy: 70,
    currentLevel: 4,
    lastPracticed: 'Bugun, 10:45',
    difficultyNote: 'Til orqasida siqilish kamaymoqda, R tovushini tebranishi yaxshilandi',
  },
  S: {
    sound: 'S',
    totalAttempts: 25,
    correctAttempts: 15,
    accuracy: 60,
    currentLevel: 3,
    lastPracticed: 'Kecha, 16:30',
    difficultyNote: 'Hushtakli tovushlarni talaffuz qilishda til tishlar orasiga chiqib ketishi kuzatiladi',
  },
  SH: {
    sound: 'SH',
    totalAttempts: 20,
    correctAttempts: 17,
    accuracy: 85,
    currentLevel: 5,
    lastPracticed: '21-sentabr',
    difficultyNote: 'Kosacha shakli to‘g‘ri hosil qilinmoqda, barqaror natija',
  },
  L: {
    sound: 'L',
    totalAttempts: 16,
    correctAttempts: 12,
    accuracy: 75,
    currentLevel: 4,
    lastPracticed: '20-sentabr',
    difficultyNote: 'L tovushini so‘z boshida va o‘rtasida aytish o‘zlashtirildi',
  },
};

// Initial Assignments
export const DEFAULT_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: 'R tovushini so‘z o‘rtasida mashq qilish',
    description: '«Arava», «Daraxt» so‘zlarini 5 marta baland ovozda takrorlang va o‘zingizni eshiting.',
    type: 'pronunciation',
    targetSound: 'R',
    dueDate: 'Dushanba, 18:00 gacha',
    completed: true,
    completedDate: 'Bugun, 11:20',
    score: 85,
    notes: 'Juda yaxshi, R tovushining titrashi ancha tiniq chiqdi!',
    scheduledTime: '10:00 - 10:15',
    dayOfWeek: 'Dushanba',
    targetModule: 'talaffuz',
    estimatedMinutes: 15,
  },
  {
    id: 'asg-1b',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: 'Artikulyatsion gimnastika: «Ot dupuri» va «Kosacha»',
    description: 'Til mushaklarini baquvvat qilish uchun oyna oldida 10 martadan mashq qilish.',
    type: 'exercise',
    targetSound: 'R',
    dueDate: 'Dushanba, 20:00 gacha',
    completed: false,
    scheduledTime: '18:30 - 18:45',
    dayOfWeek: 'Dushanba',
    targetModule: 'talaffuz',
    estimatedMinutes: 15,
  },
  {
    id: 'asg-2',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: '«Rasmlar kuni» hikoyasini tinglash va 3 ta gap aytish',
    description: 'Hikoyani eshiting, Rustam va Ra’no so‘zlarini dona-dona aytib ovoz yozib yuboring.',
    type: 'story',
    targetSound: 'R',
    dueDate: 'Seshanba, 17:00 gacha',
    completed: false,
    notes: 'Ovoz yozish tugmasini bosib, 3 ta gapni aytish lozim.',
    scheduledTime: '16:00 - 16:20',
    dayOfWeek: 'Seshanba',
    targetModule: 'hikoyachalar',
    estimatedMinutes: 20,
  },
  {
    id: 'asg-2b',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: 'Rasmini nomla: Rasmlarni bo‘g‘inlarga ajratish',
    description: 'Suratdagi narsalarni nomlab, bo‘g‘inlar soniga qarab to‘g‘ri ajrating.',
    type: 'exercise',
    dueDate: 'Seshanba, 18:30 gacha',
    completed: false,
    scheduledTime: '11:00 - 11:15',
    dayOfWeek: 'Seshanba',
    targetModule: 'rasm',
    estimatedMinutes: 15,
  },
  {
    id: 'asg-3',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: 'Tovushni top: «R» va «L» tovushlarini aniqlash',
    description: 'Eshitilgan so‘zlarda qaysi tovush borligini toping va fonematik eshitishni charxlang.',
    type: 'exercise',
    targetSound: 'R',
    dueDate: 'Chorshanba, 15:00 gacha',
    completed: false,
    scheduledTime: '09:30 - 09:45',
    dayOfWeek: 'Chorshanba',
    targetModule: 'tovush',
    estimatedMinutes: 15,
  },
  {
    id: 'asg-4',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: 'So‘zni tuz: Bo‘g‘inlardan to‘g‘ri so‘z yasash',
    description: 'Aralashib ketgan bo‘g‘inlarni to‘g‘ri tartibda birlashtiring.',
    type: 'exercise',
    dueDate: 'Payshanba, 18:00 gacha',
    completed: false,
    scheduledTime: '15:30 - 15:50',
    dayOfWeek: 'Payshanba',
    targetModule: 'soz',
    estimatedMinutes: 20,
  },
  {
    id: 'asg-5',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: 'Gap tuzish amaliyoti: Voqeiy rasmlar asosida',
    description: 'Berilgan so‘zlarni mantiqiy ketma-ketlikda joylashtirib, chiroyli gap tuzing.',
    type: 'exercise',
    dueDate: 'Juma, 19:00 gacha',
    completed: false,
    scheduledTime: '17:30 - 17:50',
    dayOfWeek: 'Juma',
    targetModule: 'gap',
    estimatedMinutes: 20,
  },
  {
    id: 'asg-6',
    studentId: 'student-1',
    teacherId: 'user-teacher-1',
    title: 'Logopedik qayta diagnostika testi',
    description: 'Fonematik idrok va tovushlarni farqlash bo‘yicha 10 ta savolli tekshiruv.',
    type: 'diagnostic',
    dueDate: 'Shanba, 18:00 gacha',
    completed: false,
    scheduledTime: '16:00 - 16:30',
    dayOfWeek: 'Shanba',
    targetModule: 'diagnostika',
    estimatedMinutes: 30,
  },
];

// Initial Notifications
export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    recipientId: 'user-parent-1',
    recipientRole: 'parent',
    title: 'Bugungi mashqlar yakunlandi 🎉',
    message: 'Farzandingiz Ali bugungi talaffuz mashqlarini muvaffaqiyatli bajardi.',
    type: 'progress',
    timestamp: '10 daqiqa oldin',
    read: false,
    studentId: 'student-1',
    studentName: 'Ali Valiyev',
  },
  {
    id: 'notif-2',
    recipientId: 'user-parent-1',
    recipientRole: 'parent',
    title: 'R tovushi bo‘yicha ajoyib natija! ⭐',
    message: 'Farzandingiz R tovushi bo‘yicha 80% natija ko‘rsatdi. O‘sish dinamikasi ijobiy.',
    type: 'progress',
    timestamp: '2 soat oldin',
    read: false,
    studentId: 'student-1',
    studentName: 'Ali Valiyev',
  },
  {
    id: 'notif-3',
    recipientId: 'user-parent-1',
    recipientRole: 'parent',
    title: 'Logopeddan yangi topshiriq 📝',
    message: 'Logoped Dilnoza Karimova: «Rasmlar kuni» hikoyasini uyda birga tinglashni tavsiya qildi.',
    type: 'assignment',
    timestamp: 'Bugun, 09:15',
    read: true,
    studentId: 'student-1',
    studentName: 'Ali Valiyev',
  },
  {
    id: 'notif-4',
    recipientId: 'user-teacher-1',
    recipientRole: 'teacher',
    title: 'Vazifa topshirildi 📥',
    message: 'Ali Valiyev «R tovushi mashqi»ni bajardi (Natija: 85%).',
    type: 'progress',
    timestamp: 'Bugun, 11:22',
    read: false,
    studentId: 'student-1',
    studentName: 'Ali Valiyev',
  },
  {
    id: 'notif-5',
    recipientId: 'user-admin',
    recipientRole: 'superadmin',
    title: 'Tizim statistikasi 📊',
    message: 'Bugun Notiq-Kids platformasida 12 ta diagnostika testi va 48 ta talaffuz mashg‘uloti o‘tkazildi.',
    type: 'system',
    timestamp: 'Bugun, 08:00',
    read: true,
  },
];

// Local Storage Helpers
export function loadUsers(): User[] {
  if (typeof window === 'undefined') return DEFAULT_USERS;
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY) || localStorage.getItem(LEGACY_USERS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_USERS;
  } catch {
    return DEFAULT_USERS;
  }
}

export function saveUsers(users: User[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Error saving users:', e);
  }
}

export function loadActiveUser(): User {
  const users = loadUsers();
  if (typeof window === 'undefined') return users[0];
  try {
    const activeId = localStorage.getItem(ACTIVE_USER_KEY);
    const found = users.find((u) => u.id === activeId);
    return found || users[0]; // defaults to superadmin
  } catch {
    return users[0];
  }
}

export function saveActiveUser(user: User): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACTIVE_USER_KEY, user.id);
  } catch (e) {
    console.error('Error saving active user:', e);
  }
}

export function loadAssignments(): Assignment[] {
  if (typeof window === 'undefined') return DEFAULT_ASSIGNMENTS;
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_STORAGE_KEY) || localStorage.getItem(LEGACY_ASSIGNMENTS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_ASSIGNMENTS;
  } catch {
    return DEFAULT_ASSIGNMENTS;
  }
}

export function saveAssignments(assignments: Assignment[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ASSIGNMENTS_STORAGE_KEY, JSON.stringify(assignments));
  } catch (e) {
    console.error('Error saving assignments:', e);
  }
}

export function loadNotifications(): NotificationItem[] {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATIONS;
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY) || localStorage.getItem(LEGACY_NOTIFICATIONS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_NOTIFICATIONS;
  } catch {
    return DEFAULT_NOTIFICATIONS;
  }
}

export function saveNotifications(notifications: NotificationItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  } catch (e) {
    console.error('Error saving notifications:', e);
  }
}

export function loadSoundProgress(): Record<string, PronunciationSoundProgress> {
  if (typeof window === 'undefined') return DEFAULT_SOUND_PROGRESS;
  try {
    const raw = localStorage.getItem(SOUND_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_SOUND_PROGRESS;
  } catch {
    return DEFAULT_SOUND_PROGRESS;
  }
}

export function saveSoundProgress(data: Record<string, PronunciationSoundProgress>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SOUND_PROGRESS_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving sound progress:', e);
  }
}

export function loadResources(): ResourceItem[] {
  if (typeof window === 'undefined') return RESOURCES_DATA;
  try {
    const raw = localStorage.getItem(RESOURCES_STORAGE_KEY);
    if (!raw) return RESOURCES_DATA;
    const parsed: ResourceItem[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < RESOURCES_DATA.length) {
      localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(RESOURCES_DATA));
      return RESOURCES_DATA;
    }
    return parsed;
  } catch {
    return RESOURCES_DATA;
  }
}

export function saveResources(resources: ResourceItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(resources));
  } catch (e) {
    console.error('Error saving resources:', e);
  }
}

// Function to trigger Browser Web Notification API if permitted
export function triggerSystemNotification(title: string, body: string): void {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
        });
      } catch (err) {
        console.warn('System notification error:', err);
      }
    }
  }
}
