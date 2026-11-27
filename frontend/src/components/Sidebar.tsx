import React from 'react';
import {
  LayoutDashboard,
  FileCode2,
  Network,
  Flame,
  AlertTriangle,
  Cpu,
  FileCheck2,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  TerminalSquare
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  vulnerabilityCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  vulnerabilityCount = 4
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'compiler', label: 'Plan Compiler', icon: FileCode2, badge: 'READY' },
    { id: 'graph', label: 'Infrastructure Graph', icon: Network },
    { id: 'simulator', label: 'Disaster Simulator', icon: Flame, badgeColor: 'bg-brand-amber' },
    {
      id: 'diagnostics',
      label: 'Error Analyzer',
      icon: AlertTriangle,
      badge: vulnerabilityCount > 0 ? `${vulnerabilityCount}` : undefined,
      badgeColor: 'bg-brand-red'
    },
    { id: 'optimization', label: 'Optimization Engine', icon: Cpu },
    { id: 'plans', label: 'Compiled Plans', icon: FileCheck2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`h-screen bg-brand-sidebar text-white flex flex-col transition-all duration-300 z-30 select-none border-r border-slate-800 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-4 justify-between border-b border-slate-800/80">
        {!collapsed ? (
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-blue to-brand-navy flex items-center justify-center shadow-lg shadow-brand-blue/20 ring-1 ring-white/10">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-extrabold text-sm tracking-wider text-white flex items-center gap-1.5">
                CRISIS<span className="text-blue-400">COMPILER</span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono tracking-tight">DEBUG THE PLAN</div>
            </div>
          </div>
        ) : (
          <div className="mx-auto cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-9 h-9 rounded-lg bg-brand-blue flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-2.5 py-4 space-y-1.5 overflow-y-auto">
        <div className={`px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 ${collapsed ? 'hidden' : 'block'}`}>
          Compiler Core
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                isActive
                  ? 'bg-brand-blue text-white shadow-md shadow-brand-blue/30'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                }`}
              />
              {!collapsed && (
                <span className="ml-3 truncate font-normal tracking-wide flex-1 text-left">
                  {item.label}
                </span>
              )}
              {!collapsed && item.badge && (
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    item.badgeColor || 'bg-slate-700'
                  } text-white`}
                >
                  {item.badge}
                </span>
              )}
              {collapsed && item.badge && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-red ring-2 ring-brand-sidebar" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Compiler IDE Status Widget */}
      {!collapsed && (
        <div className="p-3 mx-2.5 mb-3 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px] font-mono text-slate-400">
          <div className="flex items-center justify-between text-slate-300 font-semibold mb-1">
            <span className="flex items-center gap-1.5 text-blue-400">
              <TerminalSquare className="w-3.5 h-3.5" /> RUNTIME
            </span>
            <span className="text-[10px] px-1 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
              ACTIVE
            </span>
          </div>
          <div className="truncate">SimPy: 4.1.2 Discrete</div>
          <div className="truncate">NetworkX: 3.4.2 DiGraph</div>
          <div className="truncate">OR-Tools: GLOP/CBC LP</div>
        </div>
      )}

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono text-center">
        {!collapsed ? 'TECHFUSION 2026 • v2.4' : 'v2.4'}
      </div>
    </aside>
  );
};
