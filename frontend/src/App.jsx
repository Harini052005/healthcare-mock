import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardPage } from './pages/DashboardPage';
import { RoomDetailPage } from './pages/RoomDetailPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { fetchRooms } from './services/api';
import { socket } from './services/socket';

export default function App() {
  const [activeAlertCount, setActiveAlertCount] = useState(0);

  const checkAlerts = async () => {
    try {
      const res = await fetchRooms();
      const count = res.data.filter((r) => r.currentEvent && !r.currentEvent.acknowledged).length;
      setActiveAlertCount(count);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    checkAlerts();

    socket.on('new_alert', () => checkAlerts());
    socket.on('incident_acknowledged', () => checkAlerts());
    socket.on('rooms_updated', () => checkAlerts());
    socket.on('system_reset', () => checkAlerts());

    return () => {
      socket.off('new_alert');
      socket.off('incident_acknowledged');
      socket.off('rooms_updated');
      socket.off('system_reset');
    };
  }, []);

  return (
    <Router>
      <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar
            activeAlertCount={activeAlertCount}
            onOpenAlert={() => {
              window.location.href = '/';
            }}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/room/:id" element={<RoomDetailPage />} />
              <Route path="/incidents" element={<IncidentsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
