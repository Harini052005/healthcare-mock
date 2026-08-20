import React from 'react';
import { LayoutGrid, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

export const SummaryCards = ({ rooms = [] }) => {
  const totalRooms = rooms.length || 8;
  const normalCount = rooms.filter((r) => r.status === 'NORMAL').length;
  const needsAttentionCount = rooms.filter((r) =>
    ['BED_EXIT', 'PROLONGED_INACTIVITY', 'HELP_GESTURE'].includes(r.status)
  ).length;
  const criticalAlertsCount = rooms.filter((r) => r.status === 'FALL_DETECTED').length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Rooms */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Rooms</p>
          <h3 className="text-3xl font-extrabold text-white mt-1">{totalRooms}</h3>
          <p className="text-[11px] text-slate-500 mt-1">24/7 CCTV Camera Monitored</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
          <LayoutGrid className="w-6 h-6" />
        </div>
      </div>

      {/* Normal */}
      <div className="bg-slate-900/80 border border-emerald-900/40 rounded-xl p-4 flex items-center justify-between shadow-sm">
        <div>
          <p className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Normal</p>
          <h3 className="text-3xl font-extrabold text-emerald-400 mt-1">{normalCount}</h3>
          <p className="text-[11px] text-slate-500 mt-1">No safety events detected</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-6 h-6" />
        </div>
      </div>

      {/* Needs Attention */}
      <div className="bg-slate-900/80 border border-amber-900/40 rounded-xl p-4 flex items-center justify-between shadow-sm">
        <div>
          <p className="text-xs font-medium text-amber-400 uppercase tracking-wider">Needs Attention</p>
          <h3 className="text-3xl font-extrabold text-amber-400 mt-1">{needsAttentionCount}</h3>
          <p className="text-[11px] text-slate-500 mt-1">Bed exit / Help gesture / Inactivity</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-amber-950/60 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
      </div>

      {/* Critical Alerts */}
      <div className={`bg-slate-900/80 border rounded-xl p-4 flex items-center justify-between transition-all ${
        criticalAlertsCount > 0
          ? 'border-red-500/60 shadow-lg shadow-red-950/40 critical-flash'
          : 'border-slate-800'
      }`}>
        <div>
          <p className="text-xs font-medium text-red-400 uppercase tracking-wider">Critical Alerts</p>
          <h3 className="text-3xl font-extrabold text-red-400 mt-1">{criticalAlertsCount}</h3>
          <p className="text-[11px] text-slate-500 mt-1">Immediate nurse action required</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400">
          <ShieldAlert className="w-6 h-6 animate-pulse" />
        </div>
      </div>
    </div>
  );
};
