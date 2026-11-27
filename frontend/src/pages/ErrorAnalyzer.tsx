import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  Cpu,
  CheckCircle2,
  Filter,
  ArrowRight,
  ExternalLink,
  Code2,
  Terminal,
  Bug,
  HelpCircle,
  Sparkles,
  AlertOctagon
} from 'lucide-react';
import { api } from '../services/api';
import { DiagnosticsResponse, DiagnosticItem } from '../types';

interface ErrorAnalyzerProps {
  simulationRunId: number | null;
  onNavigate: (page: string) => void;
  onSelectNodeInGraph?: (nodeId: string) => void;
}

export const ErrorAnalyzer: React.FC<ErrorAnalyzerProps> = ({
  simulationRunId,
  onNavigate,
  onSelectNodeInGraph,
}) => {
  const [diagnosticsData, setDiagnosticsData] = useState<DiagnosticsResponse | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadDiagnostics();
  }, [simulationRunId]);

  const loadDiagnostics = async () => {
    setIsLoading(true);
    try {
      // If no simulation run yet, use default run 1 or fetch latest
      const runIdToFetch = simulationRunId || 1;
      const data = await api.getDiagnostics(runIdToFetch, filterSeverity);
      setDiagnosticsData(data);
    } catch (err: any) {
      console.error('Failed to load diagnostics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDiagnostics = (diagnosticsData?.diagnostics || []).filter((d) => {
    if (filterSeverity === 'ALL') return true;
    return d.severity === filterSeverity;
  });

  const getSeverityBadge = (sev: string) => {
    switch (sev.toUpperCase()) {
      case 'CRITICAL':
        return (
          <span className="flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300">
            <AlertOctagon className="w-3.5 h-3.5 text-brand-red" />
            CRITICAL
          </span>
        );
      case 'HIGH':
        return (
          <span className="flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 text-brand-amber" />
            HIGH
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-300">
            MEDIUM
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
            LOW
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-rose-100 text-brand-red font-mono text-xs font-semibold mb-1">
            <Bug className="w-3.5 h-3.5" />
            <span>MODULE 5 • COMPILER DIAGNOSTICS</span>
          </div>
          <h1 className="text-2xl font-black text-brand-text">Compiler Diagnostics</h1>
          <p className="text-sm text-slate-500">
            IDE-style error inspection synthesizing simulation bottlenecks, cut vertices, and single-point-of-failure vulnerabilities.
          </p>
        </div>

        {/* Shortcut to Optimization Engine */}
        <button
          onClick={() => onNavigate('optimization')}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-700 text-white font-bold text-xs font-mono transition-all shadow-md shadow-brand-blue/20"
        >
          <Sparkles className="w-4 h-4" />
          <span>RUN OR-TOOLS AUTO-FIX</span>
        </button>
      </div>

      {/* Diagnostics Summary Header Bar */}
      <div className="bg-slate-950 rounded-2xl p-4 md:p-5 text-white border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400">TOTAL ERRORS:</span>
            <span className="text-lg font-black text-white">{diagnosticsData?.total_errors || 5}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-rose-400 font-bold">CRITICAL:</span>
            <span className="text-lg font-black text-rose-400">{diagnosticsData?.critical_count || 3}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-amber-400 font-bold">HIGH / WARNINGS:</span>
            <span className="text-lg font-black text-amber-400">
              {(diagnosticsData?.high_count || 1) + (diagnosticsData?.medium_count || 1)}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-emerald-400 font-bold">AUTO-FIX AVAILABLE:</span>
            <span className="text-lg font-black text-emerald-400">{diagnosticsData?.auto_fix_available_count || 4}</span>
          </div>
        </div>

        {/* Severity Filter Tabs */}
        <div className="flex items-center bg-slate-900 rounded-xl p-1 border border-slate-800">
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition-all ${
                filterSeverity === sev
                  ? 'bg-brand-blue text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Diagnostics Error List Deck */}
      <div className="space-y-4">
        {filteredDiagnostics.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
            <CheckCircle2 className="w-10 h-10 text-brand-teal mx-auto mb-2" />
            <div className="text-sm font-bold text-brand-text">No Errors Found in Filter</div>
            <p className="text-xs text-slate-400 mt-1">Change filter selection to view all diagnostic findings.</p>
          </div>
        ) : (
          filteredDiagnostics.map((diag, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-xs hover:border-slate-300 hover:shadow-md transition-all space-y-4 font-sans"
            >
              {/* Header: Error Code, Title, Severity */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-3">
                  <span className="font-mono font-black text-sm px-2.5 py-1 rounded bg-slate-900 text-rose-400 border border-slate-800">
                    &lt;{diag.error_code}&gt;
                  </span>
                  <h3 className="font-bold text-base text-brand-text leading-snug">{diag.title}</h3>
                </div>
                <div>{getSeverityBadge(diag.severity)}</div>
              </div>

              {/* Grid: Root Cause & Impact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 space-y-1">
                  <div className="font-bold text-slate-700 font-mono uppercase text-[10px]">Root Cause</div>
                  <p className="text-slate-600 leading-relaxed">{diag.root_cause}</p>
                </div>

                <div className="bg-rose-50/60 p-3.5 rounded-xl border border-rose-100 space-y-1">
                  <div className="font-bold text-rose-800 font-mono uppercase text-[10px]">Impact on Plan</div>
                  <p className="text-rose-900 leading-relaxed">{diag.impact}</p>
                </div>
              </div>

              {/* Affected Infrastructure Tags & Suggested Correction */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-500 font-semibold">Affected Assets:</span>
                  {diag.affected_infrastructure.map((nid) => (
                    <span
                      key={nid}
                      onClick={() => onNavigate('graph')}
                      className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-blue-50 text-brand-blue border border-blue-200 cursor-pointer hover:bg-blue-100 transition-colors"
                      title="Click to view in Infrastructure Graph"
                    >
                      {nid}
                    </span>
                  ))}
                </div>

                <div className="bg-emerald-50/80 p-3.5 rounded-xl border border-emerald-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-900 font-mono uppercase text-[10px] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Suggested Automated Correction (Auto-Fix Available)
                    </span>
                    {diag.auto_fix_available && (
                      <span className="text-[10px] font-mono bg-emerald-600 text-white font-bold px-2 py-0.5 rounded">
                        SOLVABLE VIA OR-TOOLS
                      </span>
                    )}
                  </div>
                  <p className="text-emerald-950 font-medium leading-relaxed">{diag.suggested_correction}</p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-mono">
                <button
                  onClick={() => onNavigate('graph')}
                  className="text-slate-500 hover:text-brand-blue flex items-center gap-1 font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Inspect in Graph
                </button>
                <button
                  onClick={() => onNavigate('optimization')}
                  className="text-brand-blue hover:text-blue-700 flex items-center gap-1 font-bold"
                >
                  Apply Auto-Fix <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
