import React, { useState, useEffect } from 'react';
import { Bell, User, Building2, Clock } from 'lucide-react';

export const TopBar = ({ activeAlertCount = 0, onOpenAlert }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 bg-slate-900/90 border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur">
      {/* Left: Hospital Wing info */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
          <Building2 className="w-4 h-4 text-cyan-400" />
          <span>St. Jude Medical Center — General & HDU Wing</span>
        </div>

        {/* Live Clock */}
        <div className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 font-mono-code">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>{currentTime.toLocaleDateString()} {currentTime.toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Right: Notifications & Nurse Profile */}
      <div className="flex items-center space-x-4">
        {/* Notification Alert Bell */}
        <button
          onClick={onOpenAlert}
          className={`relative p-2.5 rounded-xl border transition-all ${
            activeAlertCount > 0
              ? 'bg-red-500/20 text-red-400 border-red-500/50 critical-flash'
              : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
          }`}
          title="Active Alerts"
        >
          <Bell className="w-5 h-5" />
          {activeAlertCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 animate-pulse">
              {activeAlertCount}
            </span>
          )}
        </button>

        {/* Nurse Profile Badge */}
        <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
            <User className="w-5 h-5" />
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-bold text-slate-200">Nurse Sarah Jenkins, RN</div>
            <div className="text-[10px] text-slate-400">On Duty • Station 4B</div>
          </div>
        </div>
      </div>
    </header>
  );
};
