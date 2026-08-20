import React, { useState } from 'react';
import { Zap, RotateCcw, AlertTriangle, UserX, Hand, Clock } from 'lucide-react';
import { simulateEvent, resetSystemState } from '../services/api';

export const DemoToolbar = ({ onSimulateSuccess }) => {
  const [loading, setLoading] = useState(null);

  const handleSimulate = async (roomId, eventType, label) => {
    setLoading(label);
    try {
      const res = await simulateEvent(roomId, eventType);
      if (onSimulateSuccess) {
        onSimulateSuccess(res.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setLoading(null);
    }
  };

  const handleReset = async () => {
    setLoading('Resetting...');
    try {
      await resetSystemState();
      if (onSimulateSuccess) {
        onSimulateSuccess(null, true);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-3 mb-6 shadow-lg shadow-cyan-950/20 backdrop-blur">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <span>HACKATHON DEMO MODE SIMULATION CONTROLLER</span>
              <span className="bg-cyan-500/20 text-cyan-400 text-[10px] px-1.5 py-0.5 rounded border border-cyan-500/30">
                LIVE DEMO
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">Click any action to instantly trigger real-time AI event detection</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Fall Room 104 */}
          <button
            onClick={() => handleSimulate('104', 'FALL_DETECTED', 'fall_104')}
            disabled={loading !== null}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-600/30 hover:bg-red-600/50 text-red-300 border border-red-500/40 text-xs font-medium transition-all shadow-sm disabled:opacity-50"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            <span>{loading === 'fall_104' ? 'Triggering...' : 'Simulate Fall (Rm 104)'}</span>
          </button>

          {/* Bed Exit Room 105 */}
          <button
            onClick={() => handleSimulate('105', 'BED_EXIT', 'bed_105')}
            disabled={loading !== null}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-orange-600/30 hover:bg-orange-600/50 text-orange-300 border border-orange-500/40 text-xs font-medium transition-all shadow-sm disabled:opacity-50"
          >
            <UserX className="w-3.5 h-3.5 text-orange-400" />
            <span>{loading === 'bed_105' ? 'Triggering...' : 'Bed Exit (Rm 105)'}</span>
          </button>

          {/* Help Gesture Room 107 */}
          <button
            onClick={() => handleSimulate('107', 'HELP_GESTURE', 'help_107')}
            disabled={loading !== null}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-yellow-600/30 hover:bg-yellow-600/50 text-yellow-300 border border-yellow-500/40 text-xs font-medium transition-all shadow-sm disabled:opacity-50"
          >
            <Hand className="w-3.5 h-3.5 text-yellow-400" />
            <span>{loading === 'help_107' ? 'Triggering...' : 'Help Gesture (Rm 107)'}</span>
          </button>

          {/* Inactivity Room 103 */}
          <button
            onClick={() => handleSimulate('103', 'PROLONGED_INACTIVITY', 'inact_103')}
            disabled={loading !== null}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-xs font-medium transition-all shadow-sm disabled:opacity-50"
          >
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>{loading === 'inact_103' ? 'Triggering...' : 'Inactivity (Rm 103)'}</span>
          </button>

          {/* Reset All */}
          <button
            onClick={handleReset}
            disabled={loading !== null}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium transition-all ml-auto disabled:opacity-50"
            title="Reset system to default baseline"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reset All</span>
          </button>
        </div>
      </div>
    </div>
  );
};
