import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import './global.css';

import {
  AuthUser,
  MobileTabKey,
  RealtimeConnectionState,
  StudentActivityType,
  StudentAssignment,
  UserProgress,
} from './src/types';
import { MobileLanguageProvider } from './src/i18n';
import { mobileApi } from './src/services/apiClient';
import { mobileRealtime } from './src/services/realtimeClient';
import {
  GUEST_PREVIEW_PROGRESS,
  createDefaultStudentProgress,
  deriveBadges,
  loadCachedAssignments,
  loadCachedProgress,
  normalizeStudentProgress,
  saveCachedAssignments,
  saveCachedProgress,
} from './src/services/storageService';
import {
  applyMobileDailyGoalMilestone,
  claimMobileDailyConfettiBlastOnceToday,
  getMobileLocalDateKey,
} from './src/services/streakService';
import { triggerGoalRingHaptic } from './src/services/hapticsService';
import { AppTopBar } from './src/components/AppTopBar';
import { ConfettiBlastOverlay } from './src/components/ConfettiBlastOverlay';
import { RoleBottomNav, getDefaultTabForRole } from './src/components/RoleBottomNav';
import { UserProfileModal } from './src/components/UserProfileModal';
import { NotiqVoiceWaveLoader, TopTransitionBar } from './src/components/VoiceWaveLoader';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { TalaffuzScreen } from './src/screens/TalaffuzScreen';
import { HikoyalarScreen } from './src/screens/HikoyalarScreen';
import { DiagnostikaScreen } from './src/screens/DiagnostikaScreen';
import { NatijalarScreen } from './src/screens/NatijalarScreen';
import { ParentScreen } from './src/screens/ParentScreen';
import { LogopedScreen } from './src/screens/LogopedScreen';
import { SuperAdminScreen } from './src/screens/SuperAdminScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { SpeechGamesScreen } from './src/screens/SpeechGamesScreen';
import { InteractiveLabsScreen } from './src/screens/InteractiveLabsScreen';
import { PersonalPlanScreen } from './src/screens/PersonalPlanScreen';
import { VirtualCompanionScreen } from './src/screens/VirtualCompanionScreen';
import { AiHelperScreen } from './src/screens/AiHelperScreen';

function isChatTab(tab: MobileTabKey): boolean {
  return (
    tab === 'chat' ||
    tab === 'parent_chat' ||
    tab === 'teacher_chat' ||
    tab === 'admin_chat'
  );
}

const MobileAppShell: React.FC = () => {
  const [bootstrapping, setBootstrapping] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<MobileTabKey>('home');
  const [realtimeState, setRealtimeState] =
    useState<RealtimeConnectionState>('disconnected');
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // Student Role State (synced with backend + offline AsyncStorage cache)
  const [studentProgress, setStudentProgress] = useState<UserProgress>(
    createDefaultStudentProgress()
  );
  const [studentAssignments, setStudentAssignments] = useState<StudentAssignment[]>([]);
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentRefreshing, setStudentRefreshing] = useState(false);

  // Shared active selections across Parent & Logoped bottom bars
  const [parentSelectedChildId, setParentSelectedChildId] = useState<string | null>(null);
  const [teacherSelectedStudentId, setTeacherSelectedStudentId] = useState<string | null>(null);

  // Non-blocking toast notice & first-time-today daily goal confetti blast
  const [toast, setToast] = useState<string | null>(null);
  const [confettiBlastId, setConfettiBlastId] = useState(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeTabRef = useRef<MobileTabKey>(activeTab);
  activeTabRef.current = activeTab;

  const triggerDailyConfettiOnce = useCallback((userId: string) => {
    claimMobileDailyConfettiBlastOnceToday(userId)
      .then((shouldBlast) => {
        if (!shouldBlast) return;
        void triggerGoalRingHaptic('success');
        setConfettiBlastId((prev) => prev + 1);
      })
      .catch(() => {});
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const refreshUnreadChatCount = useCallback(async () => {
    try {
      const res = await mobileApi.fetchChatRooms();
      setUnreadChatCount(res.totalUnread || 0);
    } catch {
      // keep existing count when offline
    }
  }, []);

  const loadStudentBackendData = useCallback(
    async (studentUser: AuthUser, isRefresh = false) => {
      if (isRefresh) setStudentRefreshing(true);
      else setStudentLoading(true);
      try {
        if (!isRefresh) {
          const [cachedProg, cachedAsgs] = await Promise.all([
            loadCachedProgress(studentUser.id),
            loadCachedAssignments(studentUser.id),
          ]);
          if (cachedProg) setStudentProgress(cachedProg);
          if (cachedAsgs.length > 0) setStudentAssignments(cachedAsgs);
        }

        const data = await mobileApi.getMyStudentData();
        const normalized = normalizeStudentProgress(
          data.progress,
          studentUser.name,
          studentUser.organization || '1-sinf'
        );
        const asgs = data.assignments || [];
        setStudentProgress(normalized);
        setStudentAssignments(asgs);
        await Promise.all([
          saveCachedProgress(studentUser.id, normalized),
          saveCachedAssignments(studentUser.id, asgs),
        ]);
      } catch (err: any) {
        if (!isRefresh) {
          const cached = await loadCachedProgress(studentUser.id);
          if (!cached) {
            setStudentProgress(
              createDefaultStudentProgress(
                studentUser.name,
                studentUser.organization || '1-sinf'
              )
            );
          }
        }
        showToast(err?.message || 'Oflayn keshdan ko‘rsatilmoqda');
      } finally {
        setStudentLoading(false);
        setStudentRefreshing(false);
      }
    },
    [showToast]
  );

  // Initial App Boot: restore session + check bootstrap status
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { token, user: cachedUser } = await mobileApi.init();

        try {
          const status = await mobileApi.getAuthStatus();
          if (active) setNeedsBootstrap(Boolean(status.needsBootstrap));
        } catch {
          // Offline start
        }

        if (token) {
          try {
            const { user: verifiedUser } = await mobileApi.getMe();
            if (!active) return;
            setUser(verifiedUser);
            setActiveTab(getDefaultTabForRole(verifiedUser.role));
            mobileRealtime.connect(token);
            refreshUnreadChatCount();
            if (verifiedUser.role === 'student') {
              await loadStudentBackendData(verifiedUser);
            }
          } catch (err: any) {
            if (err?.status === 401 || err?.status === 403) {
              await mobileApi.clearSession();
            } else if (cachedUser && active) {
              // Offline resume with cached user
              setUser(cachedUser);
              setActiveTab(getDefaultTabForRole(cachedUser.role));
              if (cachedUser.role === 'student') {
                await loadStudentBackendData(cachedUser);
              }
            }
          }
        }
      } finally {
        if (active) setBootstrapping(false);
      }
    })();

    return () => {
      active = false;
      mobileRealtime.disconnect();
    };
  }, [loadStudentBackendData, refreshUnreadChatCount]);

  // Global real-time subscription: connection state, assignments, chat unread badges
  useEffect(() => {
    const unsub = mobileRealtime.subscribe((evt) => {
      if (evt.type === 'connection:state') {
        setRealtimeState(evt.state);
        return;
      }

      if (
        evt.type === 'student:assignment_updated' &&
        user?.role === 'student' &&
        evt.studentId === user.id
      ) {
        setStudentAssignments((prev) => {
          const exists = prev.some((a) => a.id === evt.assignment.id);
          const next = exists
            ? prev.map((a) => (a.id === evt.assignment.id ? evt.assignment : a))
            : [evt.assignment, ...prev];
          saveCachedAssignments(user.id, next).catch(() => {});
          return next;
        });
        if (evt.action === 'created') {
          showToast(`Yangi vazifa: ${evt.assignment.title}`);
        }
        return;
      }

      if (evt.type === 'student:chat_message' && user) {
        if (evt.message.senderId !== user.id && !isChatTab(activeTabRef.current)) {
          setUnreadChatCount((c) => c + 1);
          showToast(`💬 ${evt.message.senderName}: ${evt.message.text || 'Ovozli xabar'}`);
        }
      }
    });

    const unsubReconnect = mobileRealtime.onReconnect(() => {
      if (user) {
        refreshUnreadChatCount();
        if (user.role === 'student') {
          loadStudentBackendData(user, true);
        }
      }
    });

    return () => {
      unsub();
      unsubReconnect();
    };
  }, [user, showToast, refreshUnreadChatCount, loadStudentBackendData]);

  const handleAuthenticated = async (authenticatedUser: AuthUser) => {
    const token = mobileApi.getToken();
    setNeedsBootstrap(false);
    setUser(authenticatedUser);
    setShowAuthGate(false);
    setActiveTab(getDefaultTabForRole(authenticatedUser.role));
    if (token) {
      mobileRealtime.connect(token);
    }
    refreshUnreadChatCount();

    if (authenticatedUser.role === 'student') {
      await loadStudentBackendData(authenticatedUser);
    }
    showToast(`Xush kelibsiz, ${authenticatedUser.name}!`);
  };

  const handleLogout = async () => {
    mobileRealtime.disconnect();
    await mobileApi.logout();
    setProfileModalOpen(false);
    setUser(null);
    setUnreadChatCount(0);
    setParentSelectedChildId(null);
    setTeacherSelectedStudentId(null);
    setStudentAssignments([]);
    setActiveTab('home');
    setShowAuthGate(false);
    showToast('Tizimdan chiqildi');
  };

  const handleProfileUpdated = useCallback(
    (updatedUser: AuthUser) => {
      setUser(updatedUser);
      if (updatedUser.role === 'student') {
        setStudentProgress((prev) => {
          const next: UserProgress = {
            ...prev,
            studentName: updatedUser.name,
            grade: updatedUser.organization || prev.grade,
          };
          saveCachedProgress(updatedUser.id, next).catch(() => {});
          return next;
        });
      }
      showToast('Profil yangilandi');
    },
    [showToast]
  );

  const handleAccountDeleted = useCallback(() => {
    mobileRealtime.disconnect();
    setProfileModalOpen(false);
    setUser(null);
    setUnreadChatCount(0);
    setParentSelectedChildId(null);
    setTeacherSelectedStudentId(null);
    setStudentAssignments([]);
    setActiveTab('home');
    setShowAuthGate(false);
    showToast('Hisobingiz o‘chirildi');
  }, [showToast]);

  const handleUpdateStudentProgress = useCallback(
    (next: UserProgress) => {
      const { progress: evaluated, unlockedDailyGoalToday } = applyMobileDailyGoalMilestone(
        studentProgress,
        next
      );
      evaluated.unlockedBadges = deriveBadges(evaluated);
      setStudentProgress(evaluated);
      if (!user || user.role !== 'student') return;
      saveCachedProgress(user.id, evaluated).catch(() => {});
      mobileApi.saveMyStudentProgress(evaluated).catch(() => {});
      if (unlockedDailyGoalToday) {
        triggerDailyConfettiOnce(user.id);
      }
    },
    [user, studentProgress, triggerDailyConfettiOnce]
  );

  const handleRecordStudentActivity = useCallback(
    (
      payload: {
        type: StudentActivityType;
        moduleKey?: string;
        title: string;
        detail?: string;
        isSuccess?: boolean;
        score?: number;
        starsEarned?: number;
        targetSound?: string;
        level?: number;
      },
      updatedProgress?: UserProgress
    ) => {
      if (!user || user.role !== 'student') return;

      let nextProgress = updatedProgress;
      if (!nextProgress) {
        const todayKey = getMobileLocalDateKey();
        const earned = Math.max(0, payload.starsEarned || 0);
        const isSameDay = !studentProgress.todayDate || studentProgress.todayDate === todayKey;
        const baseTodayCount = isSameDay ? studentProgress.todayExercisesDone : 0;
        const draft: UserProgress = {
          ...studentProgress,
          stars: studentProgress.stars + earned,
          dailyStarsCount: studentProgress.dailyStarsCount + earned,
          todayDate: todayKey,
          todayExercisesDone: baseTodayCount + 1,
          totalExercisesDone: studentProgress.totalExercisesDone + 1,
          correctAnswersCount:
            studentProgress.correctAnswersCount + (payload.isSuccess ? 1 : 0),
          breathGamesCompleted:
            payload.moduleKey === 'artikulyatsiya'
              ? (studentProgress.breathGamesCompleted || 0) + 1
              : studentProgress.breathGamesCompleted,
          tongueTwistersCompleted:
            payload.moduleKey === 'tez_aytish'
              ? (studentProgress.tongueTwistersCompleted || 0) + 1
              : studentProgress.tongueTwistersCompleted,
          lastActiveDate: todayKey,
        };
        const { progress: evaluated, unlockedDailyGoalToday } = applyMobileDailyGoalMilestone(
          studentProgress,
          draft
        );
        evaluated.unlockedBadges = deriveBadges(evaluated);
        nextProgress = evaluated;
        setStudentProgress(evaluated);
        saveCachedProgress(user.id, evaluated).catch(() => {});
        if (unlockedDailyGoalToday) {
          triggerDailyConfettiOnce(user.id);
        }
      }

      mobileApi
        .recordMyStudentActivity({
          ...payload,
          progress: nextProgress,
        })
        .catch(() => {});
    },
    [user, studentProgress, triggerDailyConfettiOnce]
  );

  const handleToggleStudentAssignment = useCallback(
    async (assignmentId: string) => {
      if (!user || user.role !== 'student') return;
      try {
        const updated = await mobileApi.toggleAssignment(user.id, assignmentId);
        setStudentAssignments((prev) =>
          prev.map((a) => (a.id === updated.id ? updated : a))
        );
        if (updated.completed) {
          showToast('Vazifa bajarildi deb belgilandi!');
        }
      } catch (err: any) {
        showToast(err?.message || 'Vazifani yangilab bo‘lmadi');
      }
    },
    [user, showToast]
  );

  const handleParentSelectedChildChange = useCallback(
    (_progress: UserProgress, _childName: string) => {},
    []
  );

  // Boot Voice-Wave Splash Screen
  if (bootstrapping) {
    return (
      <View className="flex-1">
        <StatusBar style="dark" />
        <NotiqVoiceWaveLoader variant="splash" />
      </View>
    );
  }

  // Bootstrap or Explicit Auth Screen
  if (needsBootstrap || (!user && showAuthGate)) {
    return (
      <View className="flex-1">
        <StatusBar style="dark" />
        <AuthScreen
          onAuthenticated={handleAuthenticated}
          onContinueAsGuest={needsBootstrap ? undefined : () => setShowAuthGate(false)}
        />
      </View>
    );
  }

  // Guest Mode: Full Student Home Preview
  if (!user) {
    return (
      <View style={{ backgroundColor: '#FFFDF7' }} className="flex-1">
        <StatusBar style="dark" />
        <AppTopBar
          user={null}
          streakDays={GUEST_PREVIEW_PROGRESS.streakDays}
          todayExercisesDone={GUEST_PREVIEW_PROGRESS.todayExercisesDone}
          dailyGoal={GUEST_PREVIEW_PROGRESS.dailyGoal}
          realtimeState="disconnected"
          onOpenAuth={() => setShowAuthGate(true)}
        />
        <View className="flex-1">
          <HomeScreen
            progress={GUEST_PREVIEW_PROGRESS}
            assignments={[]}
            isGuest={true}
            onNavigate={() => setShowAuthGate(true)}
            onRequireAuth={() => setShowAuthGate(true)}
          />
        </View>
      </View>
    );
  }

  // Authenticated Role-Based Screens
  const renderRoleContent = () => {
    if (user.role === 'student') {
      switch (activeTab) {
        case 'talaffuz':
          return (
            <TalaffuzScreen
              progress={studentProgress}
              onUpdateProgress={handleUpdateStudentProgress}
              onRecordActivity={handleRecordStudentActivity}
            />
          );
        case 'hikoyalar':
          return (
            <HikoyalarScreen
              progress={studentProgress}
              onUpdateProgress={handleUpdateStudentProgress}
              onRecordActivity={handleRecordStudentActivity}
            />
          );
        case 'chat':
          return (
            <ChatScreen
              user={user}
              onUnreadChange={setUnreadChatCount}
            />
          );
        case 'natijalar':
          return (
            <NatijalarScreen
              progress={studentProgress}
              loading={studentLoading}
              refreshing={studentRefreshing}
              onRefresh={() => loadStudentBackendData(user, true)}
            />
          );
        case 'diagnostika':
          return (
            <DiagnostikaScreen
              progress={studentProgress}
              onUpdateProgress={handleUpdateStudentProgress}
              onRecordActivity={handleRecordStudentActivity}
              onGoResults={() => setActiveTab('natijalar')}
            />
          );
        case 'exercises_hub':
        case 'tovush':
        case 'rasm':
        case 'soz':
        case 'gap':
        case 'hikoya':
          return (
            <SpeechGamesScreen
              mode={activeTab}
              onNavigate={setActiveTab}
              onRecordActivity={handleRecordStudentActivity}
            />
          );
        case 'artikulyatsiya':
        case 'tez_aytish':
        case 'kutubxona':
          return (
            <InteractiveLabsScreen
              mode={activeTab}
              onNavigate={setActiveTab}
              onRecordActivity={handleRecordStudentActivity}
            />
          );
        case 'reja':
          return (
            <PersonalPlanScreen
              progress={studentProgress}
              onUpdateProgress={handleUpdateStudentProgress}
              onNavigate={setActiveTab}
            />
          );
        case 'dost':
          return (
            <VirtualCompanionScreen
              progress={studentProgress}
              onUpdateProgress={handleUpdateStudentProgress}
              onNavigate={setActiveTab}
            />
          );
        case 'ai_helper':
          return <AiHelperScreen onNavigate={setActiveTab} />;
        case 'home':
        default:
          return (
            <HomeScreen
              progress={studentProgress}
              assignments={studentAssignments}
              isGuest={false}
              loading={studentLoading}
              refreshing={studentRefreshing}
              onRefresh={() => loadStudentBackendData(user, true)}
              onNavigate={setActiveTab}
              onRequireAuth={() => {}}
              onToggleAssignment={handleToggleStudentAssignment}
            />
          );
      }
    }

    if (user.role === 'parent') {
      switch (activeTab) {
        case 'parent_chat':
          return <ChatScreen user={user} onUnreadChange={setUnreadChatCount} />;
        case 'parent_homework':
          return (
            <ParentScreen
              currentUser={user}
              section="homework"
              selectedChildId={parentSelectedChildId}
              onSelectChildId={setParentSelectedChildId}
              onSelectedChildChange={handleParentSelectedChildChange}
              onNotify={showToast}
            />
          );
        case 'parent_live':
          return (
            <ParentScreen
              currentUser={user}
              section="live"
              selectedChildId={parentSelectedChildId}
              onSelectChildId={setParentSelectedChildId}
              onSelectedChildChange={handleParentSelectedChildChange}
              onNotify={showToast}
            />
          );
        case 'parent_analytics':
          return (
            <ParentScreen
              currentUser={user}
              section="analytics"
              selectedChildId={parentSelectedChildId}
              onSelectChildId={setParentSelectedChildId}
              onSelectedChildChange={handleParentSelectedChildChange}
              onNotify={showToast}
            />
          );
        case 'parent_overview':
        default:
          return (
            <ParentScreen
              currentUser={user}
              section="overview"
              selectedChildId={parentSelectedChildId}
              onSelectChildId={setParentSelectedChildId}
              onSelectedChildChange={handleParentSelectedChildChange}
              onNotify={showToast}
            />
          );
      }
    }

    if (user.role === 'teacher') {
      switch (activeTab) {
        case 'teacher_chat':
          return <ChatScreen user={user} onUnreadChange={setUnreadChatCount} />;
        case 'teacher_parents':
          return (
            <LogopedScreen
              currentUser={user}
              section="parents"
              selectedStudentId={teacherSelectedStudentId}
              onSelectStudentId={setTeacherSelectedStudentId}
              onNotify={showToast}
            />
          );
        case 'teacher_analytics':
          return (
            <LogopedScreen
              currentUser={user}
              section="analytics"
              selectedStudentId={teacherSelectedStudentId}
              onSelectStudentId={setTeacherSelectedStudentId}
              onNotify={showToast}
            />
          );
        case 'teacher_tasks':
          return (
            <LogopedScreen
              currentUser={user}
              section="tasks"
              selectedStudentId={teacherSelectedStudentId}
              onSelectStudentId={setTeacherSelectedStudentId}
              onNotify={showToast}
            />
          );
        case 'teacher_students':
        default:
          return (
            <LogopedScreen
              currentUser={user}
              section="students"
              selectedStudentId={teacherSelectedStudentId}
              onSelectStudentId={setTeacherSelectedStudentId}
              onNotify={showToast}
            />
          );
      }
    }

    // SuperAdmin
    switch (activeTab) {
      case 'admin_chat':
        return <ChatScreen user={user} onUnreadChange={setUnreadChatCount} />;
      case 'admin_linking':
        return (
          <SuperAdminScreen currentUser={user} mode="linking" onNotify={showToast} />
        );
      case 'admin_stats':
        return (
          <SuperAdminScreen currentUser={user} mode="stats" onNotify={showToast} />
        );
      case 'admin_users':
      default:
        return (
          <SuperAdminScreen currentUser={user} mode="users" onNotify={showToast} />
        );
    }
  };

  return (
    <View style={{ backgroundColor: '#FFFDF7' }} className="flex-1">
      <StatusBar style="dark" />
      <AppTopBar
        user={user}
        stars={user.role === 'student' ? studentProgress.stars : undefined}
        streakDays={user.role === 'student' ? studentProgress.streakDays : undefined}
        todayExercisesDone={
          user.role === 'student' ? studentProgress.todayExercisesDone : undefined
        }
        dailyGoal={user.role === 'student' ? studentProgress.dailyGoal : undefined}
        realtimeState={realtimeState}
        onOpenResults={
          user.role === 'student' ? () => setActiveTab('natijalar') : undefined
        }
        onOpenProfile={() => setProfileModalOpen(true)}
        onLogout={handleLogout}
      />
      <TopTransitionBar triggerKey={activeTab} />

      <View className="flex-1">{renderRoleContent()}</View>

      <ConfettiBlastOverlay blastId={confettiBlastId} />

      {toast && (
        <View className="absolute bottom-20 left-4 right-4 items-center pointer-events-none">
          <View className="bg-slate-900/95 px-4 py-2.5 rounded-2xl max-w-md shadow-md">
            <Text numberOfLines={2} className="text-white text-xs font-bold text-center">
              {toast}
            </Text>
          </View>
        </View>
      )}

      <RoleBottomNav
        role={user.role}
        activeTab={activeTab}
        unreadChatCount={unreadChatCount}
        onChangeTab={setActiveTab}
      />

      <UserProfileModal
        visible={profileModalOpen}
        user={user}
        onClose={() => setProfileModalOpen(false)}
        onProfileUpdated={handleProfileUpdated}
        onAccountDeleted={handleAccountDeleted}
      />
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileLanguageProvider>
        <MobileAppShell />
      </MobileLanguageProvider>
    </SafeAreaProvider>
  );
}
