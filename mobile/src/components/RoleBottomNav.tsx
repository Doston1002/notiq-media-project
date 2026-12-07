import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Home,
  Link2,
  MessageSquare,
  Mic,
  Radio,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { MobileTabKey, UserRole } from '../types';
import { useMobileLang } from '../i18n';

interface RoleBottomNavProps {
  role: UserRole;
  activeTab: MobileTabKey;
  unreadChatCount?: number;
  onChangeTab: (tab: MobileTabKey) => void;
}

export function getDefaultTabForRole(role: UserRole): MobileTabKey {
  switch (role) {
    case 'superadmin':
      return 'admin_users';
    case 'teacher':
      return 'teacher_students';
    case 'parent':
      return 'parent_overview';
    case 'student':
    default:
      return 'home';
  }
}

export const RoleBottomNav: React.FC<RoleBottomNavProps> = ({
  role,
  activeTab,
  unreadChatCount = 0,
  onChangeTab,
}) => {
  const insets = useSafeAreaInsets();
  const { dict } = useMobileLang();

  const items: {
    key: MobileTabKey;
    label: string;
    icon: LucideIcon;
    activeColor: string;
    badge?: number;
  }[] = (() => {
    if (role === 'superadmin') {
      return [
        { key: 'admin_users', label: dict.tabs.users, icon: ShieldCheck, activeColor: '#e11d48' },
        { key: 'admin_linking', label: dict.tabs.linking, icon: Link2, activeColor: '#4f46e5' },
        { key: 'admin_stats', label: dict.tabs.stats, icon: BarChart3, activeColor: '#d97706' },
        {
          key: 'admin_chat',
          label: dict.tabs.chat,
          icon: MessageSquare,
          activeColor: '#059669',
          badge: unreadChatCount,
        },
      ];
    }

    if (role === 'teacher') {
      return [
        { key: 'teacher_students', label: dict.tabs.students, icon: UserCheck, activeColor: '#059669' },
        { key: 'teacher_tasks', label: dict.tabs.tasks, icon: ClipboardCheck, activeColor: '#d97706' },
        { key: 'teacher_analytics', label: dict.tabs.analytics, icon: BarChart3, activeColor: '#0284c7' },
        { key: 'teacher_parents', label: dict.tabs.parents, icon: Users, activeColor: '#4f46e5' },
        {
          key: 'teacher_chat',
          label: dict.tabs.chat,
          icon: MessageSquare,
          activeColor: '#059669',
          badge: unreadChatCount,
        },
      ];
    }

    if (role === 'parent') {
      return [
        { key: 'parent_overview', label: dict.tabs.overview, icon: Users, activeColor: '#4f46e5' },
        { key: 'parent_live', label: dict.tabs.live, icon: Radio, activeColor: '#059669' },
        { key: 'parent_homework', label: dict.tabs.homework, icon: ClipboardCheck, activeColor: '#d97706' },
        { key: 'parent_analytics', label: dict.tabs.analytics, icon: BarChart3, activeColor: '#9333ea' },
        {
          key: 'parent_chat',
          label: dict.tabs.chat,
          icon: MessageSquare,
          activeColor: '#059669',
          badge: unreadChatCount,
        },
      ];
    }

    return [
      { key: 'home', label: dict.tabs.home, icon: Home, activeColor: '#d97706' },
      { key: 'talaffuz', label: dict.tabs.talaffuz, icon: Mic, activeColor: '#e11d48' },
      { key: 'hikoyalar', label: dict.tabs.hikoyalar, icon: BookOpen, activeColor: '#4f46e5' },
      {
        key: 'chat',
        label: dict.tabs.chat,
        icon: MessageSquare,
        activeColor: '#059669',
        badge: unreadChatCount,
      },
      { key: 'natijalar', label: dict.tabs.natijalar, icon: Trophy, activeColor: '#9333ea' },
    ];
  })();

  const isStudentSubScreen =
    role === 'student' && !['home', 'talaffuz', 'hikoyalar', 'chat', 'natijalar'].includes(activeTab);

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 6) }}
      className="bg-white border-t border-amber-200/80 px-1 pt-1.5"
    >
      <View className="flex-row items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key || (item.key === 'home' && isStudentSubScreen);
          return (
            <Pressable
              key={item.key}
              onPress={() => onChangeTab(item.key)}
              className="flex-1 items-center justify-center min-h-[50px] py-1"
            >
              <View className="relative">
                <Icon
                  size={20}
                  color={isActive ? item.activeColor : '#64748b'}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                {item.badge && item.badge > 0 ? (
                  <View className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 items-center justify-center">
                    <Text
                      style={{ fontVariant: ['tabular-nums'] }}
                      className="text-[9px] font-extrabold text-white"
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                style={{ color: isActive ? item.activeColor : '#64748b' }}
                className={`text-[10px] mt-1 ${isActive ? 'font-extrabold' : 'font-semibold'}`}
              >
                {item.label}
              </Text>
              {isActive && (
                <View
                  style={{ backgroundColor: item.activeColor }}
                  className="w-4 h-0.5 rounded-full mt-1"
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};
