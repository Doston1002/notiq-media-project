'use client';

import React, { useState } from 'react';
import { NotificationItem, UserRole, ViewMode } from '../types';
import { 
  Bell, 
  X, 
  Check, 
  CheckCheck, 
  Trash2, 
  Award, 
  BookOpen, 
  AlertCircle, 
  Sparkles,
  Smartphone,
  ExternalLink
} from 'lucide-react';
import { triggerSystemNotification } from '../utils/appData';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification?: (id: string) => void;
  onClearAll?: () => void;
  onNavigate?: (view: ViewMode) => void;
  currentUserRole?: UserRole;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearAll,
  onNavigate,
  currentUserRole,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'progress' | 'assignment'>('all');
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  if (!isOpen) return null;

  const requestBrowserPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const result = await Notification.requestPermission();
        setPermissionStatus(result);
        if (result === 'granted') {
          triggerSystemNotification(
            'Notiq-Kids 🔔',
            'Bildirishnomalar muvaffaqiyatli yoqildi! Farzandingiz yutuqlaridan doimiy xabardor bo‘lasiz.'
          );
        }
      } catch (e) {
        console.error('Notification permission request error:', e);
      }
    }
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') return !item.read;
    if (filter === 'progress') return item.type === 'progress';
    if (filter === 'assignment') return item.type === 'assignment';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getTypeIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'progress':
        return <Award className="w-4 h-4 text-emerald-600" />;
      case 'assignment':
        return <BookOpen className="w-4 h-4 text-sky-600" />;
      case 'alert':
        return <AlertCircle className="w-4 h-4 text-rose-600" />;
      case 'congrats':
        return <Sparkles className="w-4 h-4 text-amber-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[90dvh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg text-slate-800 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span>Bildirishnomalar</span>
                {unreadCount > 0 && (
                  <span className="bg-rose-500 text-white text-[11px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                    {unreadCount} ta yangi
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                O‘quvchi yutuqlari, yangi topshiriqlar va tizim xabarlari
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Web Push Notification Banner if not granted */}
        {permissionStatus !== 'granted' && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-4 sm:px-5 py-3 border-b border-amber-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-2 text-xs text-amber-900 font-medium">
              <Smartphone className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Muhim xabarlarni o‘tkazib yubormaslik uchun brauzer bildirishnomasini yoqing</span>
            </div>
            <button
              type="button"
              onClick={requestBrowserPermission}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer shadow-xs self-start sm:self-auto whitespace-nowrap"
            >
              Ruxsat berish
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              Barchasi ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'unread' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              O‘qilmaganlar ({unreadCount})
            </button>
            <button
              onClick={() => setFilter('progress')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                filter === 'progress' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              Yutuqlar
            </button>
            <button
              onClick={() => setFilter('assignment')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                filter === 'assignment' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              Vazifalar
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={onMarkAllAsRead}
              className="inline-flex items-center gap-1 text-xs text-amber-700 hover:text-amber-800 font-bold transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Barchasini o‘qilgan qilish</span>
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 divide-y divide-slate-100">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Bell className="w-10 h-10 mx-auto stroke-1 mb-2 opacity-50" />
              <p className="font-semibold text-sm">Hozircha yangi bildirishnomalar mavjud emas</p>
              <p className="text-xs mt-1">Mashqlar bajarilganda yoki yangi vazifalar berilganda xabarlar shu yerda aks etadi.</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`pt-2.5 first:pt-0 p-3 rounded-2xl transition-all ${
                  notif.read ? 'bg-white' : 'bg-amber-50/60 border border-amber-200/50 shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                      {getTypeIcon(notif.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-800">{notif.title}</h4>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
                      
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                        <span>{notif.timestamp}</span>
                        {notif.studentName && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-slate-600">{notif.studentName}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    {!notif.read && (
                      <button
                        onClick={() => onMarkAsRead(notif.id)}
                        title="O‘qilgan deb belgilash"
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    {onDeleteNotification && (
                      <button
                        onClick={() => onDeleteNotification(notif.id)}
                        title="O‘chirish"
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Avtomatik yangilanuvchi xabarlar tizimi
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Yopish
          </button>
        </div>

      </div>
    </div>
  );
};
