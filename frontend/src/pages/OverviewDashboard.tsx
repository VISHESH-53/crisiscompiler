import React from 'react';
import {
  Layers,
  Network,
  AlertTriangle,
  Flame,
  Cpu,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Activity,
  Radio,
  Zap,
  Building2,
  Hospital,
  Compass,
  Play
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TerminalLog } from '../components/TerminalLog';
import { DashboardOverview } from '../types';

interface OverviewDashboardProps {
  data: DashboardOverview | null;
  onNavigate: (page: string) => void;
  onRunLiveDemo: () => Promise<void>;
  isDemoRunning: boolean;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  data,
  onNavigate,
  onRunLiveDemo,
  isDemoRunning,
}) => {
  const cards = data?.summary_cards || {
    total_nodes: 14,
    critical_dependencies: 3,
    identified_vulnerabilities: 4,
    active_scenarios: 7,
    optimization_recommendations: 4,
    plan_compilation_status: 'COMPILED'
  };

  const riskData = [
    { name: 'Critical Risks', value: data?.risk_distribution.critical || 2, color: '#DC3545' },
    { name: 'High Risks', value: data?.risk_distribution.high || 1, color: '#F4A62A' },
    { name: 'Medium Risks', value: data?.risk_distribution.medium || 1, color: '#2563EB' },
    { name: 'Low Risks', value: data?.risk_distribution.low || 0, color: '#159B83' },
  ];

  const health = data?.system_health || {
    roads_and_bridges: { status: 'compromised', operational_count: 2, total_count: 4 },
    hospitals: { status: 'degraded', operational_count: 1, total_count: 2 },
    shelters: { status: 'warning', operational_count: 2, total_count: 2 },
    power_infrastructure: { status: 'operational', operational_count: 1, total_count: 1 },
    communication_networks: { status: 'offline', operational_count: 0, total_count: 1 }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'operational':
        return <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">OPERATIONAL</span>;
      case 'warning':
      case 'degraded':
        return <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">DEGRADED</span>;
      case 'compromised':
      case 'offline':
      case 'critical':
        return <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300">COMPROMISED</span>;
      default:
        return <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">UNKNOWN</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero Banner: Signature Demo Action */}
      <div className="bg-gradient-to-r from-brand-sidebar via-brand-navy to-brand-blue rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-blue-900/50">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
            <span>TECHFUSION IDEATHON 2026 PROTOTYPE</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Debug the Emergency Plan Before the Crisis Hits.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            CRISISCOMPILER extracts emergency response plans, synthesizes an infrastructure dependency graph, stresses the network with SimPy disaster physics, catches critical single-point failures, and automatically compiles an optimized resilient response.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
          <button
            onClick={onRunLiveDemo}
            disabled={isDemoRunning}
            className="flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-white text-brand-navy font-bold text-sm hover:bg-blue-50 shadow-lg hover:shadow-xl transition-all"
          >
            <Play className="w-4 h-4 fill-brand-navy" />
            <span>{isDemoRunning ? 'COMPILING DEMO...' : 'RUN LIVE FLOOD DEMO'}</span>
          </button>
          <button
            onClick={() => onNavigate('compiler')}
            className="flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-blue-700/60 hover:bg-blue-600/70 border border-blue-400/30 text-white font-semibold text-sm transition-all"
          >
            <span>Upload Custom Plan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 6 Key Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Infrastructure Nodes */}
        <div
          onClick={() => onNavigate('graph')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-brand-blue hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Nodes</span>
            <Network className="w-4 h-4 text-brand-blue group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-brand-text">{cards.total_nodes}</div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">Infrastructure Assets</div>
        </div>

        {/* Critical Dependencies */}
        <div
          onClick={() => onNavigate('graph')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-brand-red hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Dependencies</span>
            <ShieldAlert className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-brand-red">{cards.critical_dependencies}</div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">Cut Vertices (Bridges)</div>
        </div>

        {/* Identified Vulnerabilities */}
        <div
          onClick={() => onNavigate('diagnostics')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-brand-amber hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Errors Detected</span>
            <AlertTriangle className="w-4 h-4 text-brand-amber group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-brand-amber">{cards.identified_vulnerabilities}</div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">Compiler Diagnostics</div>
        </div>

        {/* Active Simulation Scenarios */}
        <div
          onClick={() => onNavigate('simulator')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-brand-blue hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Scenarios</span>
            <Flame className="w-4 h-4 text-orange-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-brand-text">{cards.active_scenarios}</div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">SimPy Stress Suites</div>
        </div>

        {/* Optimization Recommendations */}
        <div
          onClick={() => onNavigate('optimization')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-brand-teal hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Auto-Fixes</span>
            <Cpu className="w-4 h-4 text-brand-teal group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-black text-brand-teal">{cards.optimization_recommendations}</div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">OR-Tools Directives</div>
        </div>

        {/* Plan Compilation Status */}
        <div
          onClick={() => onNavigate('plans')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-brand-blue hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Plan State</span>
            <CheckCircle2 className="w-4 h-4 text-brand-teal group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-sm font-black font-mono px-2 py-1 rounded bg-blue-50 text-brand-blue border border-blue-200 text-center">
            {cards.plan_compilation_status}
          </div>
          <div className="text-[11px] text-slate-500 font-mono mt-1 text-center">Resilient V2.4</div>
        </div>
      </div>

      {/* Middle Row: Infrastructure Overview Mini-Map & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* A. Infrastructure Network Overview (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
                <Network className="w-4 h-4 text-brand-blue" />
                Infrastructure Network Topology
              </h2>
              <p className="text-xs text-slate-500">
                Interactive preview of primary evacuation corridors, bridges, medical centers, and shelters.
              </p>
            </div>
            <button
              onClick={() => onNavigate('graph')}
              className="text-xs text-brand-blue font-semibold hover:underline flex items-center gap-1"
            >
              Open Full Graph <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mini Interactive Schematic */}
          <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 relative h-64 overflow-hidden flex items-center justify-center">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40"></div>

            {/* Visual Mini Graph Nodes */}
            <svg className="w-full h-full absolute inset-0 z-10 pointer-events-none">
              {/* Edges */}
              <line x1="18%" y1="28%" x2="42%" y2="28%" stroke="#DC3545" strokeWidth="2.5" strokeDasharray="4 4" />
              <line x1="42%" y1="28%" x2="68%" y2="28%" stroke="#64748B" strokeWidth="2" />
              <line x1="68%" y1="28%" x2="88%" y2="20%" stroke="#DC3545" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="68%" y1="28%" x2="88%" y2="45%" stroke="#159B83" strokeWidth="2" />
              {/* Bypass Edges */}
              <line x1="18%" y1="28%" x2="38%" y2="78%" stroke="#2563EB" strokeWidth="2.5" />
              <line x1="38%" y1="78%" x2="64%" y2="78%" stroke="#2563EB" strokeWidth="2.5" />
              <line x1="64%" y1="78%" x2="88%" y2="70%" stroke="#2563EB" strokeWidth="2.5" />
              <line x1="64%" y1="78%" x2="88%" y2="45%" stroke="#2563EB" strokeWidth="2" strokeDasharray="3 3" />
            </svg>

            <div className="relative z-20 w-full h-full flex flex-col justify-between text-[11px] font-mono">
              {/* Row 1 */}
              <div className="flex justify-between items-center px-4 pt-2">
                <div className="bg-amber-500/20 border border-amber-400 text-amber-300 px-2 py-1 rounded shadow-md flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                  <span>North Sector (1,000 Res)</span>
                </div>
                <div className="bg-rose-500/20 border border-rose-500 text-rose-300 px-2 py-1 rounded shadow-md flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  <span>North Bridge [BLOCKED]</span>
                </div>
                <div className="bg-rose-500/20 border border-rose-500 text-rose-300 px-2 py-1 rounded shadow-md flex items-center gap-1">
                  <Hospital className="w-3.5 h-3.5 text-rose-400" />
                  <span>Central Hosp [OFFLINE]</span>
                </div>
              </div>

              {/* Row 2 (Middle) */}
              <div className="flex justify-end items-center pr-6">
                <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-300 px-2 py-1 rounded shadow-md flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>East Shelter (Cap: 500)</span>
                </div>
              </div>

              {/* Row 3 (Bypass Route) */}
              <div className="flex justify-between items-center px-8 pb-2">
                <div className="bg-blue-500/20 border border-blue-400 text-blue-300 px-2 py-1 rounded shadow-md flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-blue-400" />
                  <span>South Bridge [ACTIVE DETOUR]</span>
                </div>
                <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-300 px-2 py-1 rounded shadow-md flex items-center gap-1">
                  <Hospital className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Mercy Hospital (Cap: 150)</span>
                </div>
                <div className="bg-blue-500/20 border border-blue-400 text-blue-300 px-2 py-1 rounded shadow-md flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>West Shelter (Cap: 400)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 mt-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span> Flooded Corridor (North Bridge)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span> OR-Tools Failover Corridor (South Ridge)
            </span>
          </div>
        </div>

        {/* B. Risk Distribution Donut Chart (1 col) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-brand-red" />
              Risk Distribution
            </h2>
            <p className="text-xs text-slate-500">Categorization of plan hazards and failure points.</p>
          </div>

          <div className="h-44 my-2 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={68}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-100">
            {riskData.map((r, i) => (
              <div key={i} className="flex items-center justify-between p-1.5 rounded bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }}></span>
                  {r.name}
                </span>
                <span className="font-bold text-slate-800">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: System Health + Recent Compiler Activity Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* C. System Health Matrix */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-teal" />
                Infrastructure Subsystem Health
              </h2>
              <p className="text-xs text-slate-500">Live operational readiness across urban crisis domains.</p>
            </div>
            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
              REAL-TIME MONITOR
            </span>
          </div>

          <div className="space-y-3">
            {/* Roads & Bridges */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-brand-blue flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-brand-text">Roads & Arterial Bridges</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {health.roads_and_bridges.operational_count} of {health.roads_and_bridges.total_count} spans accessible
                  </div>
                </div>
              </div>
              {getStatusBadge(health.roads_and_bridges.status)}
            </div>

            {/* Hospitals */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Hospital className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-brand-text">Trauma Facilities & Hospitals</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {health.hospitals.operational_count} of {health.hospitals.total_count} operational (Central flooded)
                  </div>
                </div>
              </div>
              {getStatusBadge(health.hospitals.status)}
            </div>

            {/* Shelters */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-brand-teal flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-brand-text">Emergency Evacuation Shelters</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    East (500) & West (400) load balanced
                  </div>
                </div>
              </div>
              {getStatusBadge(health.shelters.status)}
            </div>

            {/* Power Grid */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-brand-text">Municipal Power Substation</div>
                  <div className="text-[11px] text-slate-500 font-mono">Grid active; generator backups verified</div>
                </div>
              </div>
              {getStatusBadge(health.power_infrastructure.status)}
            </div>

            {/* Telecoms */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-brand-text">Communications & Siren Network</div>
                  <div className="text-[11px] text-slate-500 font-mono">Cellular 0% • VHF Radio Channel 14 Active</div>
                </div>
              </div>
              {getStatusBadge(health.communication_networks.status)}
            </div>
          </div>
        </div>

        {/* D. Recent Compiler Activity Terminal */}
        <div className="flex flex-col justify-between">
          <TerminalLog
            logs={data?.recent_activity || [
              { type: 'INFO', text: 'Emergency plan uploaded: Urban Flood Emergency Plan' },
              { type: 'SUCCESS', text: 'Document extraction completed — 14 infrastructure nodes recognized' },
              { type: 'WARNING', text: 'Critical dependency identified: North Bridge is single point of failure' },
              { type: 'ERROR', text: 'Alternative evacuation route required: North Bridge submerged' },
              { type: 'AUTO-FIX', text: 'Optimization completed: South Bridge bypass activated; Mercy Hospital reallocated' },
            ]}
            title="CRISISCOMPILER EVENT STREAM"
            maxHeight="max-h-80"
          />
        </div>
      </div>
    </div>
  );
};
