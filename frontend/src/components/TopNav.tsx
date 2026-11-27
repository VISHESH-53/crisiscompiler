import React, { useState } from 'react';
import {
  Play,
  Bell,
  User,
  Activity,
  Layers,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';

interface TopNavProps {
  projectName?: string;
  simulationStatus?: string;
  onRunLiveDemo: () => Promise<void>;
  isDemoRunning: boolean;
  onRefresh?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  projectName = 'TECHFUSION IDEATHON 2026 — Urban Flood Preparedness',
  simulationStatus = 'STRESS-TESTED',
  onRunLiveDemo,
  isDemoRunning,
  onRefresh,
}) => {
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200/90 px-6 flex items-center justify-between z-20 shadow-xs">
      {/* Left: Project Context */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 text-xs font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">
          <Layers className="w-3.5 h-3.5 text-brand-blue" />
          <span className="font-semibold">WORKSPACE:</span>
          <span className="truncate max-w-[260px] md:max-w-md text-brand-navy">{projectName}</span>
        </div>

        {/* Live Simulation Status Badge */}
        <div className="hidden lg:flex items-center space-x-2 px-2.5 py-1 rounded-md text-xs font-medium border bg-blue-50/80 border-blue-200 text-brand-blue">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-blue opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-blue"></span>
          </span>
          <span className="font-mono text-[11px] tracking-wide">STATUS: {simulationStatus}</span>
        </div>
      </div>

      {/* Right: Actions, Signature Live Demo, Profile */}
      <div className="flex items-center space-x-3">
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="p-2 text-slate-500 hover:text-brand-navy hover:bg-slate-100 rounded-lg transition-colors"
            title="Refresh application data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}

        {/* PROMINENT LIVE FLOOD DEMO BUTTON */}
        <button
          onClick={onRunLiveDemo}
          disabled={isDemoRunning}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold font-mono tracking-wider shadow-sm transition-all ${
            isDemoRunning
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-brand-blue to-brand-navy hover:from-blue-700 hover:to-indigo-900 text-white shadow-brand-blue/20 hover:shadow-md'
          }`}
        >
          {isDemoRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-brand-blue" />
              <span>COMPILING FLOOD DEMO...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current text-white" />
              <span>RUN LIVE FLOOD DEMO</span>
            </>
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotificationMenu(!showNotificationMenu)}
            className="relative p-2 text-slate-500 hover:text-brand-navy hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-red ring-2 ring-white"></span>
          </button>

          {showNotificationMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-2 border-b border-slate-100 font-bold text-xs text-brand-text flex items-center justify-between">
                <span>Compiler Notifications</span>
                <span className="text-[10px] font-mono bg-red-100 text-red-700 px-1.5 py-0.5 rounded">3 Active</span>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="p-3 hover:bg-slate-50 flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800">North Bridge Impassable</div>
                    <div className="text-[11px] text-slate-500">Flash flood water levels +2.4m. Evacuation route severed.</div>
                  </div>
                </div>
                <div className="p-3 hover:bg-slate-50 flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-brand-amber flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800">Central Hospital Offline</div>
                    <div className="text-[11px] text-slate-500">Generator room flooded; 140 casualties pending redirection.</div>
                  </div>
                </div>
                <div className="p-3 hover:bg-slate-50 flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800">OR-Tools Optimizer Standby</div>
                    <div className="text-[11px] text-slate-500">Linear programming solver ready for failover re-routing.</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Badge */}
        <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-brand-navy text-white flex items-center justify-center font-bold text-xs shadow-xs">
            TC
          </div>
          <div className="hidden md:block text-left text-xs leading-tight">
            <div className="font-bold text-brand-text">Cmdr. Harrison</div>
            <div className="text-[10px] text-slate-400 font-mono">CIVIL DEFENSE LEAD</div>
          </div>
        </div>
      </div>
    </header>
  );
};
