import React, { useState, useEffect } from 'react';
import { fetchIncidents, acknowledgeIncident } from '../services/api';
import { socket } from '../services/socket';
import { ShieldAlert, Search, Filter, Download, Clock, Check, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const IncidentsPage = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [roomFilter, setRoomFilter] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadIncidents = async () => {
    try {
      const res = await fetchIncidents({
        room: roomFilter,
        severity: severityFilter,
        eventType: eventFilter,
        status: statusFilter
      });
      setIncidents(res.data);
    } catch (err) {
      console.error('Failed to fetch incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();

    socket.on('new_alert', () => loadIncidents());
    socket.on('incident_acknowledged', () => loadIncidents());
    socket.on('system_reset', () => loadIncidents());

    return () => {
      socket.off('new_alert');
      socket.off('incident_acknowledged');
      socket.off('system_reset');
    };
  }, [roomFilter, eventFilter, severityFilter, statusFilter]);

  const handleAcknowledge = async (id) => {
    try {
      await acknowledgeIncident(id);
      loadIncidents();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredIncidents = incidents.filter((inc) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      inc.roomNumber.toLowerCase().includes(s) ||
      inc.patientName.toLowerCase().includes(s) ||
      inc.eventType.toLowerCase().includes(s) ||
      (inc.aiExplanation && inc.aiExplanation.toLowerCase().includes(s))
    );
  });

  const exportCSV = () => {
    if (filteredIncidents.length === 0) return;
    const headers = ['ID', 'Timestamp', 'Room', 'Patient', 'Event Type', 'Severity', 'Status', 'Acknowledged By'];
    const rows = filteredIncidents.map((i) => [
      i.id,
      new Date(i.timestamp).toLocaleString(),
      i.roomNumber,
      `"${i.patientName}"`,
      i.eventType,
      i.severity,
      i.status,
      i.acknowledgedBy || 'None'
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SafeWatch_AI_Incident_History_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-cyan-400" />
            <span>Patient Safety Incident Audit Log</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Complete historical log of all AI-detected safety events, severity levels, and nurse acknowledgement responses.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors shadow-md shadow-cyan-950/40 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit Log (CSV)</span>
        </button>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
          <Filter className="w-4 h-4 text-cyan-400" />
          <span>Filter & Search Safety Incidents</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search patient, room, or detail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Room Filter */}
          <select
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Rooms</option>
            {[101, 102, 103, 104, 105, 106, 107, 108].map((r) => (
              <option key={r} value={r}>Room {r}</option>
            ))}
          </select>

          {/* Event Type Filter */}
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Event Types</option>
            <option value="FALL_DETECTED">Fall Detected</option>
            <option value="BED_EXIT">Bed Exit</option>
            <option value="HELP_GESTURE">Help Gesture</option>
            <option value="PROLONGED_INACTIVITY">Prolonged Inactivity</option>
          </select>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Severities</option>
            <option value="HIGH">High Severity</option>
            <option value="MEDIUM">Medium Severity</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active Alerts</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono-code tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Room & Patient</th>
                <th className="py-3.5 px-4">Safety Event</th>
                <th className="py-3.5 px-4">Severity</th>
                <th className="py-3.5 px-4">AI Reasoning Detail</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">Loading incident records...</td>
                </tr>
              ) : filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">No incident logs found matching criteria.</td>
                </tr>
              ) : (
                filteredIncidents.map((inc) => {
                  const dateStr = new Date(inc.timestamp);
                  return (
                    <tr key={inc.id} className="hover:bg-slate-800/40 transition-colors">
                      {/* Date & Time */}
                      <td className="py-3.5 px-4 font-mono-code text-slate-400 whitespace-nowrap">
                        <div>{dateStr.toLocaleDateString()}</div>
                        <div className="text-[11px] text-cyan-400 font-semibold">{dateStr.toLocaleTimeString()}</div>
                      </td>

                      {/* Room & Patient */}
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-white">{inc.roomNumber}</div>
                        <div className="text-slate-400">{inc.patientName}</div>
                      </td>

                      {/* Event Type */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-100 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 inline-block">
                          {inc.eventType.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Severity */}
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          inc.severity === 'HIGH'
                            ? 'bg-red-500/20 text-red-400 border-red-500/40'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        }`}>
                          {inc.severity}
                        </span>
                      </td>

                      {/* AI Reasoning preview */}
                      <td className="py-3.5 px-4 max-w-xs text-slate-400 text-[11px] line-clamp-2">
                        {inc.aiExplanation}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {inc.status === 'ACTIVE' && (
                          <span className="bg-red-500/20 text-red-400 border border-red-500/40 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit animate-pulse">
                            <Clock className="w-3 h-3" /> ACTIVE
                          </span>
                        )}
                        {inc.status === 'ACKNOWLEDGED' && (
                          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit">
                            <Check className="w-3 h-3" /> ACKNOWLEDGED
                          </span>
                        )}
                        {inc.status === 'RESOLVED' && (
                          <span className="bg-blue-500/20 text-blue-400 border border-blue-500/40 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit">
                            <Check className="w-3 h-3" /> RESOLVED
                          </span>
                        )}
                        {inc.acknowledgedBy && (
                          <div className="text-[10px] text-slate-500 mt-1">by {inc.acknowledgedBy}</div>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        {inc.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleAcknowledge(inc.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-colors"
                          >
                            Acknowledge
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/room/${inc.roomId}`)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors inline-block"
                          title="View Room Details"
                        >
                          <Eye className="w-4 h-4 text-cyan-400" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
