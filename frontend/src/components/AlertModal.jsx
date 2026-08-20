import React from 'react';
import { ShieldAlert, CheckCircle, Eye, X, Clock, User, DoorOpen } from 'lucide-react';
import { AIAgentBadge } from './AIAgentBadge';

export const AlertModal = ({ alert, onClose, onAcknowledge, onViewRoom }) => {
  if (!alert) return null;

  const { room, incident, aiResult } = alert;

  const eventType = incident?.eventType || room?.currentEvent?.eventType || room?.status;
  const severity = incident?.severity || 'HIGH';
  const roomNumber = room?.roomNumber || incident?.roomNumber;
  const patientName = room?.patientName || incident?.patientName;
  const timestamp = new Date(incident?.timestamp || Date.now()).toLocaleTimeString();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-red-500/70 rounded-2xl max-w-lg w-full p-6 shadow-2xl shadow-red-950/50 relative overflow-hidden critical-flash">
        {/* Top Glow bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-orange-500 to-red-500" />

        {/* Close Icon */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-400 shrink-0">
            <ShieldAlert className="w-7 h-7 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-red-500 text-white font-bold text-xs px-2 py-0.5 rounded-full uppercase tracking-wide animate-pulse">
                🚨 CRITICAL SAFETY ALERT
              </span>
              <span className="text-xs text-slate-400 font-mono-code">{timestamp}</span>
            </div>
            <h3 className="text-xl font-extrabold text-white mt-1">
              {eventType.replace('_', ' ')}
            </h3>
          </div>
        </div>

        {/* Event Meta Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-sm">
          <div className="flex items-center space-x-2.5 text-slate-300">
            <DoorOpen className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block">Room</span>
              <span className="font-bold text-slate-100">{roomNumber}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 text-slate-300">
            <User className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block">Patient</span>
              <span className="font-bold text-slate-100">{patientName}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 text-slate-300">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block">Detected Time</span>
              <span className="font-mono-code text-slate-200">{timestamp}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 text-slate-300">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block">Severity Level</span>
              <span className="font-bold text-red-400">{severity}</span>
            </div>
          </div>
        </div>

        {/* Embedded AI Safety Agent Explanation */}
        <div className="mb-6">
          <AIAgentBadge
            eventType={eventType}
            riskLevel={room?.riskLevel || 'HIGH'}
            reasoning={
              aiResult?.reasoning ||
              incident?.aiExplanation ||
              `AI Vision detected rapid motion anomaly indicating ${eventType.replace('_', ' ')}.`
            }
            actionRecommendation={
              aiResult?.actionRecommendation ||
              `Immediate nurse presence requested for room safety verification.`
            }
            confidence={aiResult?.confidence || '98.4%'}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onAcknowledge(incident?.id || room?.currentEvent?.id)}
            className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-950/40"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Acknowledge Alert</span>
          </button>

          <button
            onClick={() => onViewRoom(room?.id || incident?.roomId)}
            className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-sm border border-slate-700 transition-all"
          >
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>View Room Video</span>
          </button>
        </div>
      </div>
    </div>
  );
};
