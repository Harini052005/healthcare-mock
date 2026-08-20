import React, { useState, useEffect } from 'react';
import { fetchAnalytics } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts';
import { BarChart3, Activity, ShieldAlert, CheckCircle2, UserX, Hand, Clock } from 'lucide-react';

export const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const res = await fetchAnalytics();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 animate-pulse">
        <BarChart3 className="w-8 h-8 text-cyan-400 mx-auto mb-2 animate-spin" />
        <p>Processing Patient Safety Analytics...</p>
      </div>
    );
  }

  const incidentCounts = data?.incidentCounts || { total: 0, falls: 0, bedExits: 0, helpGestures: 0, inactivity: 0 };
  const incidentsByRoom = data?.incidentsByRoom || [];

  // Pie chart data by event type
  const eventTypePieData = [
    { name: 'Fall Detected', value: incidentCounts.falls, color: '#ef4444' },
    { name: 'Bed Exit', value: incidentCounts.bedExits, color: '#f97316' },
    { name: 'Help Gesture', value: incidentCounts.helpGestures, color: '#eab308' },
    { name: 'Inactivity', value: incidentCounts.inactivity, color: '#3b82f6' }
  ];

  // Hourly trend mock data for hackathon visual demo
  const hourlyTrendData = [
    { hour: '06:00', falls: 0, bedExits: 1, total: 1 },
    { hour: '08:00', falls: 1, bedExits: 0, total: 1 },
    { hour: '10:00', falls: 2, bedExits: 1, total: 3 },
    { hour: '12:00', falls: 0, bedExits: 2, total: 2 },
    { hour: '14:00', falls: 1, bedExits: 1, total: 2 },
    { hour: '16:00', falls: 0, bedExits: 0, total: 0 },
    { hour: '18:00', falls: 1, bedExits: 2, total: 3 },
    { hour: '20:00', falls: 0, bedExits: 1, total: 1 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          <span>Patient Safety Analytics & Intelligence</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          High-level metrics, incident distribution by room, safety event types, and response trend analysis.
        </p>
      </div>

      {/* Top Stat Highlights */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <span className="text-xs text-slate-400 block uppercase font-medium">Total Safety Events</span>
          <h3 className="text-3xl font-extrabold text-white mt-1">{incidentCounts.total}</h3>
          <p className="text-[10px] text-slate-500 mt-1">Recorded across 8 rooms</p>
        </div>

        <div className="bg-slate-900 border border-red-900/40 rounded-2xl p-4">
          <span className="text-xs text-red-400 block uppercase font-medium flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" /> Falls Detected
          </span>
          <h3 className="text-3xl font-extrabold text-red-400 mt-1">{incidentCounts.falls}</h3>
          <p className="text-[10px] text-slate-500 mt-1">High Severity Alerts</p>
        </div>

        <div className="bg-slate-900 border border-orange-900/40 rounded-2xl p-4">
          <span className="text-xs text-orange-400 block uppercase font-medium flex items-center gap-1">
            <UserX className="w-3.5 h-3.5" /> Bed Exits
          </span>
          <h3 className="text-3xl font-extrabold text-orange-400 mt-1">{incidentCounts.bedExits}</h3>
          <p className="text-[10px] text-slate-500 mt-1">Unassisted mobility</p>
        </div>

        <div className="bg-slate-900 border border-yellow-900/40 rounded-2xl p-4">
          <span className="text-xs text-yellow-400 block uppercase font-medium flex items-center gap-1">
            <Hand className="w-3.5 h-3.5" /> Help Gestures
          </span>
          <h3 className="text-3xl font-extrabold text-yellow-400 mt-1">{incidentCounts.helpGestures}</h3>
          <p className="text-[10px] text-slate-500 mt-1">Patient distress calls</p>
        </div>

        <div className="bg-slate-900 border border-blue-900/40 rounded-2xl p-4">
          <span className="text-xs text-blue-400 block uppercase font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Prolonged Inactivity
          </span>
          <h3 className="text-3xl font-extrabold text-blue-400 mt-1">{incidentCounts.inactivity}</h3>
          <p className="text-[10px] text-slate-500 mt-1">Resting stillness</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Incidents by Room (Bar Chart) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
            Safety Incidents Distribution by Room
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incidentsByRoom} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="roomNumber" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                />
                <Bar dataKey="falls" name="Falls" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bedExits" name="Bed Exits" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="helpGestures" name="Help Gestures" fill="#eab308" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Event Type Breakdown (Pie Chart) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
            Safety Event Classification Share
          </h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={eventTypePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {eventTypePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Custom Legend */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-2">
            {eventTypePieData.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-300 font-medium">{item.name}: <strong>{item.value}</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 3: Incident Timeline Trend (Line Chart) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
            24-Hour Safety Event Activity Trend
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="hour" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                />
                <Line type="monotone" dataKey="total" name="Total Events" stroke="#00f2fe" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="falls" name="Falls" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
