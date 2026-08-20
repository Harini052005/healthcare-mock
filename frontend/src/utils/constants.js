export const API_BASE_URL = 'http://localhost:5000/api';
export const SOCKET_URL = 'http://localhost:5000';

export const EVENT_TYPES = {
  FALL_DETECTED: {
    label: 'FALL DETECTED',
    severity: 'HIGH',
    badgeBg: 'bg-red-500/20 text-red-400 border-red-500/50',
    cardBorder: 'border-red-500/60 shadow-lg shadow-red-950/50',
    indicatorColor: 'bg-red-500',
    iconName: 'AlertTriangle'
  },
  BED_EXIT: {
    label: 'BED EXIT',
    severity: 'HIGH',
    badgeBg: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    cardBorder: 'border-orange-500/50 shadow-md shadow-orange-950/30',
    indicatorColor: 'bg-orange-500',
    iconName: 'UserX'
  },
  HELP_GESTURE: {
    label: 'HELP GESTURE',
    severity: 'HIGH',
    badgeBg: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    cardBorder: 'border-yellow-500/50 shadow-md shadow-yellow-950/30',
    indicatorColor: 'bg-yellow-500',
    iconName: 'Hand'
  },
  PROLONGED_INACTIVITY: {
    label: 'PROLONGED INACTIVITY',
    severity: 'MEDIUM',
    badgeBg: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
    cardBorder: 'border-blue-500/50',
    indicatorColor: 'bg-blue-500',
    iconName: 'Clock'
  },
  NORMAL: {
    label: 'NORMAL',
    severity: 'LOW',
    badgeBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    cardBorder: 'border-slate-800 hover:border-slate-700',
    indicatorColor: 'bg-emerald-500',
    iconName: 'CheckCircle'
  }
};

export const RISK_LEVELS = {
  HIGH: {
    label: 'High Risk',
    badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
  },
  MEDIUM: {
    label: 'Med Risk',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  },
  LOW: {
    label: 'Low Risk',
    badgeBg: 'bg-teal-500/20 text-teal-300 border-teal-500/40'
  }
};
