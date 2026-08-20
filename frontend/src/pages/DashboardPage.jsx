import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchRooms, acknowledgeIncident } from '../services/api';
import { socket } from '../services/socket';
import { SummaryCards } from '../components/SummaryCards';
import { DemoToolbar } from '../components/DemoToolbar';
import { RoomCard } from '../components/RoomCard';
import { AlertModal } from '../components/AlertModal';
import { Activity, RefreshCw } from 'lucide-react';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAlert, setActiveAlert] = useState(null);

  const loadData = async () => {
    try {
      const res = await fetchRooms();
      setRooms(res.data);

      // Check if any room has an active critical event
      const roomWithAlert = res.data.find((r) => r.currentEvent && !r.currentEvent.acknowledged);
      if (roomWithAlert && !activeAlert) {
        setActiveAlert({
          room: roomWithAlert,
          incident: roomWithAlert.currentEvent
        });
      }
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Socket.io real-time listeners
    socket.on('rooms_updated', (updatedRooms) => {
      setRooms(updatedRooms);
    });

    socket.on('new_alert', (data) => {
      setActiveAlert(data);
      loadData();
    });

    socket.on('incident_acknowledged', () => {
      loadData();
    });

    socket.on('system_reset', () => {
      setActiveAlert(null);
      loadData();
    });

    return () => {
      socket.off('rooms_updated');
      socket.off('new_alert');
      socket.off('incident_acknowledged');
      socket.off('system_reset');
    };
  }, []);

  const handleAcknowledge = async (incidentId) => {
    if (!incidentId) return;
    try {
      await acknowledgeIncident(incidentId);
      setActiveAlert(null);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleViewRoom = (roomId) => {
    setActiveAlert(null);
    if (roomId) {
      navigate(`/room/${roomId}`);
    }
  };

  const handleSimulateSuccess = (simData, isReset = false) => {
    if (isReset) {
      setActiveAlert(null);
    } else if (simData?.room) {
      setActiveAlert({
        room: simData.room,
        incident: simData.incident,
        aiResult: simData.aiResult
      });
    }
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Live Patient Safety Dashboard</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-mono-code">
              8 Rooms Monitored
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            SafeWatch AI continuously monitors hospital rooms and alerts nursing staff only when safety events occur.
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Top 4 Summary Cards */}
      <SummaryCards rooms={rooms} />

      {/* Demo Simulation Toolbar */}
      <DemoToolbar onSimulateSuccess={handleSimulateSuccess} />

      {/* Live Alert Modal when triggered */}
      {activeAlert && (
        <AlertModal
          alert={activeAlert}
          onClose={() => setActiveAlert(null)}
          onAcknowledge={handleAcknowledge}
          onViewRoom={handleViewRoom}
        />
      )}

      {/* Main Room Grid Section */}
      <section id="monitoring" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Live Room CCTV Feeds & AI Status
            </h2>
          </div>

          <div className="flex items-center space-x-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Normal
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Attention
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" /> Critical Alert
            </span>
          </div>
        </div>

        {/* 8 Rooms Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-72 bg-slate-900 rounded-2xl border border-slate-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onAcknowledgeAlert={handleAcknowledge}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
