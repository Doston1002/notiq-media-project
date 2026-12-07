'use client';

import React from 'react';
import { DeviceViewMode } from '../types';
import { Smartphone, Monitor } from 'lucide-react';

interface DeviceModeFloatingButtonProps {
  viewMode: DeviceViewMode;
  onToggleViewMode: (mode: DeviceViewMode) => void;
}

export const DeviceModeFloatingButton: React.FC<DeviceModeFloatingButtonProps> = ({
  viewMode,
  onToggleViewMode,
}) => {
  return (
    <div className="hidden md:block fixed bottom-4 right-4 z-40 animate-fade-in pointer-events-auto">
      <button
        id="btn-floating-viewmode-toggle"
        type="button"
        onClick={() => onToggleViewMode(viewMode === 'desktop' ? 'mobile' : 'desktop')}
        title={viewMode === 'desktop' ? "Mobil telefon ko‘rinishini ochish" : "Kompyuter (Katta ekran) ko‘rinishiga qaytish"}
        className={`flex items-center gap-2 px-3.5 py-2.5 rounded-full shadow-2xl transition-all duration-200 cursor-pointer font-extrabold text-xs border ${
          viewMode === 'desktop'
            ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 border-amber-300/80 hover:scale-105 hover:shadow-orange-400/40'
            : 'bg-gradient-to-r from-slate-900 to-slate-800 text-white border-slate-700 hover:scale-105 hover:bg-slate-700'
        }`}
      >
        {viewMode === 'desktop' ? (
          <>
            <div className="w-6 h-6 rounded-full bg-slate-950/20 flex items-center justify-center">
              <Smartphone className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
            </div>
            <span className="font-display tracking-tight">Mobil versiya</span>
          </>
        ) : (
          <>
            <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
              <Monitor className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span className="font-display tracking-tight">Desktop versiya</span>
          </>
        )}
      </button>
    </div>
  );
};
