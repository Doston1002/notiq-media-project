export type AppLanguage = 'uz' | 'ru' | 'en' | 'kaa';

export type UserRole = 'superadmin' | 'teacher' | 'parent' | 'student';

export type ChatChannel = 'teacher_parent' | 'teacher_student';

export type StudentSubScreen =
  | 'exercises_hub'
  | 'tovush'
  | 'rasm'
  | 'soz'
  | 'gap'
  | 'hikoya'
  | 'artikulyatsiya'
  | 'tez_aytish'
  | 'reja'
  | 'dost'
  | 'kutubxona'
  | 'diagnostika'
  | 'ai_helper';

export type MobileTabKey =
  // Student primary tabs (5 thumb-zone tabs)
  | 'home'
  | 'talaffuz'
  | 'hikoyalar'
  | 'chat'
  | 'natijalar'
  // Student secondary / sub-module views
  | StudentSubScreen
  // Parent tabs (5 compact bottom sections)
  | 'parent_overview'
  | 'parent_live'
  | 'parent_analytics'
  | 'parent_homework'
  | 'parent_chat'
  // Teacher / Logoped tabs (5 compact bottom sections)
  | 'teacher_students'
  | 'teacher_analytics'
  | 'teacher_tasks'
  | 'teacher_parents'
  | 'teacher_chat'
  // SuperAdmin tabs
  | 'admin_users'
  | 'admin_linking'
  | 'admin_stats'
  | 'admin_chat';

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar: string;
  phone?: string;
  organization?: string;
  assignedTeacherId?: string;
  assignedStudentIds?: string[];
  childrenIds?: string[];
  parentIds?: string[];
  createdAt: string;
  createdBy?: string;
  status: 'active' | 'inactive';
}

export interface ProfileRelatedPerson {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone?: string;
  organization?: string;
  status?: 'active' | 'inactive';
}

export interface ProfileRoleDetails {
  role: UserRole;
  student?: {
    grade: string;
    stars: number;
    streakDays: number;
    todayExercisesDone: number;
    dailyGoal: number;
    totalExercisesDone: number;
    assignmentsCount: number;
    completedAssignmentsCount: number;
    assignedTeacher: ProfileRelatedPerson | null;
    parents: ProfileRelatedPerson[];
  };
  parent?: {
    childrenCount: number;
    children: ProfileRelatedPerson[];
    assignedTeacher: ProfileRelatedPerson | null;
  };
  teacher?: {
    organization: string;
    studentsCount: number;
    parentsCount: number;
    students: ProfileRelatedPerson[];
    parents: ProfileRelatedPerson[];
  };
  superadmin?: {
    totalUsers: number;
    studentsCount: number;
    parentsCount: number;
    teachersCount: number;
    superadminsCount: number;
    activeSuperadminsCount: number;
  };
}

export interface MyProfileResponse {
  user: AuthUser;
  roleDetails: ProfileRoleDetails;
  canDeleteAccount: boolean;
  deleteBlockedReason: string | null;
  passwordUpdated?: boolean;
}

export interface UpdateMyProfilePayload {
  name?: string;
  avatar?: string;
  phone?: string;
  organization?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface TeacherOption {
  id: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  avatar: string;
  assignedStudentIds?: string[];
}

export interface PronunciationSoundProgress {
  sound: string;
  currentLevel: number;
  completedLevels: number[];
  attempts: number;
  successes: number;
  bestAccuracy: number;
  lastAccuracy?: number;
  mastered: boolean;
  masteredAt?: string;
}

export interface DiagnosticResult {
  id: string;
  date: string;
  overallScore: number;
  correctCount: number;
  totalQuestions: number;
  recommendedSounds?: string[];
  notes?: string;
}

export interface StudentAssignment {
  id: string;
  studentId: string;
  teacherId: string;
  title: string;
  description: string;
  type: 'pronunciation' | 'story' | 'diagnostic' | 'exercise';
  targetSound?: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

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
  teacherScore?: number;
  teacherComment?: string;
  teacherAudioUrl?: string;
  reviewedByName?: string;
  createdAt: string;
  reviewedAt?: string;
}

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

export interface PersonalPlanTask {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  targetModule: string;
  targetSound?: string;
  completed?: boolean;
}

export interface PersonalPlanDay {
  day: number;
  theme: string;
  focusSound: string;
  tip: string;
  tasks: PersonalPlanTask[];
}

export interface PersonalPlan14Day {
  generatedAt: string;
  lang: AppLanguage;
  focusSounds: string[];
  summary: string;
  source: 'gemini' | 'clinical-engine';
  days: PersonalPlanDay[];
}

export type CompanionSpecies = 'lion' | 'owl' | 'bunny' | 'puppy';

export interface VirtualPetState {
  species: CompanionSpecies;
  petName: string;
  happiness: number;
  energy: number;
  xp: number;
  starsSpent: number;
  ownedItemIds: string[];
  equippedHatId?: string;
  equippedAccessoryId?: string;
  lastFedAt?: string;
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

export interface UserProgress {
  studentName: string;
  grade: string;
  stars: number;
  dailyStarsCount: number;
  todayExercisesDone: number;
  dailyGoal: number;
  streakDays: number;
  totalExercisesDone: number;
  correctAnswersCount: number;
  unlockedBadges: string[];
  pronunciationProgress: Record<string, PronunciationSoundProgress>;
  diagnosticResults: DiagnosticResult[];
  breathGamesCompleted?: number;
  tongueTwistersCompleted?: number;
  personalPlan14Day?: PersonalPlan14Day;
  virtualPet?: VirtualPetState;
  todayDate?: string;
  dailyStarClaimedDate?: string;
  lastActiveDate?: string;
}

export interface ParentChildOverview {
  child: AuthUser;
  teacher: {
    id: string;
    name: string;
    organization?: string;
    phone?: string;
    avatar: string;
  } | null;
  progress: Record<string, unknown> | null;
  progressUpdatedAt: string | null;
  assignments: StudentAssignment[];
  activities: StudentActivityEvent[];
  isOnline: boolean;
  lastSeenAt?: string | null;
}

export interface TeacherStudentOverview {
  student: AuthUser;
  parents: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  }[];
  progress: Record<string, unknown> | null;
  progressUpdatedAt: string | null;
  assignments: StudentAssignment[];
  activities: StudentActivityEvent[];
  isOnline: boolean;
  lastSeenAt?: string | null;
}

export interface PronunciationEvaluationResult {
  transcript: string;
  matchScore: number;
  clarityScore: number;
  clarityFeedback: string;
  pronunciationScore: number;
  pronunciationFeedback: string;
  isSuccess: boolean;
  praise: string;
  tip: string;
  targetSoundNote?: string;
  spokenFeedbackText: string;
}

export interface AuthCodeRequestResponse {
  success: boolean;
  deliveryMode: 'smtp' | 'preview';
  smtpConfigured: boolean;
  expiresInSeconds: number;
  message: string;
  previewCode?: string;
}

export interface FindEmailByPhoneResponse {
  found: boolean;
  maskedEmail?: string;
  role?: UserRole;
  name?: string;
  message: string;
}

export type RealtimeConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export type MobileRealtimeEvent =
  | { type: 'connection:state'; state: RealtimeConnectionState }
  | {
      type: 'student:activity';
      studentId: string;
      studentName: string;
      activity: StudentActivityEvent;
      progress: Record<string, unknown> | null;
      progressUpdatedAt: string | null;
    }
  | {
      type: 'student:progress_updated';
      studentId: string;
      studentName: string;
      progress: Record<string, unknown>;
      updatedAt: string;
    }
  | {
      type: 'student:assignment_updated';
      action: 'created' | 'toggled';
      studentId: string;
      studentName: string;
      assignment: StudentAssignment;
    }
  | {
      type: 'student:homework_submitted' | 'student:homework_reviewed';
      studentId: string;
      studentName: string;
      submission: HomeworkSubmission;
      assignment?: StudentAssignment | null;
    }
  | {
      type: 'student:chat_message';
      studentId: string;
      studentName: string;
      channel: ChatChannel;
      message: ChatMessageRecord;
    }
  | {
      type: 'student:presence';
      studentId: string;
      studentName: string;
      online: boolean;
      timestamp: string;
      lastSeenAt?: string;
    };
