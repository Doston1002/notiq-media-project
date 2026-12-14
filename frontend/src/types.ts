export type ViewMode = 
  | 'home' 
  | 'diagnostika' 
  | 'tovush' 
  | 'rasm' 
  | 'soz' 
  | 'gap' 
  | 'hikoya' 
  | 'natijalar' 
  | 'logoped'
  | 'talaffuz'
  | 'hikoyachalar'
  | 'kutubxona'
  | 'artikulyatsiya'
  | 'tez_aytish'
  | 'reja'
  | 'dost'
  | 'admin_dashboard'
  | 'superadmin_dashboard'
  | 'parent_dashboard'
  | 'chat'
  | 'kurslar';

export type UserRole = 'superadmin' | 'student' | 'teacher' | 'parent';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar: string;
  status: 'active' | 'inactive';
  preferredLang?: 'uz' | 'ru' | 'en' | 'kaa';
  phone?: string;
  createdAt: string;
  // Relational mappings
  studentId?: string;           // If role === 'student'
  assignedTeacherId?: string;   // If role === 'student': who is their logoped
  parentIds?: string[];         // If role === 'student': linked parents
  childrenIds?: string[];       // If role === 'parent': their linked children
  assignedStudentIds?: string[];// If role === 'teacher': their assigned students
  organization?: string;
}

export type DiagnosticArea = 
  | 'tovush_farqlash'
  | 'tovush_aniqlash'
  | 'lugat_boyligi'
  | 'gap_tuzish'
  | 'boglanishli_nutq';

export interface DiagnosticQuestion {
  id: number;
  area: DiagnosticArea;
  title: string;
  instruction: string;
  promptWord?: string;
  audioText: string;
  options: {
    id: string;
    text: string;
    emoji?: string;
    isCorrect: boolean;
  }[];
  explanation: string;
}

export interface DiagnosticResult {
  date: string;
  scores: Record<DiagnosticArea, number>;
  totalScore: number;
  weakestAreas: DiagnosticArea[];
  strongestAreas: DiagnosticArea[];
  recommendations: {
    moduleId: ViewMode;
    moduleTitle: string;
    description: string;
    reason: string;
  }[];
}

// Pronunciation Training (Talaffuzni rivojlantirish) Data Structures
export type PronunciationLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface PronunciationExercise {
  id: string;
  targetSound: string;         // e.g. "R", "L", "S", "SH", "CH", "Q"
  level: PronunciationLevel;   // 1 to 8
  levelTitle: string;          // e.g. "1-bosqich: Faqat tovush", "2-bosqich: Tovush + unli"
  prompt: string;              // e.g. "R", "RA", "Raketa", "Arava", "Anor", "Qizil gul"
  emoji: string;
  wordOrPhrase: string;
  syllables?: string[];
  phoneticHint: string;        // Anatomical/logopedic hint
  stage: 1 | 2;                // 1: Model imitation, 2: Independent speech
  sentenceContext?: string;
  difficulty: 'boshlangich' | 'orta' | 'yuqori';
}

export interface PronunciationSoundProgress {
  sound: string;               // e.g. "R"
  totalAttempts: number;
  correctAttempts: number;
  accuracy: number;            // e.g. 70
  currentLevel: PronunciationLevel;
  completedLevels?: number[];  // Levels 1..8 fully completed (3/3 exercises)
  completedExercisesByLevel?: Record<string, string[]>; // Map of level '1'..'8' -> passed exercise IDs
  lastPracticed: string;
  difficultyNote?: string;
}

export interface MasteryBadgeRecord {
  sound: string;               // e.g. "R", "L", "S", "SH", "CH", "Q"
  title: string;               // "Notiq Ustasi"
  badgeCode: string;           // e.g. "NK-R-88-2026"
  awardedAt: string;           // ISO timestamp
  accuracy: number;            // Accuracy % at mastery
  totalStars: number;          // 24
  completedLevels: number;     // 8
}

export interface MasteryCongratsRecord {
  sound: string;               // e.g. "R", "L", "S", "SH", "CH", "Q"
  soundTitle: string;          // e.g. "R tovushi"
  messageText: string;         // Gemini AI Uzbek congratulation text
  createdAt: string;           // ISO timestamp
  badgeCode: string;           // e.g. "NK-R-012026"
  modelUsed?: string;
  isFavorite?: boolean;
  favoritedAt?: string;
}

export interface StarPathDailySnapshot {
  date: string;                // 'YYYY-MM-DD'
  sound: string;               // 'R' | 'L' | 'S' | 'SH' | 'CH' | 'Q'
  unlockedStage: number;       // 1..8
  completedStages: number;     // 0..8
  totalStars: number;          // 0..24
  exercisesDoneToday: number;  // count of passed/attempted exercises that day
  accuracy: number;            // 0..100
  dailyAccuracySum?: number;   // sum of 0..100 scores recorded that day for true daily average
  dailyCorrectCount?: number;  // count of successful voice evaluations that day
}

// Storytelling Module Data Structures
export interface StoryVocabularyItem {
  word: string;
  meaning: string;
  soundHighlight?: string;
}

export interface StoryQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StorySequenceItem {
  id: number;
  order: number;
  text: string;
  emoji: string;
}

export interface Story {
  id: string;
  title: string;
  targetSound: string;
  grade: '1-sinf' | '2-sinf' | '3-sinf' | '4-sinf';
  durationMinutes: number;
  emojiCover: string;
  summary: string;
  text: string;
  vocabulary: StoryVocabularyItem[];
  questions: StoryQuestion[];
  sequenceItems: StorySequenceItem[];
  speakingPrompt: string;      // e.g. "Endi hikoyadagi 3 ta gapni o‘zingiz ayting..."
  moral: string;
  targetWords: string[];
}

// Homework / Individual Assignment
export interface Assignment {
  id: string;
  studentId: string;
  teacherId: string;
  title: string;
  description: string;
  type: 'pronunciation' | 'story' | 'diagnostic' | 'exercise';
  targetSound?: string;
  dueDate: string;
  completed: boolean;
  completedDate?: string;
  score?: number;
  notes?: string;
  scheduledTime?: string;
  dayOfWeek?: 'Dushanba' | 'Seshanba' | 'Chorshanba' | 'Payshanba' | 'Juma' | 'Shanba' | 'Yakshanba';
  targetModule?: ViewMode;
  estimatedMinutes?: number;
}

// Logoped Speech-Therapy Scheduled Lesson
export interface LogopedLesson {
  id: string;
  studentId: string;
  teacherId: string;
  teacherName: string;
  teacherTitle: string;
  title: string;
  topic: string;
  targetSound?: string;
  dayOfWeek: 'Dushanba' | 'Seshanba' | 'Chorshanba' | 'Payshanba' | 'Juma' | 'Shanba' | 'Yakshanba';
  dateStr: string;           // e.g. "Dushanba, 23-mart"
  startTime: string;         // e.g. "15:00"
  endTime: string;           // e.g. "15:45"
  durationMinutes: number;   // e.g. 45
  format: 'offline' | 'online';
  locationOrLink: string;    // "12-sonli umumta'lim maktabi, 304-logopediya xonasi" or "Notiq-Kids Onlayn xona"
  status: 'today' | 'upcoming' | 'completed' | 'cancelled';
  materialsNeeded: string[]; // e.g. ["Qo'l oynasi", "Artikulyatsion kartochkalar", "Nafas mashqi paxtasi"]
  notesForParent: string;
  reminderSet?: boolean;
}

// Notification System
export interface NotificationItem {
  id: string;
  recipientId: string;         // User ID or 'all'
  recipientRole?: UserRole;
  title: string;
  message: string;
  type: 'progress' | 'assignment' | 'alert' | 'system' | 'congrats';
  timestamp: string;
  read: boolean;
  studentId?: string;
  studentName?: string;
  actionView?: ViewMode;
}

// Educational Resource Library Item
export interface ResourceItem {
  id: string;
  title: string;
  category: 
    | 'talaffuz'
    | 'tovushlar'
    | 'lugat'
    | 'gap_tuzish'
    | 'hikoyalar'
    | 'tinglab_tushunish'
    | 'rasm_asosida'
    | 'oyinli';
  grade: '1-sinf' | '2-sinf' | '3-sinf' | '4-sinf';
  targetSound: string;
  difficulty: 'boshlangich' | 'orta' | 'yuqori';
  description: string;
  mediaType: 'audio' | 'interactive' | 'story' | 'cards';
  icon: string;
  tags: string[];
  recommendedAge: string;
}

// Existing Exercise Types preserved
export interface TovushExercise {
  id: number;
  targetSound: string;
  question: string;
  audioPrompt: string;
  options: {
    id: string;
    word: string;
    emoji: string;
    hasSound: boolean;
  }[];
  feedbackCorrect: string;
  feedbackWrong: string;
}

export interface RasmExercise {
  id: number;
  word: string;
  emoji: string;
  category: string;
  syllables: string[];
  description: string;
  audioHint: string;
  options: string[];
}

export interface SozTuzExercise {
  id: number;
  word: string;
  emoji: string;
  syllables: string[];
  scrambledSyllables: string[];
  hint: string;
  sentenceExample: string;
}

export interface GapTuzExercise {
  id: number;
  difficulty: 'oson' | 'orta' | 'murakkab';
  pictureSequence: {
    emoji: string;
    label: string;
  }[];
  correctSentence: string;
  scrambledWords: string[];
  hint: string;
}

export interface HikoyaStep {
  id: number;
  stepNumber: number;
  title: string;
  emoji: string;
  text: string;
  questionPrompt: string;
}

export interface HikoyaExercise {
  id: number;
  title: string;
  theme: string;
  steps: HikoyaStep[];
  moral: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked?: boolean;
  unlockedDate?: string;
  iconName?: 'Volume2' | 'BookOpen' | 'Zap' | 'Puzzle' | 'Sparkles' | 'MessageSquare' | 'Star' | 'Flame' | 'Mic' | 'Award' | 'Trophy' | 'Crown' | 'Medal';
  category?: string;
  targetView?: ViewMode;
  hint?: string;
  colorScheme?: 'amber' | 'indigo' | 'emerald' | 'sky' | 'orange' | 'violet' | 'yellow' | 'rose' | 'teal';
  tier?: 'gold' | 'silver' | 'bronze';
  tierLabel?: string;
  currentValue?: number;
  targetValue?: number;
  unit?: string;
}

export interface DailyActivityPoint {
  date: string;         // 'YYYY-MM-DD'
  dayName: string;      // 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan', 'Yak'
  fullDayName: string;  // 'Dushanba', etc.
  stars: number;
  exercisesDone: number;
  accuracy: number;
}

export interface UserProgress {
  studentName: string;
  grade: string;
  stars: number;
  totalExercisesDone: number;
  correctAnswersCount: number;
  moduleProgress: {
    tovush: number;
    rasm: number;
    soz: number;
    gap: number;
    hikoya: number;
    talaffuz?: number;
    hikoyachalar?: number;
  };
  pronunciationStats?: Record<string, PronunciationSoundProgress>;
  pronunciationRoadmapVersion?: number;
  masteryBadges?: Record<string, MasteryBadgeRecord>;
  masteryCongratsHistory?: Record<string, MasteryCongratsRecord>;
  starPathHistory?: StarPathDailySnapshot[];
  diagnosticHistory: DiagnosticResult[];
  lastActive: string;
  streakDays: number;
  unlockedBadges: string[];
  todayDate?: string;
  todayExercisesDone?: number;
  dailyGoal?: number;
  dailyStarsCount?: number;
  dailyStarClaimedDate?: string;
  activityHistory?: DailyActivityPoint[];
  warmUpHistory?: WarmUpSessionRecord[];
  totalWarmUpSeconds?: number;
  breathGamesCompleted?: number;
  tongueTwistersCompleted?: number;
  virtualPet?: VirtualPetState;
  personalPlan14Day?: PersonalPlan14Day;
  activeLang?: 'uz' | 'ru' | 'en' | 'kaa';
  progressByLang?: Partial<Record<'uz' | 'ru' | 'en' | 'kaa', Omit<UserProgress, 'progressByLang'>>>;
}

export interface StudentProfile {
  id: string;
  name: string;
  grade: string;
  age: number;
  avatar: string;
  logopedicDiagnosis: string;
  soundDifficulties: string[];
  diagnosticScores: Record<DiagnosticArea, number>;
  pronunciationScores?: Record<string, number>; // e.g. { "S": 60, "SH": 85, "R": 40, "L": 75 }
  totalExercisesCompleted: number;
  accuracyRate: number;
  lastSession: string;
  notes: string;
  recommendedModules: ViewMode[];
  assignedTeacherId?: string;
  parentId?: string;
}

export type ViewType = ViewMode;
export type DeviceViewMode = 'desktop' | 'mobile';

// Audio Warm-up types (30-second speech preparation exercises)
export type WarmUpCategory = 'breathing' | 'lip_gymnastics';

export interface WarmUpPhase {
  startSecond: number;
  endSecond: number;
  phase: 'inhale' | 'hold' | 'exhale' | 'smile' | 'tube' | 'action' | 'rest';
  actionText: string;
  speechPrompt: string;
  visualCue: string;
  tip?: string;
}

export interface WarmUpExercise {
  id: string;
  title: string;
  category: WarmUpCategory;
  categoryLabel: string;
  durationSeconds: number; // 30 seconds
  emoji: string;
  shortDesc: string;
  benefit: string;
  soundCueType: 'rising_sine' | 'ocean_breeze' | 'rhythmic_click' | 'melody_chime' | 'gentle_hum';
  instructions: WarmUpPhase[];
}

export interface WarmUpSessionRecord {
  id: string;
  exerciseId: string;
  title: string;
  category: WarmUpCategory;
  categoryLabel: string;
  emoji: string;
  durationSeconds: number;
  completedAt: string;
  dateFormatted: string;
  dayName: string;
  starsEarned: number;
}

export type StudentActivityType =
  | 'exercise'
  | 'pronunciation'
  | 'diagnostic'
  | 'warmup'
  | 'story'
  | 'assignment'
  | 'mastery'
  | 'ai_practice';

export interface StudentActivityEvent {
  id: string;
  studentId: string;
  studentName: string;
  type: StudentActivityType;
  moduleKey?: string;
  title: string;
  detail: string;
  isSuccess?: boolean;
  score?: number;
  starsEarned?: number;
  targetSound?: string;
  level?: number;
  createdAt: string;
}

// Voice Homework Submission & Therapist Review
export interface HomeworkSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  teacherId: string;
  submittedById: string;
  submittedByName: string;
  audioDataUrl: string;
  durationSec: number;
  studentNote?: string;
  status: 'submitted' | 'reviewed';
  teacherScore?: number; // 1..5 stars
  teacherComment?: string;
  teacherAudioUrl?: string;
  reviewedByName?: string;
  createdAt: string;
  reviewedAt?: string;
}

// Dual-Channel Live Chat (Teacher <-> Parent & Teacher <-> Student)
export type ChatChannel = 'teacher_parent' | 'teacher_student';

export type ChatAttachmentKind = 'image' | 'video' | 'file';

export interface ChatAttachmentRecord {
  id: string;
  kind: ChatAttachmentKind;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
}

export interface ChatMessageRecord {
  id: string;
  studentId: string;
  channel: ChatChannel;
  senderId: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  stickerId?: string;
  stickerEmoji?: string;
  audioDataUrl?: string;
  durationSec?: number;
  attachments?: ChatAttachmentRecord[];
  createdAt: string;
}

export interface ChatRoomSummary {
  studentId: string;
  studentName: string;
  studentAvatar: string;
  studentGrade?: string;
  channel: ChatChannel;
  canSend: boolean;
  isReadOnlyOversight: boolean;
  counterpartName: string;
  counterpartRole: UserRole;
  counterpartAvatar: string;
  counterpartOnline: boolean;
  unreadCount: number;
  lastMessageText: string;
  lastMessageAt: string | null;
  lastMessageSenderName?: string;
}

// Telegram-style Group Management & Group Chat
export type GroupAudienceType = 'students' | 'parents' | 'mixed';
export type GroupMessageKind = 'user' | 'system';
export type GroupAvatarColor =
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'teal'
  | 'orange';

export type GroupGradeLevel =
  | 'preschool'
  | '1-sinf'
  | '2-sinf'
  | '3-sinf'
  | '4-sinf'
  | 'mixed';

export interface ChatGroupMember {
  userId: string;
  name: string;
  role: UserRole;
  avatar: string;
  isAdmin: boolean;
  isCreator: boolean;
  online: boolean;
  organization?: string;
}

export interface ChatGroupCandidate {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  organization?: string;
  linkedStudentName?: string;
  online: boolean;
}

export interface ChatGroupSummary {
  id: string;
  name: string;
  description: string;
  avatarEmoji: string;
  avatarColor?: GroupAvatarColor;
  audienceType: GroupAudienceType;
  grade?: GroupGradeLevel;
  isArchived?: boolean;
  createdById: string;
  createdByName: string;
  adminIds: string[];
  memberIds: string[];
  members: ChatGroupMember[];
  memberCount: number;
  onlineCount: number;
  isAdmin: boolean;
  isCreator: boolean;
  canSend: boolean;
  onlyAdminsCanPost: boolean;
  inviteCode?: string;
  unreadCount: number;
  lastMessageText: string;
  lastMessageAt: string | null;
  lastMessageSenderName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroupChatMessageRecord {
  id: string;
  groupId: string;
  kind: GroupMessageKind;
  senderId: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  stickerId?: string;
  stickerEmoji?: string;
  audioDataUrl?: string;
  durationSec?: number;
  attachments?: ChatAttachmentRecord[];
  createdAt: string;
}

// 14-Day Adaptive Personal AI Speech Therapy Plan
export interface PersonalPlanTask {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  targetModule: ViewMode;
  targetSound?: string;
  completed?: boolean;
}

export interface PersonalPlanDay {
  day: number; // 1..14
  theme: string;
  focusSound: string;
  tip: string;
  tasks: PersonalPlanTask[];
}

export interface PersonalPlan14Day {
  generatedAt: string;
  lang: 'uz' | 'ru' | 'en' | 'kaa';
  focusSounds: string[];
  summary: string;
  source: 'gemini' | 'clinical-engine';
  days: PersonalPlanDay[];
}

// Virtual Companion Pet & Star Reward Shop
export type CompanionSpecies = 'lion' | 'owl' | 'bunny' | 'puppy';

export interface VirtualPetState {
  species: CompanionSpecies;
  petName: string;
  happiness: number; // 0..100
  energy: number; // 0..100
  xp: number;
  starsSpent: number;
  ownedItemIds: string[];
  equippedHatId?: string;
  equippedAccessoryId?: string;
  equippedBackgroundId?: string;
  lastFedAt?: string;
}

