import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SimulatedCameraCanvas } from './SimulatedCameraCanvas';
import { EVENT_TYPES, RISK_LEVELS } from '../utils/constants';
import { ShieldAlert, AlertTriangle, CheckCircle, Wifi, WifiOff, ArrowRight } from 'lucide-react';

export const RoomCard = ({ room, onAcknowledgeAlert }) => {
  const navigate = useNavigate();

  const eventConfig = EVENT_TYPES[room.status] || EVENT_TYPES.NORMAL;
  const riskConfig = RISK_LEVELS[room.riskLevel] || RISK_LEVELS.LOW;

  const isCritical = room.status === 'FALL_DETECTED';
  const isAttention = ['BED_EXIT', 'HELP_GESTURE', 'PROLONGED_INACTIVITY'].includes(room.status);

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 bg-slate-900/90 overflow-hidden flex flex-col justify-between ${
        isCritical
          ? 'border-red-500/80 shadow-xl shadow-red-950/40 critical-flash'
          : isAttention
          ? 'border-amber-500/60 shadow-lg shadow-amber-950/30 attention-flash'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Room Card Top Header */}
      <div className="p-3.5 border-b border-slate-800/80 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="font-extrabold text-white text-base tracking-tight">{room.roomNumber}</h3>
            {/* Camera Status Badge */}
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 font-mono-code ${
                room.cameraStatus === 'ONLINE'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-500/10 text-red-400 border border-red-500/30'
              }`}
            >
              {room.cameraStatus === 'ONLINE' ? (
                <>
                  <Wifi className="w-3 h-3 text-emerald-400" />
                  <span>ONLINE</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 text-red-400" />
                  <span>OFFLINE</span>
                </>
              )}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 font-medium">
            {room.patientName} <span className="text-slate-500">({room.age}y, {room.gender})</span>
          </p>
        </div>

        {/* Patient Risk Badge */}
        <span className={`text-xs px-2.5 py-1 rounded-lg border font-semibold ${riskConfig.badgeBg}`}>
          {riskConfig.label}
        </span>
      </div>

      {/* Simulated Live Vision Feed */}
      <div className="p-2 bg-slate-950/50">
        <SimulatedCameraCanvas
          status={room.status}
          cameraStatus={room.cameraStatus}
          roomNumber={room.roomNumber}
          patientName={room.patientName}
          height={160}
          showControls={false}
        />
      </div>

      {/* Status & Event Banner */}
      <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Current Safety Status</span>
            <span className="text-[11px] text-slate-500 font-mono-code">{room.patientId}</span>
          </div>

          {/* Status Indicator Badge */}
          <div className={`p-2.5 rounded-xl border flex items-center justify-between ${eventConfig.badgeBg}`}>
            <div className="flex items-center space-x-2">
              <span className={`w-2.5 h-2.5 rounded-full ${eventConfig.indicatorColor} ${isCritical || isAttention ? 'animate-ping' : ''}`} />
              <span className="font-extrabold text-xs tracking-wide">
                {eventConfig.label}
              </span>
            </div>

            {isCritical && <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />}
            {isAttention && <AlertTriangle className="w-4 h-4 text-amber-400" />}
            {room.status === 'NORMAL' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
          </div>

          {/* Last Activity text */}
          <p className="text-xs text-slate-400 mt-2 line-clamp-1 italic">
            "{room.lastActivity}"
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2 border-t border-slate-800/80 flex items-center space-x-2">
          {room.currentEvent && !room.currentEvent.acknowledged ? (
            <button
              onClick={() => onAcknowledgeAlert(room.currentEvent.id)}
              className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1 shadow-sm"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Acknowledge</span>
            </button>
          ) : null}

          <button
            onClick={() => navigate(`/room/${room.id}`)}
            className="flex-1 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-white border border-slate-700 font-semibold text-xs transition-colors flex items-center justify-center space-x-1"
          >
            <span>View Room</span>
            <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
