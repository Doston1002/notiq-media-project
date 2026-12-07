'use client';

import React, { useState, useEffect } from 'react';
import { DeviceViewMode, ViewType, User } from '../types';
import { 
  Smartphone, 
  Monitor, 
  Wifi, 
  Battery, 
  Signal, 
  Sparkles, 
  ArrowLeft,
  X,
  RotateCw
} from 'lucide-react';
import { MobileBottomNav, ParentMobileSection, TeacherMobileSection } from './MobileBottomNav';

export type DevicePreset = 'iphone' | 'galaxy' | 'compact';

interface MobileDeviceSimulatorProps {
  children: React.ReactNode;
  viewMode: DeviceViewMode;
  onChangeViewMode: (mode: DeviceViewMode) => void;
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  currentUser?: User;
  parentMobileSection?: ParentMobileSection;
  onSelectParentMobileSection?: (section: ParentMobileSection) => void;
  teacherMobileSection?: TeacherMobileSection;
  onSelectTeacherMobileSection?: (section: TeacherMobileSection) => void;
  unreadChatCount?: number;
}

export const MobileDeviceSimulator: React.FC<MobileDeviceSimulatorProps> = ({
  children,
  viewMode,
  onChangeViewMode,
  currentView,
  onNavigate,
  currentUser,
  parentMobileSection,
  onSelectParentMobileSection,
  teacherMobileSection,
  onSelectTeacherMobileSection,
  unreadChatCount = 0,
}) => {
  const [devicePreset, setDevicePreset] = useState<DevicePreset>('iphone');
  const [withBezel, setWithBezel] = useState(true);
  const [currentTime, setCurrentTime] = useState('09:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // If desktop mode, render children normally
  if (viewMode === 'desktop') {
    return <>{children}</>;
  }

  // Device width settings based on preset
  const getDeviceWidth = () => {
    switch (devicePreset) {
      case 'iphone':
        return 'max-w-[400px] w-full';
      case 'galaxy':
        return 'max-w-[425px] w-full';
      case 'compact':
        return 'max-w-[360px] w-full';
      default:
        return 'max-w-[400px] w-full';
    }
  };

  return (
    <div className="min-h-screen bg-slate-900/95 py-4 px-2 sm:px-4 flex flex-col items-center justify-start text-slate-800">
      
      {/* Top Simulator Control Bar */}
      <div className="w-full max-w-4xl mb-4 bg-slate-800/90 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-slate-700 shadow-xl flex flex-wrap items-center justify-between gap-3 text-white">
        
        {/* Left: Indicator */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shadow-sm">
            <Smartphone className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xs sm:text-sm text-white">
                Mobil telefon ko‘rinishi (Simulyator)
              </span>
              <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                Mobil
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Ilova smartfon ekranlarida qanday ko‘rinishini sinab ko‘ring
            </p>
          </div>
        </div>

        {/* Center: Device model & Frame controls */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          
          {/* Preset buttons */}
          <div className="bg-slate-900/80 p-0.5 rounded-xl border border-slate-700 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setDevicePreset('iphone')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                devicePreset === 'iphone'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              iPhone (390px)
            </button>
            <button
              type="button"
              onClick={() => setDevicePreset('galaxy')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                devicePreset === 'galaxy'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Galaxy (412px)
            </button>
            <button
              type="button"
              onClick={() => setDevicePreset('compact')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                devicePreset === 'compact'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Kompakt (360px)
            </button>
          </div>

          {/* Toggle Bezel / Full width frame */}
          <button
            type="button"
            onClick={() => setWithBezel(!withBezel)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              withBezel 
                ? 'bg-slate-700/80 text-white border-slate-600' 
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <span>{withBezel ? '📱 Ramka bilan' : '📐 Ramkasiz'}</span>
          </button>
        </div>

        {/* Right: Switch back to Desktop */}
        <button
          id="btn-exit-mobile-view"
          type="button"
          onClick={() => onChangeViewMode('desktop')}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black px-3.5 py-1.5 rounded-xl text-xs transition-all shadow-md cursor-pointer group"
        >
          <Monitor className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Kompyuter versiyasi</span>
          <X className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
        </button>

      </div>

      {/* The Smartphone Mockup Container */}
      <div className={`transition-all duration-300 ${getDeviceWidth()} relative`}>
        
        {withBezel ? (
          // Realistic Smartphone Bezel chassis
          <div className="relative rounded-[48px] bg-slate-950 p-3 shadow-2xl border-4 border-slate-800 ring-1 ring-slate-700/50">
            
            {/* Outer Chassis Details */}
            <div className="relative rounded-[38px] bg-slate-900 overflow-hidden border border-slate-800 shadow-inner flex flex-col h-[780px] sm:h-[840px]">
              
              {/* Phone Top Status Bar */}
              <div className="bg-slate-900 text-white px-6 pt-2 pb-1 flex items-center justify-between text-[11px] font-semibold select-none shrink-0 z-30">
                <span>{currentTime}</span>
                
                {/* Dynamic Island / Camera Notch */}
                <div className="flex items-center gap-2 bg-black px-3 py-1 rounded-full shadow-inner border border-slate-800/80">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center">
                    <div className="w-1 h-1 rounded-full bg-blue-500/70" />
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                </div>

                {/* Right Indicators: Signal, Wifi, Battery */}
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Signal className="w-3 h-3" />
                  <Wifi className="w-3 h-3" />
                  <div className="flex items-center gap-0.5">
                    <span className="text-[10px]">98%</span>
                    <Battery className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                </div>
              </div>

              {/* Scrollable Screen Content */}
              <div 
                id="mobile-viewport-scroll" 
                className="mobile-sim-viewport flex-1 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#FFFDF7] text-slate-900 relative flex flex-col no-scrollbar"
              >
                {children}
              </div>

              {/* Mobile Bottom Navigation Inside Phone */}
              <div className="shrink-0 bg-white">
                <MobileBottomNav 
                  currentView={currentView}
                  onNavigate={onNavigate}
                  currentUser={currentUser}
                  parentMobileSection={parentMobileSection}
                  onSelectParentMobileSection={onSelectParentMobileSection}
                  teacherMobileSection={teacherMobileSection}
                  onSelectTeacherMobileSection={onSelectTeacherMobileSection}
                  unreadChatCount={unreadChatCount}
                />
                
                {/* iPhone Home Indicator Bar */}
                <div className="bg-white py-1 flex justify-center">
                  <div className="w-28 h-1 bg-slate-400 rounded-full" />
                </div>
              </div>

            </div>

            {/* Hardware buttons visual markers */}
            <div className="absolute -left-4 top-24 w-1 h-10 bg-slate-700 rounded-l-md" title="Ovoz balandligi (+)" />
            <div className="absolute -left-4 top-36 w-1 h-10 bg-slate-700 rounded-l-md" title="Ovoz balandligi (-)" />
            <div className="absolute -right-4 top-28 w-1 h-12 bg-slate-700 rounded-r-md" title="Power tugmasi" />
          </div>
        ) : (
          // Fluid / Borderless Clean Mobile View
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col h-[780px] sm:h-[840px]">
            
            {/* Compact Top Bar */}
            <div className="bg-slate-900 text-white px-4 py-1.5 flex items-center justify-between text-xs font-semibold shrink-0">
              <span className="text-amber-400 font-bold">Notiq-Kids Mobil</span>
              <span>{currentTime}</span>
            </div>

            {/* Scrollable Content */}
            <div
              id="mobile-viewport-scroll"
              className="mobile-sim-viewport flex-1 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#FFFDF7] text-slate-900 relative flex flex-col no-scrollbar"
            >
              {children}
            </div>

            {/* Mobile Bottom Nav */}
            <div className="shrink-0 bg-white">
              <MobileBottomNav 
                currentView={currentView}
                onNavigate={onNavigate}
                currentUser={currentUser}
                parentMobileSection={parentMobileSection}
                onSelectParentMobileSection={onSelectParentMobileSection}
                teacherMobileSection={teacherMobileSection}
                onSelectTeacherMobileSection={onSelectTeacherMobileSection}
                unreadChatCount={unreadChatCount}
              />
            </div>
          </div>
        )}

      </div>

      {/* Quick notice under phone */}
      <p className="text-slate-400 text-xs mt-3 text-center">
        💡 Telefon ekranidagi sensor teginishlar, menyular va 2 bosqichli mashqlar to‘liq ishlaydi.
      </p>

    </div>
  );
};
