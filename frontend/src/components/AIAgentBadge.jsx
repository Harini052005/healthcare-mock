import React from 'react';
import { Bot, Sparkles, ShieldAlert, Cpu } from 'lucide-react';

export const AIAgentBadge = ({
  eventType = 'FALL_DETECTED',
  riskLevel = 'HIGH',
  reasoning = '',
  actionRecommendation = '',
  confidence = '98.4%'
}) => {
  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 shadow-lg shadow-cyan-950/20 backdrop-blur">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
              <span>SafeWatch AI Safety Agent</span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                v2.4 Vision Engine
              </span>
            </h4>
            <p className="text-xs text-slate-400">Real-time Computer Vision Threat Classification</p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 bg-slate-800 px-2.5 py-1 rounded-full text-xs text-cyan-300 font-mono-code border border-slate-700">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Confidence: {confidence}</span>
        </div>
      </div>

      {/* AI Reasoning Workflow Steps */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-3 text-xs">
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-500 block mb-0.5">1. Input Detection</span>
          <span className="font-semibold text-slate-200">{eventType.replace('_', ' ')}</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-500 block mb-0.5">2. Patient Baseline</span>
          <span className="font-semibold text-amber-400">{riskLevel} Risk Profile</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-500 block mb-0.5">3. AI Severity</span>
          <span className="font-bold text-red-400">CRITICAL PRIORITY</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-500 block mb-0.5">4. Target Response</span>
          <span className="font-semibold text-cyan-400">Nurse Dispatch</span>
        </div>
      </div>

      {/* Text Reasoning */}
      {reasoning && (
        <div className="bg-slate-950/70 rounded-lg p-3 border border-slate-800 text-xs text-slate-300 space-y-1.5">
          <div className="flex items-start space-x-2">
            <Cpu className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-cyan-300">AI Safety Reasoning: </span>
              <span className="text-slate-300">{reasoning}</span>
            </div>
          </div>
          {actionRecommendation && (
            <div className="flex items-start space-x-2 pt-1.5 border-t border-slate-800/80">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-amber-300">Recommended Action: </span>
                <span className="text-slate-300">{actionRecommendation}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
