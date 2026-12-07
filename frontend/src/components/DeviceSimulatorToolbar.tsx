'use client';

import React from 'react';
import { Smartphone, Monitor, RotateCcw, Sparkles, X } from 'lucide-react';

export type DeviceModel = 'iphone' | 'galaxy' | 'compact';

interface DeviceSimulatorToolbarProps {
  viewMode: 'desktop' | 'mobile';
  onChangeViewMode: (mode: 'desktop' | 'mobile') => void;
  deviceModel: DeviceModel;
  onChangeDeviceModel: (model: DeviceModel) => void;
  withFrame: boolean;
  onToggleFrame: () => void;
}

export const DeviceSimulatorToolbar: React.FC<DeviceSimulatorToolbarProps> = ({
  viewMode,
  onChangeViewMode,
  deviceModel,
  onChangeDeviceModel,
  withFrame,
  onToggleFrame,
}) => {
  if (viewMode === 'desktop') return null;

  return (
    <aside 
      aria-label="Mobil simulyator paneli"
      className="bg-slate-950 text-white border-b border-slate-800 px-3 sm:px-6 py-2 sticky top-0 z-50 shadow-md animate-fade-in"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        
        {/* Left: Indicator */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Smartphone className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-xs text-amber-400">Mobil versiya rejimi</span>
            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700">
              {deviceModel === 'iphone' ? 'iPhone (390px)' : deviceModel === 'galaxy' ? 'Galaxy (412px)' : 'Kompakt (360px)'}
            </span>
          </div>
        </div>

        {/* Center: Device Presets & Frame toggle */}
        <div className="flex items-center flex-wrap gap-1.5 text-xs">
          
          {/* Model presets */}
          <div className="bg-slate-900 p-0.5 rounded-lg border border-slate-800 flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeDeviceModel('iphone')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                deviceModel === 'iphone' ? 'bg-slate-700 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              iPhone
            </button>
            <button
              type="button"
              onClick={() => onChangeDeviceModel('galaxy')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                deviceModel === 'galaxy' ? 'bg-slate-700 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Galaxy
            </button>
            <button
              type="button"
              onClick={() => onChangeDeviceModel('compact')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                deviceModel === 'compact' ? 'bg-slate-700 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              360px
            </button>
          </div>

          {/* Frame Toggle */}
          <button
            type="button"
            onClick={onToggleFrame}
            title={withFrame ? "Ramkasiz ko‘rish" : "Telefon ramkasi bilan ko‘rish"}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 font-medium text-[11px] cursor-pointer"
          >
            <span>{withFrame ? '📱 Ramkali' : '📐 Ramkasiz'}</span>
          </button>
        </div>

        {/* Right: Exit Mobile Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeViewMode('desktop')}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer shadow-sm"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Kompyuter versiyasi</span>
            <X className="w-3 h-3 ml-0.5 opacity-60" />
          </button>
        </div>

      </div>
    </aside>
  );
};
