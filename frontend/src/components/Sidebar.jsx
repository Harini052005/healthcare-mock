import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Video, ShieldAlert, BarChart3, HeartPulse, Activity } from 'lucide-react';

export const Sidebar = () => {
  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Live Monitoring', path: '/#monitoring', icon: Video },
    { label: 'Incident History', path: '/incidents', icon: ShieldAlert },
    { label: 'Safety Analytics', path: '/analytics', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 hidden md:flex min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-950/50">
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-black text-lg text-white tracking-tight leading-none flex items-center gap-1">
              <span>SafeWatch</span>
              <span className="text-cyan-400">AI</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium mt-1">Patient Safety Monitoring</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-3 rounded-xl font-semibold text-sm transition-all ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* System Status Footer */}
      <div className="p-4 m-3 bg-slate-950/60 border border-slate-800 rounded-xl">
        <div className="flex items-center space-x-2 text-xs text-slate-300 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>AI Vision Engine Active</span>
        </div>
        <p className="text-[10px] text-slate-500 mt-1">
          8 CCTV Room Streams Monitored
        </p>
      </div>
    </aside>
  );
};
