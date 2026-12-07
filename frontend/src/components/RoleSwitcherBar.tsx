'use client';

import React from 'react';
import { User, UserRole, ViewMode, DeviceViewMode } from '../types';
import { useAppLanguage } from '../i18n';
import {
  ShieldCheck,
  UserCheck,
  GraduationCap,
  Users,
  Bell,
  Smartphone,
  Monitor,
  LogOut,
  LogIn,
  UserPlus,
} from 'lucide-react';

interface RoleSwitcherBarProps {
  currentUser: User;
  isGuest?: boolean;
  onOpenLogin?: () => void;
  onOpenRegister?: () => void;
  onOpenNotifications: () => void;
  unreadNotificationsCount?: number;
  unreadNotificationCount?: number;
  onNavigate: (view: ViewMode) => void;
  currentView?: ViewMode;
  viewMode?: DeviceViewMode;
  onToggleViewMode?: (mode: DeviceViewMode) => void;
  onOpenProfile?: () => void;
  onLogout: () => void;
}

export const RoleSwitcherBar: React.FC<RoleSwitcherBarProps> = ({
  currentUser,
  isGuest = false,
  onOpenLogin,
  onOpenRegister,
  onOpenNotifications,
  unreadNotificationsCount,
  unreadNotificationCount,
  onNavigate,
  viewMode = 'desktop',
  onToggleViewMode,
  onOpenProfile,
  onLogout,
}) => {
  const { t } = useAppLanguage();
  const unreadCount = unreadNotificationCount ?? unreadNotificationsCount ?? 0;

  const getRoleMeta = (role: UserRole) => {
    switch (role) {
      case 'superadmin':
        return {
          label: t('roles.superadmin'),
          cabinetLabel: t('nav.superadmin'),
          homeView: 'superadmin_dashboard' as ViewMode,
          badgeClass: 'bg-rose-600 text-white ring-1 ring-rose-400/50',
          icon: ShieldCheck,
        };
      case 'teacher':
        return {
          label: t('roles.teacher'),
          cabinetLabel: t('nav.logoped'),
          homeView: 'logoped' as ViewMode,
          badgeClass: 'bg-emerald-600 text-white ring-1 ring-emerald-400/50',
          icon: UserCheck,
        };
      case 'parent':
        return {
          label: t('roles.parent'),
          cabinetLabel: t('nav.parent'),
          homeView: 'parent_dashboard' as ViewMode,
          badgeClass: 'bg-indigo-600 text-white ring-1 ring-indigo-400/50',
          icon: Users,
        };
      case 'student':
      default:
        return {
          label: t('roles.student'),
          cabinetLabel: t('roles.student'),
          homeView: 'home' as ViewMode,
          badgeClass: 'bg-amber-500 text-slate-950 ring-1 ring-amber-300/60',
          icon: GraduationCap,
        };
    }
  };

  const roleMeta = getRoleMeta(currentUser.role);
  const RoleIcon = roleMeta.icon;

  return (
    <div className="w-full bg-slate-900 text-white text-xs border-b border-slate-800 relative z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-8 py-1.5 flex items-center justify-between gap-2">
        {/* Left: Guest label or Authenticated User Identity */}
        {isGuest ? (
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 text-slate-300">
            <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-bold text-white text-[11px] sm:text-xs truncate">
              {t('app.guestStudent')}
            </span>
            <span className="hidden lg:inline text-slate-500">·</span>
            <span className="hidden lg:inline text-slate-400 truncate">
              {t('app.tagline')}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              id="active-role-cabinet-btn"
              onClick={() => onNavigate(roleMeta.homeView)}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg font-bold text-[11px] sm:text-xs transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0 ${roleMeta.badgeClass}`}
            >
              <RoleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{roleMeta.label}</span>
            </button>

            <button
              type="button"
              id="role-bar-profile-btn"
              onClick={onOpenProfile}
              title={`${currentUser.name} — ${roleMeta.label}`}
              className="flex items-center gap-1.5 sm:gap-2 min-w-0 text-left rounded-lg px-1.5 py-0.5 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span className="text-sm leading-none shrink-0 hidden sm:inline" aria-hidden="true">
                {currentUser.avatar}
              </span>
              <div className="min-w-0">
                <span className="font-bold text-slate-100 text-[11px] sm:text-xs block leading-tight truncate">
                  {currentUser.name}
                </span>
                <span className="hidden md:block text-[10px] text-slate-400 truncate">
                  {currentUser.email}
                </span>
              </div>
            </button>
          </div>
        )}

        {/* Right: ViewMode toggle (md+), Guest Auth Buttons OR Notifications & Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onToggleViewMode && (
            <div className="hidden md:flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700 shrink-0">
              <button
                id="btn-switch-desktop-mode"
                type="button"
                onClick={() => onToggleViewMode('desktop')}
                title={t('nav.desktopView')}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'desktop'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">{t('nav.desktopView')}</span>
              </button>
              <button
                id="btn-switch-mobile-mode"
                type="button"
                onClick={() => onToggleViewMode('mobile')}
                title={t('nav.mobileView')}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'mobile'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">{t('nav.mobileView')}</span>
              </button>
            </div>
          )}

          {isGuest ? (
            <>
              <button
                id="btn-guest-open-login"
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-bold text-[11px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{t('nav.login')}</span>
              </button>
              <button
                id="btn-guest-open-register"
                type="button"
                onClick={onOpenRegister}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 min-h-[34px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>{t('nav.register')}</span>
              </button>
            </>
          ) : (
            <>
              {/* Notification Bell */}
              <button
                id="btn-header-notifications"
                type="button"
                onClick={onOpenNotifications}
                title="Notifications"
                aria-label="Notifications"
                className="relative p-1.5 min-w-[34px] min-h-[34px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer border border-slate-700 flex items-center justify-center shrink-0"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Logout Button */}
              <button
                id="btn-auth-logout"
                type="button"
                onClick={onLogout}
                title={t('nav.logout')}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white border border-slate-700 hover:border-rose-500 font-bold text-[11px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('nav.logout')}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
