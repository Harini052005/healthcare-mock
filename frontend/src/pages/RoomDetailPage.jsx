import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchRoomById, updateCameraState, simulateEvent, acknowledgeIncident } from '../services/api';
import { socket } from '../services/socket';
import { SimulatedCameraCanvas } from '../components/SimulatedCameraCanvas';
import { AIAgentBadge } from '../components/AIAgentBadge';
import { EVENT_TYPES, RISK_LEVELS } from '../utils/constants';
import {
  ArrowLeft, Wifi, WifiOff, ShieldAlert, CheckCircle, User,
  Calendar, Stethoscope, Activity, Zap, History, Clock
} from 'lucide-react';

export const RoomDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const loadRoomData = async () => {
    try {
      const res = await fetchRoomById(id);
      setRoom(res.data);
      setIncidents(res.data.incidents || []);
    } catch (err) {
      console.error('Failed to load room details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoomData();

    socket.on('rooms_updated', () => loadRoomData());
    socket.on('incident_acknowledged', () => loadRoomData());
    socket.on('new_alert', () => loadRoomData());

    return () => {
      socket.off('rooms_updated');
      socket.off('incident_acknowledged');
      socket.off('new_alert');
    };
  }, [id]);

  const handleToggleCamera = async () => {
    if (!room) return;
    const newStatus = room.cameraStatus === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    try {
      await updateCameraState(room.id, newStatus);
      await loadRoomData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSimulateRoomEvent = async (eventType) => {
    setSimulating(true);
    try {
      await simulateEvent(room.id, eventType);
      await loadRoomData();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSimulating(false);
    }
  };

  const handleAcknowledge = async (incidentId) => {
    try {
      await acknowledgeIncident(incidentId);
      await loadRoomData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 animate-pulse">
        <Activity className="w-8 h-8 text-cyan-400 mx-auto mb-2 animate-spin" />
        <p>Loading Room & Patient AI Stream...</p>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="p-12 text-center text-slate-400">
        <h2 className="text-xl font-bold text-white mb-4">Room Not Found</h2>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-cyan-600 text-white rounded-xl font-semibold text-sm"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const eventConfig = EVENT_TYPES[room.status] || EVENT_TYPES.NORMAL;
  const riskConfig = RISK_LEVELS[room.riskLevel] || RISK_LEVELS.LOW;
  const isCritical = room.status === 'FALL_DETECTED';
  const isAttention = ['BED_EXIT', 'HELP_GESTURE', 'PROLONGED_INACTIVITY'].includes(room.status);

  return (
    <div className="space-y-6">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-black text-white tracking-tight">{room.roomNumber}</h1>
              <span className={`text-xs px-2.5 py-1 rounded-full border font-bold ${riskConfig.badgeBg}`}>
                {riskConfig.label}
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-0.5">
              Patient: <strong className="text-white">{room.patientName}</strong> ({room.age}y, {room.gender}) • ID: {room.patientId}
            </p>
          </div>
        </div>

        {/* Camera Toggle Button */}
        <button
          onClick={handleToggleCamera}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border shadow-sm ${
            room.cameraStatus === 'ONLINE'
              ? 'bg-slate-900 hover:bg-slate-800 text-emerald-400 border-emerald-500/40'
              : 'bg-red-950/60 text-red-400 border-red-500/50'
          }`}
        >
          {room.cameraStatus === 'ONLINE' ? (
            <>
              <Wifi className="w-4 h-4 text-emerald-400" />
              <span>Camera Stream: ONLINE</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-red-400 animate-pulse" />
              <span>Camera Stream: OFFLINE</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Video Player + Patient Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Video Feed & Safety Status */}
        <div className="lg:col-span-2 space-y-5">
          {/* Simulated Large Camera Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-xl relative">
            <SimulatedCameraCanvas
              status={room.status}
              cameraStatus={room.cameraStatus}
              roomNumber={room.roomNumber}
              patientName={room.patientName}
              height={380}
              showControls={true}
            />
          </div>

          {/* Current Status Banner & Acknowledge Action */}
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            isCritical
              ? 'bg-red-950/40 border-red-500/70 text-red-300 critical-flash'
              : isAttention
              ? 'bg-amber-950/40 border-amber-500/70 text-amber-300 attention-flash'
              : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${eventConfig.indicatorColor} text-black font-extrabold shrink-0`}>
                {isCritical ? <ShieldAlert className="w-6 h-6 text-white animate-bounce" /> : <Activity className="w-6 h-6 text-white" />}
              </div>
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider block opacity-80">Current Room Safety Alert Status</span>
                <h3 className="text-lg font-black tracking-tight">{eventConfig.label}</h3>
                <p className="text-xs opacity-90 italic font-mono-code">"{room.lastActivity}"</p>
              </div>
            </div>

            {room.currentEvent && !room.currentEvent.acknowledged && (
              <button
                onClick={() => handleAcknowledge(room.currentEvent.id)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-950/50 shrink-0"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Acknowledge Safety Alert</span>
              </button>
            )}
          </div>

          {/* Embedded AI Safety Agent Explanation */}
          <AIAgentBadge
            eventType={room.status}
            riskLevel={room.riskLevel}
            reasoning={
              room.currentEvent?.details ||
              `SafeWatch AI continuously monitors continuous computer vision keypoints in ${room.roomNumber}. Current posture matches expected baseline for ${room.patientName}.`
            }
            actionRecommendation={
              isCritical
                ? `Immediate nurse presence requested for patient safety check.`
                : isAttention
                ? `Nurse check suggested within 5 minutes.`
                : `Normal routine continuous surveillance ongoing.`
            }
            confidence={room.status === 'NORMAL' ? '99.1%' : '98.4%'}
          />

          {/* Test Event Simulator for this specific room */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Simulate AI Detection Event for {room.roomNumber}</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => handleSimulateRoomEvent('FALL_DETECTED')}
                disabled={simulating || room.cameraStatus === 'OFFLINE'}
                className="py-2 px-3 rounded-xl bg-red-600/20 hover:bg-red-600/40 text-red-300 border border-red-500/40 text-xs font-semibold transition-all disabled:opacity-50"
              >
                Trigger Fall
              </button>
              <button
                onClick={() => handleSimulateRoomEvent('BED_EXIT')}
                disabled={simulating || room.cameraStatus === 'OFFLINE'}
                className="py-2 px-3 rounded-xl bg-orange-600/20 hover:bg-orange-600/40 text-orange-300 border border-orange-500/40 text-xs font-semibold transition-all disabled:opacity-50"
              >
                Trigger Bed Exit
              </button>
              <button
                onClick={() => handleSimulateRoomEvent('HELP_GESTURE')}
                disabled={simulating || room.cameraStatus === 'OFFLINE'}
                className="py-2 px-3 rounded-xl bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-300 border border-yellow-500/40 text-xs font-semibold transition-all disabled:opacity-50"
              >
                Trigger Help
              </button>
              <button
                onClick={() => handleSimulateRoomEvent('PROLONGED_INACTIVITY')}
                disabled={simulating || room.cameraStatus === 'OFFLINE'}
                className="py-2 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/40 text-xs font-semibold transition-all disabled:opacity-50"
              >
                Trigger Inactivity
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Patient Profile & Incident History */}
        <div className="space-y-5">
          {/* Patient Info Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-cyan-400" />
              <span>Patient Information</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Full Name</span>
                <span className="font-bold text-white">{room.patientName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Patient ID</span>
                <span className="font-mono-code text-cyan-400">{room.patientId}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Age / Gender</span>
                <span className="font-semibold text-slate-200">{room.age} yrs / {room.gender}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Room Type</span>
                <span className="font-semibold text-slate-200">{room.roomType}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Attending Physician</span>
                <span className="font-semibold text-slate-200 flex items-center gap-1">
                  <Stethoscope className="w-3.5 h-3.5 text-cyan-400" />
                  {room.attendingDoctor}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400">Admission Date</span>
                <span className="font-semibold text-slate-200 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {room.admissionDate}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Room Incidents Log */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" />
              <span>Recent Room Safety Incidents</span>
            </h3>

            {incidents.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No previous incidents logged for this room.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {incidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-bold ${inc.severity === 'HIGH' ? 'text-red-400' : 'text-amber-400'}`}>
                        {inc.eventType.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono-code flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(inc.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{inc.aiExplanation}</p>
                    <div className="flex items-center justify-between pt-1 text-[10px]">
                      <span className="text-slate-500">Status: {inc.status}</span>
                      {inc.acknowledgedBy && (
                        <span className="text-emerald-400">Ack: {inc.acknowledgedBy}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
