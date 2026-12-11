'use client';

import React from 'react';
import { ViewType, User } from '../types';
import { useAppLanguage } from '../i18n';
import {
  Home,
  Mic,
  BookOpen,
  UserCheck,
  Users,
  ShieldCheck,
  Trophy,
  FolderOpen,
  BarChart3,
  Calendar,
  ClipboardList,
  Radio,
  MessageSquare,
} from 'lucide-react';

export type ParentMobileSection = 'overview' | 'live' | 'analytics' | 'schedule';
export type TeacherMobileSection = 'courses' | 'students' | 'inbox' | 'analytics' | 'assignments' | 'parents';

interface MobileBottomNavProps {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  currentUser?: User;
  parentMobileSection?: ParentMobileSection;
  onSelectParentMobileSection?: (section: ParentMobileSection) => void;
  teacherMobileSection?: TeacherMobileSection;
  onSelectTeacherMobileSection?: (section: TeacherMobileSection) => void;
  unreadChatCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigate,
  currentUser,
  parentMobileSection = 'overview',
  onSelectParentMobileSection,
  teacherMobileSection = 'courses',
  onSelectTeacherMobileSection,
  unreadChatCount = 0,
}) => {
  const { lang, t } = useAppLanguage();
  const role = currentUser?.role || 'student';
  const coursesLabel =
    lang === 'ru' ? 'Курсы' : lang === 'en' ? 'Courses' : lang === 'kaa' ? 'Курслар' : 'Kurslar';

  const navItems: {
    key: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    isActive: boolean;
    activeColor: string;
    badgeCount?: number;
    onPress: () => void;
  }[] = (() => {
    if (role === 'superadmin') {
      return [
        {
          key: 'superadmin_dashboard',
          label: t('roles.superadmin'),
          icon: ShieldCheck,
          isActive: currentView === 'superadmin_dashboard',
          activeColor: 'text-rose-600',
          onPress: () => onNavigate('superadmin_dashboard'),
        },
        {
          key: 'kutubxona',
          label: t('nav.kutubxona'),
          icon: FolderOpen,
          isActive: currentView === 'kutubxona',
          activeColor: 'text-amber-700',
          onPress: () => onNavigate('kutubxona'),
        },
        {
          key: 'chat',
          label: t('nav.chat'),
          icon: MessageSquare,
          isActive: currentView === 'chat',
          activeColor: 'text-emerald-600',
          badgeCount: unreadChatCount,
          onPress: () => onNavigate('chat'),
        },
      ];
    }

    if (role === 'teacher') {
      return [
        {
          key: 'teacher_courses',
          label: coursesLabel,
          icon: BookOpen,
          isActive: currentView === 'logoped' && teacherMobileSection === 'courses',
          activeColor: 'text-emerald-600',
          onPress: () => {
            onSelectTeacherMobileSection?.('courses');
            if (currentView !== 'logoped') onNavigate('logoped');
          },
        },
        {
          key: 'teacher_students',
          label: t('dashboards.studentsList'),
          icon: UserCheck,
          isActive: currentView === 'logoped' && teacherMobileSection === 'students',
          activeColor: 'text-sky-600',
          onPress: () => {
            onSelectTeacherMobileSection?.('students');
            if (currentView !== 'logoped') onNavigate('logoped');
          },
        },
        {
          key: 'teacher_inbox',
          label: t('dashboards.assignments'),
          icon: ClipboardList,
          isActive: currentView === 'logoped' && (teacherMobileSection === 'inbox' || teacherMobileSection === 'assignments'),
          activeColor: 'text-amber-600',
          onPress: () => {
            onSelectTeacherMobileSection?.('inbox');
            if (currentView !== 'logoped') onNavigate('logoped');
          },
        },
        {
          key: 'teacher_parents',
          label: t('roles.parent'),
          icon: Users,
          isActive: currentView === 'logoped' && teacherMobileSection === 'parents',
          activeColor: 'text-indigo-600',
          onPress: () => {
            onSelectTeacherMobileSection?.('parents');
            if (currentView !== 'logoped') onNavigate('logoped');
          },
        },
        {
          key: 'chat',
          label: t('nav.chat'),
          icon: MessageSquare,
          isActive: currentView === 'chat',
          activeColor: 'text-emerald-600',
          badgeCount: unreadChatCount,
          onPress: () => onNavigate('chat'),
        },
      ];
    }

    if (role === 'parent') {
      return [
        {
          key: 'parent_overview',
          label: t('results.overviewTab'),
          icon: Users,
          isActive: currentView === 'parent_dashboard' && parentMobileSection === 'overview',
          activeColor: 'text-indigo-600',
          onPress: () => {
            onSelectParentMobileSection?.('overview');
            if (currentView !== 'parent_dashboard') onNavigate('parent_dashboard');
          },
        },
        {
          key: 'parent_live',
          label: t('dashboards.liveActivity'),
          icon: Radio,
          isActive: currentView === 'parent_dashboard' && parentMobileSection === 'live',
          activeColor: 'text-emerald-600',
          onPress: () => {
            onSelectParentMobileSection?.('live');
            if (currentView !== 'parent_dashboard') onNavigate('parent_dashboard');
          },
        },
        {
          key: 'parent_analytics',
          label: t('nav.natijalar'),
          icon: BarChart3,
          isActive:
            (currentView === 'parent_dashboard' && parentMobileSection === 'analytics') ||
            currentView === 'natijalar',
          activeColor: 'text-purple-600',
          onPress: () => {
            onSelectParentMobileSection?.('analytics');
            if (currentView !== 'parent_dashboard') onNavigate('parent_dashboard');
          },
        },
        {
          key: 'parent_schedule',
          label: t('dashboards.assignments'),
          icon: Calendar,
          isActive:
            (currentView === 'parent_dashboard' && parentMobileSection === 'schedule') ||
            currentView === 'hikoyachalar',
          activeColor: 'text-amber-600',
          onPress: () => {
            onSelectParentMobileSection?.('schedule');
            if (currentView !== 'parent_dashboard') onNavigate('parent_dashboard');
          },
        },
        {
          key: 'chat',
          label: t('nav.chat'),
          icon: MessageSquare,
          isActive: currentView === 'chat',
          activeColor: 'text-emerald-600',
          badgeCount: unreadChatCount,
          onPress: () => onNavigate('chat'),
        },
      ];
    }

    return [
      {
        key: 'home',
        label: t('nav.home'),
        icon: Home,
        isActive: currentView === 'home',
        activeColor: 'text-amber-600',
        onPress: () => onNavigate('home'),
      },
      {
        key: 'talaffuz',
        label: t('nav.talaffuz'),
        icon: Mic,
        isActive: currentView === 'talaffuz',
        activeColor: 'text-rose-600',
        onPress: () => onNavigate('talaffuz'),
      },
      {
        key: 'hikoyachalar',
        label: t('nav.hikoyachalar'),
        icon: BookOpen,
        isActive: currentView === 'hikoyachalar',
        activeColor: 'text-indigo-600',
        onPress: () => onNavigate('hikoyachalar'),
      },
      {
        key: 'chat',
        label: t('nav.chat'),
        icon: MessageSquare,
        isActive: currentView === 'chat',
        activeColor: 'text-emerald-600',
        badgeCount: unreadChatCount,
        onPress: () => onNavigate('chat'),
      },
      {
        key: 'natijalar',
        label: t('nav.natijalar'),
        icon: Trophy,
        isActive: currentView === 'natijalar',
        activeColor: 'text-purple-600',
        onPress: () => onNavigate('natijalar'),
      },
    ];
  })();

  const gridColsClass =
    navItems.length === 2
      ? 'grid-cols-2'
      : navItems.length === 3
        ? 'grid-cols-3'
        : navItems.length === 4
          ? 'grid-cols-4'
          : 'grid-cols-5';

  return (
    <nav
      id="mobile-bottom-navbar"
      aria-label="Mobil navigatsiya"
      className="w-full bg-white/95 backdrop-blur-md border-t border-amber-200/80 px-1.5 pt-1 pb-safe shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
    >
      <div className={`grid ${gridColsClass} items-center max-w-lg mx-auto`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onPress}
              aria-current={item.isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[52px] py-1.5 px-1 rounded-xl transition-colors cursor-pointer relative ${
                item.isActive
                  ? `${item.activeColor} font-bold`
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 shrink-0 ${item.isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                {item.badgeCount && item.badgeCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {item.badgeCount > 99 ? '99+' : item.badgeCount}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] mt-1 tracking-tight leading-none truncate max-w-full">
                {item.label}
              </span>
              {item.isActive && (
                <span className="w-4 h-0.5 rounded-full bg-current mt-1" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
