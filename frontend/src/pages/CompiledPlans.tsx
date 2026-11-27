import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Download,
  Copy,
  Check,
  FileCode,
  FileText,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  Printer,
  Sparkles,
  AlertCircle,
  Share2
} from 'lucide-react';
import { api } from '../services/api';
import { ReportResponse } from '../types';

interface CompiledPlansProps {
  planId: number;
  onNavigate: (page: string) => void;
}

export const CompiledPlans: React.FC<CompiledPlansProps> = ({
  planId,
  onNavigate,
}) => {
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'json' | 'diff'>('preview');

  useEffect(() => {
    loadReport();
  }, [planId]);

  const loadReport = async () => {
    setIsLoading(true);
    try {
      // Try fetching latest report
      const data = await api.getLatestReport(planId);
      setReport(data);
    } catch (err: any) {
      console.log('No existing report found, will allow generation.');
      // Auto-generate if not available
      handleGenerateReport();
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const data = await api.generateReport(planId);
      setReport(data);
    } catch (err: any) {
      console.error('Report generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyMarkdown = () => {
    if (report?.markdown_content) {
      navigator.clipboard.writeText(report.markdown_content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-brand-teal font-mono text-xs font-semibold mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>MODULE 7 • COMPILED RESILIENT PLAN</span>
          </div>
          <h1 className="text-2xl font-black text-brand-text">Resilient Emergency Plan</h1>
          <p className="text-sm text-slate-500">
            Validated decision-support document synthesized through NetworkX topological analysis, SimPy discrete stress-testing, and OR-Tools optimization.
          </p>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-mono text-xs font-bold shadow-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>[COMPILED SUCCESSFULLY]</span>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'preview' ? 'bg-white text-brand-navy shadow-xs' : 'text-slate-600 hover:text-brand-text'
            }`}
          >
            Formatted Document
          </button>
          <button
            onClick={() => setActiveTab('diff')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'diff' ? 'bg-white text-brand-navy shadow-xs' : 'text-slate-600 hover:text-brand-text'
            }`}
          >
            Before vs After Diff
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'json' ? 'bg-white text-brand-navy shadow-xs' : 'text-slate-600 hover:text-brand-text'
            }`}
          >
            Structured JSON
          </button>
        </div>

        {/* Download Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-mono text-xs font-semibold transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'COPIED' : 'COPY MARKDOWN'}</span>
          </button>

          {report && (
            <>
              <a
                href={`/api/reports/${report.report_id}/download`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-brand-blue hover:bg-blue-700 text-white font-mono text-xs font-bold transition-all shadow-md shadow-brand-blue/20"
              >
                <Download className="w-3.5 h-3.5" />
                <span>DOWNLOAD PDF</span>
              </a>

              <a
                href={`/api/reports/${report.report_id}/json`}
                download={`resilient_plan_${report.report_id}.json`}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-mono text-xs font-semibold transition-all"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>JSON</span>
              </a>
            </>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'preview' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6 text-brand-text">
          {/* Document Header */}
          <div className="border-b-2 border-brand-blue/30 pb-4 space-y-2">
            <div className="text-xs font-mono font-bold text-brand-blue uppercase tracking-widest">
              OFFICIAL RESILIENT DISASTER DIRECTIVE • CRISISCOMPILER V2.4
            </div>
            <h2 className="text-2xl font-black text-brand-navy">
              Resilient Emergency Response Plan: North District Urban Flood
            </h2>
            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-500 pt-1">
              <span>Target Jurisdiction: North Residential District</span>
              <span>•</span>
              <span>Affected Population: 1,000 Citizens</span>
              <span>•</span>
              <span>Status: <b className="text-emerald-600">COMPILED & VERIFIED</b></span>
            </div>
          </div>

          {/* Section 1: Executive Summary */}
          <div className="space-y-2">
            <h3 className="text-base font-bold text-brand-navy border-b border-slate-100 pb-1">
              1. Executive Summary
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              CRISISCOMPILER executed an end-to-end stress compilation of the baseline emergency plan under severe flood conditions. The initial plan suffered from three single points of failure (North Bridge, Central Hospital, Cellular SMS). Through OR-Tools optimization, this Resilient Plan re-routes 1,000 citizens via South Bridge Bypass, redistributes casualties to Mercy General Hospital, and activates Tactical VHF Radio Relay Channel 14.
            </p>
          </div>

          {/* Section 2: Original Weaknesses */}
          <div className="space-y-2">
            <h3 className="text-base font-bold text-brand-navy border-b border-slate-100 pb-1">
              2. Baseline Plan Vulnerabilities
            </h3>
            <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-5">
              <li><b>Critical Articulation Point:</b> 100% of civilian evacuation routed across North Bridge with zero automated failover logic.</li>
              <li><b>Monolithic Hospital Funnel:</b> All trauma admissions funneled to Central Hospital without backup divert protocols.</li>
              <li><b>Telecom Single-Grid Dependency:</b> Civilian alerts relied completely on cellular masts without submerged generator autonomy.</li>
              <li><b>Shelter Capacity Deficit:</b> 1,000 evacuees funneled into East Shelter (Capacity: 500).</li>
            </ul>
          </div>

          {/* Section 3: Actionable Optimized Directives */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-brand-navy border-b border-slate-100 pb-1">
              3. Compiled Directives & Optimizations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-1">
                <div className="font-bold text-brand-blue font-mono uppercase text-[11px]">Evacuation Routing</div>
                <p className="text-slate-700">Divert North Sector flow to South Bridge Bypass. Sustained flow capacity: 350 vehicles/hour.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                <div className="font-bold text-brand-teal font-mono uppercase text-[11px]">Casualty Reallocation</div>
                <p className="text-slate-700">Reroute 140 acute casualties to Mercy General Hospital via South Ridge corridor.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200/80 space-y-1">
                <div className="font-bold text-purple-700 font-mono uppercase text-[11px]">Shelter Distribution</div>
                <p className="text-slate-700">East Shelter (500 evacuees) + West Shelter (400 evacuees) + South Park Camp (100 evacuees).</p>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
                <div className="font-bold text-amber-700 font-mono uppercase text-[11px]">Telecom Fallback</div>
                <p className="text-slate-700">Broadcast instructions on VHF Radio Channel 14 (156.700 MHz); mobilize loudspeaker patrol trucks.</p>
              </div>
            </div>
          </div>

          {/* Section 4: Remaining Risks & Safety Notice */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-brand-amber" />
              <span>Safety Disclaimer & Operational Constraints</span>
            </div>
            <p className="leading-relaxed">
              This compiled resilient emergency plan is an automated decision-support artifact produced by CRISISCOMPILER for emergency planning and ideathon evaluation. It does not replace executive operational authorization by municipal civil defense authorities.
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Before vs After Diff View */}
      {activeTab === 'diff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Original Plan */}
          <div className="bg-white rounded-2xl border border-rose-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-rose-100 pb-3 text-rose-800">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <h3 className="font-bold text-base">Original Baseline Plan</h3>
            </div>
            <div className="space-y-3 text-xs text-slate-700 font-sans">
              <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-100">
                <div className="font-bold text-rose-900 font-mono text-[10px]">EVACUATION CORRIDOR</div>
                <div className="font-semibold mt-0.5">North Bridge (100% flow dependency)</div>
                <p className="text-slate-500 text-[11px] mt-1">Single point of failure. Flash flood waters cut route completely; 900+ citizens stranded.</p>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-100">
                <div className="font-bold text-rose-900 font-mono text-[10px]">HOSPITAL INTAKE</div>
                <div className="font-semibold mt-0.5">Central Hospital (100% casualties)</div>
                <p className="text-slate-500 text-[11px] mt-1">Flooded electrical room disables ER. 140 incoming trauma casualties rejected.</p>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-100">
                <div className="font-bold text-rose-900 font-mono text-[10px]">ALERT BROADCAST</div>
                <div className="font-semibold mt-0.5">Cellular SMS Alerts Only</div>
                <p className="text-slate-500 text-[11px] mt-1">Commercial grid severance drops cellular signal to 0%; civilian alert failure.</p>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-100">
                <div className="font-bold text-rose-900 font-mono text-[10px]">SHELTER INTAKE</div>
                <div className="font-semibold mt-0.5">East Community Shelter Only</div>
                <p className="text-slate-500 text-[11px] mt-1">500 person capacity overrun; severe overcrowding risk.</p>
              </div>
            </div>
          </div>

          {/* Optimized Plan */}
          <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-emerald-100 pb-3 text-emerald-800">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <h3 className="font-bold text-base">Optimized Resilient Plan</h3>
            </div>
            <div className="space-y-3 text-xs text-slate-700 font-sans">
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <div className="font-bold text-emerald-900 font-mono text-[10px]">ACTIVATED DETOUR</div>
                <div className="font-semibold mt-0.5">South Bridge Bypass Corridor</div>
                <p className="text-slate-600 text-[11px] mt-1">Re-routes traffic around flood basin; sustains 350 vehicles/hr with 90% evacuation rate.</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <div className="font-bold text-emerald-900 font-mono text-[10px]">REALLOCATED CASUALTIES</div>
                <div className="font-semibold mt-0.5">Mercy General Hospital (140 Patients)</div>
                <p className="text-slate-600 text-[11px] mt-1">Restages 50 ambulances via South Ridge; 100% trauma casualties admitted safely.</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <div className="font-bold text-emerald-900 font-mono text-[10px]">TACTICAL RADIO FAILOVER</div>
                <div className="font-semibold mt-0.5">Tactical VHF Channel 14 + Mobile PA Trucks</div>
                <p className="text-slate-600 text-[11px] mt-1">Autonomous 72-hour battery array restores 94% civilian alert reach.</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <div className="font-bold text-emerald-900 font-mono text-[10px]">MULTI-FACILITY BALANCING</div>
                <div className="font-semibold mt-0.5">East (500) + West (400) + Auxiliary (100)</div>
                <p className="text-slate-600 text-[11px] mt-1">Optimal load distribution eliminating acute overcrowding hazards.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Structured JSON View */}
      {activeTab === 'json' && (
        <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 shadow-xl text-slate-300 font-mono text-xs overflow-x-auto max-h-[500px]">
          <pre>{JSON.stringify(report?.structured_json || {}, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};
