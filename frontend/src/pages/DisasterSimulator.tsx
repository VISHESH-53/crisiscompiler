import React, { useState } from 'react';
import {
  Flame,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle2,
  Users,
  Ambulance,
  Building2,
  Radio,
  Clock,
  ShieldAlert,
  Loader2,
  ArrowRight,
  TrendingUp,
  Activity,
  Layers,
  BarChart3
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { api } from '../services/api';
import { SimulationRunResponse, FailureInjection } from '../types';

interface DisasterSimulatorProps {
  planId: number;
  onSimulationCompleted: (runId: number) => void;
  onNavigate: (page: string) => void;
}

export const DisasterSimulator: React.FC<DisasterSimulatorProps> = ({
  planId,
  onSimulationCompleted,
  onNavigate,
}) => {
  const [selectedScenario, setSelectedScenario] = useState<string>('Flood');
  const [population, setPopulation] = useState<number>(1000);
  const [ambulances, setAmbulances] = useState<number>(50);
  const [timeHorizon, setTimeHorizon] = useState<number>(180);

  // Failure Injection Toggles
  const [blockNorthBridge, setBlockNorthBridge] = useState<boolean>(true);
  const [disableCentralHospital, setDisableCentralHospital] = useState<boolean>(true);
  const [disableCellular, setDisableCellular] = useState<boolean>(true);
  const [disablePowerSubstation, setDisablePowerSubstation] = useState<boolean>(false);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<SimulationRunResponse | null>(null);

  const scenarioDescriptions: Record<string, string> = {
    Flood: 'Monsoon river overflow submerging North Bridge and flooding Central Hospital lower electrical rooms.',
    Earthquake: 'Seismic tremor rupturing Route 9 overpasses and triggering transformer arc failures.',
    Cyclone: 'Severe wind gale destroying cellular transmission masts and tearing shelter flashings.',
    'Urban Fire': 'Conflagration enveloping North residential perimeter and blocking primary access roads.',
    'Power Grid Failure': 'Cascading regional electrical blackout disabling cellular repeaters and triage pumps.',
    'Communication Network Failure': 'Core fiber severance causing 0% alert broadcast delivery.',
    Custom: 'Configurable multi-hazard failure injections with custom parameters.',
  };

  const handleScenarioChange = (scenario: string) => {
    setSelectedScenario(scenario);
    if (scenario === 'Flood') {
      setBlockNorthBridge(true);
      setDisableCentralHospital(true);
      setDisableCellular(true);
      setDisablePowerSubstation(false);
    } else if (scenario === 'Earthquake') {
      setBlockNorthBridge(true);
      setDisableCentralHospital(false);
      setDisableCellular(false);
      setDisablePowerSubstation(true);
    } else if (scenario === 'Power Grid Failure') {
      setBlockNorthBridge(false);
      setDisableCentralHospital(false);
      setDisableCellular(true);
      setDisablePowerSubstation(true);
    } else if (scenario === 'Communication Network Failure') {
      setBlockNorthBridge(false);
      setDisableCentralHospital(false);
      setDisableCellular(true);
      setDisablePowerSubstation(false);
    }
  };

  const handleExecuteSimulation = async () => {
    setIsRunning(true);
    const failures: FailureInjection[] = [];

    if (blockNorthBridge) {
      failures.push({
        node_id: 'bridge_north',
        failure_type: 'blocked',
        severity: 1.0,
        reason: 'Water levels exceeding safety threshold by 2.4 meters; impassable'
      });
    }
    if (disableCentralHospital) {
      failures.push({
        node_id: 'hosp_central',
        failure_type: 'unavailable',
        severity: 1.0,
        reason: 'Sub-level flooding and electrical failure; ER intake halted'
      });
    }
    if (disableCellular) {
      failures.push({
        node_id: 'comm_tower_north',
        failure_type: 'disabled',
        severity: 1.0,
        reason: 'Main grid power failure; cellular availability at 0%'
      });
    }
    if (disablePowerSubstation) {
      failures.push({
        node_id: 'power_substation_main',
        failure_type: 'disabled',
        severity: 1.0,
        reason: 'Transmission lines shorted by extreme weather'
      });
    }

    try {
      const res = await api.runSimulation({
        plan_id: planId,
        scenario_name: `${selectedScenario} Emergency Stress Test`,
        disaster_type: selectedScenario,
        evacuee_population: population,
        available_ambulances: ambulances,
        failures: failures,
        time_horizon_min: timeHorizon
      });
      setSimulationResult(res);
      onSimulationCompleted(res.run_id);
    } catch (err: any) {
      alert(`Simulation failed: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 font-mono text-xs font-semibold mb-1">
            <Flame className="w-3.5 h-3.5 text-orange-600" />
            <span>MODULE 4 • SIMPY DISCRETE-EVENT ENGINE</span>
          </div>
          <h1 className="text-2xl font-black text-brand-text">Disaster Stress Testing Laboratory</h1>
          <p className="text-sm text-slate-500">
            Inject concurrent infrastructure disruptions, model evacuation dynamics, and detect systemic cascading breakdowns.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-xs flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-brand-blue" />
          <span>SIMPY DISCRETE EVENT CLOCK</span>
        </div>
      </div>

      {/* Control Panel & Injection Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scenario Selection & Controls (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          {/* Scenario Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text uppercase font-mono tracking-wider">
              1. Select Disaster Scenario
            </label>
            <select
              value={selectedScenario}
              onChange={(e) => handleScenarioChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-blue"
            >
              <option value="Flood">Urban Flood Emergency (Signature)</option>
              <option value="Earthquake">Earthquake Shockwave</option>
              <option value="Cyclone">Tropical Cyclone</option>
              <option value="Urban Fire">Urban Conflagration</option>
              <option value="Power Grid Failure">Regional Power Blackout</option>
              <option value="Communication Network Failure">Cellular Core Outage</option>
              <option value="Custom">Custom Multi-Failure</option>
            </select>
            <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              {scenarioDescriptions[selectedScenario]}
            </p>
          </div>

          {/* Population & Resources Controls */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <label className="text-xs font-bold text-brand-text uppercase font-mono tracking-wider">
              2. Simulation Parameters
            </label>

            {/* Evacuee Population Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-600">Evacuee Population</span>
                <span className="font-bold text-brand-blue">{population} Citizens</span>
              </div>
              <input
                type="range"
                min="200"
                max="2500"
                step="50"
                value={population}
                onChange={(e) => setPopulation(Number(e.target.value))}
                className="w-full accent-brand-blue cursor-pointer"
              />
            </div>

            {/* Paramedic Ambulances */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-600">Available Ambulances</span>
                <span className="font-bold text-brand-navy">{ambulances} Units</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={ambulances}
                onChange={(e) => setAmbulances(Number(e.target.value))}
                className="w-full accent-brand-blue cursor-pointer"
              />
            </div>
          </div>

          {/* Failure Injection Checkbox Deck */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <label className="text-xs font-bold text-brand-text uppercase font-mono tracking-wider">
              3. Failure Injections
            </label>

            <div className="space-y-2">
              <label className="flex items-center space-x-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={blockNorthBridge}
                  onChange={(e) => setBlockNorthBridge(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-red focus:ring-brand-red accent-brand-red"
                />
                <div className="text-xs">
                  <div className="font-bold text-brand-text">Block North Bridge</div>
                  <div className="text-[10px] text-slate-500">Flash flood waters cut primary transit route</div>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disableCentralHospital}
                  onChange={(e) => setDisableCentralHospital(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-red focus:ring-brand-red accent-brand-red"
                />
                <div className="text-xs">
                  <div className="font-bold text-brand-text">Disable Central Hospital</div>
                  <div className="text-[10px] text-slate-500">ER electrical submersion; reject casualties</div>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disableCellular}
                  onChange={(e) => setDisableCellular(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-red focus:ring-brand-red accent-brand-red"
                />
                <div className="text-xs">
                  <div className="font-bold text-brand-text">Disable Cellular Network (0%)</div>
                  <div className="text-[10px] text-slate-500">Public SMS alert broadcasting down</div>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disablePowerSubstation}
                  onChange={(e) => setDisablePowerSubstation(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-red focus:ring-brand-red accent-brand-red"
                />
                <div className="text-xs">
                  <div className="font-bold text-brand-text">Disable Power Substation</div>
                  <div className="text-[10px] text-slate-500">Cascading outage to grid-connected masts</div>
                </div>
              </label>
            </div>
          </div>

          {/* Big Action Button */}
          <button
            onClick={handleExecuteSimulation}
            disabled={isRunning}
            className={`w-full py-3.5 px-4 rounded-xl font-bold font-mono text-sm tracking-wide text-white transition-all shadow-md flex items-center justify-center space-x-2 ${
              isRunning
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-600 to-rose-700 hover:from-orange-700 hover:to-rose-800 shadow-orange-600/30 hover:shadow-lg'
            }`}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>RUNNING SIMPY EVENT ENGINE...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>[ INITIATE DISASTER SIMULATION ]</span>
              </>
            )}
          </button>
        </div>

        {/* Simulation Outputs & Charts (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {simulationResult ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Measurable Metric Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <div className="text-[10px] font-mono font-bold uppercase text-slate-500">Stranded Evacuees</div>
                  <div className="text-2xl font-black text-brand-red mt-1">
                    {simulationResult.stranded_count}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    of {simulationResult.total_evacuees} Citizens Trapped
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <div className="text-[10px] font-mono font-bold uppercase text-slate-500">Unserved Casualties</div>
                  <div className="text-2xl font-black text-rose-600 mt-1">
                    {simulationResult.hospital_unserved}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">Trauma Admissions Rejected</div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <div className="text-[10px] font-mono font-bold uppercase text-slate-500">Telecom Availability</div>
                  <div className="text-2xl font-black text-brand-amber mt-1">
                    {simulationResult.comm_availability_pct}%
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">Civilian Alert Reach</div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <div className="text-[10px] font-mono font-bold uppercase text-slate-500">Evacuated Citizens</div>
                  <div className="text-2xl font-black text-brand-teal mt-1">
                    {simulationResult.evacuated_count}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">Reaching Safety Safely</div>
                </div>
              </div>

              {/* Time Series Chart: Evacuation Flow Dynamics */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-brand-text flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-brand-blue" />
                      Evacuation Dynamics Over Time (SimPy 180-min Horizon)
                    </h3>
                    <p className="text-xs text-slate-500">Cumulative citizens successfully evacuated vs. stranded at choke points.</p>
                  </div>
                  <span className="text-[10px] font-mono bg-blue-50 text-brand-blue px-2 py-0.5 rounded border border-blue-200">
                    TIME-SERIES SIMULATION
                  </span>
                </div>

                <div className="h-60 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={simulationResult.time_series_data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="time_min" unit="m" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      <Area
                        type="monotone"
                        dataKey="stranded"
                        name="Stranded Citizens"
                        stroke="#DC3545"
                        fill="#FEE2E2"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="evacuated"
                        name="Evacuated Citizens"
                        stroke="#159B83"
                        fill="#D1FAE5"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Hospital Capacity & Shelter Loads */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Hospital Admissions Chart */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-brand-text flex items-center gap-2">
                    <Ambulance className="w-4 h-4 text-rose-500" />
                    Hospital Intake vs. Unserved Casualties
                  </div>
                  <div className="h-44 pt-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { name: 'Admitted', count: simulationResult.hospital_intake, fill: '#159B83' },
                          { name: 'Unserved', count: simulationResult.hospital_unserved, fill: '#DC3545' },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" fontSize={11} stroke="#94a3b8" />
                        <YAxis fontSize={11} stroke="#94a3b8" />
                        <Tooltip />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Simulation Event Stream */}
                <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-xs flex flex-col justify-between font-mono text-xs text-slate-300">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <span className="font-bold text-slate-200 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-400" />
                      SIMULATION EVENT LOG
                    </span>
                    <span className="text-[10px] text-slate-400">{simulationResult.events.length} Events</span>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {simulationResult.events.map((ev, i) => (
                      <div key={i} className="text-[11px] leading-tight">
                        <span className="text-slate-500">[{ev.timestamp_min.toFixed(1)}m] </span>
                        <span
                          className={`font-bold ${
                            ev.severity === 'CRITICAL'
                              ? 'text-rose-400'
                              : ev.severity === 'HIGH'
                              ? 'text-amber-400'
                              : 'text-sky-400'
                          }`}
                        >
                          [{ev.event_type}]
                        </span>{' '}
                        <span className="text-slate-300">{ev.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Banner to Diagnostics & Optimizer */}
              <div className="bg-gradient-to-r from-slate-900 to-brand-navy p-5 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-rose-400 font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    <span>CRITICAL PLAN VULNERABILITIES DETECTED</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Original emergency plan cannot withstand these concurrent failures. Proceed to Compiler Diagnostics or trigger OR-Tools Auto-Fix.
                  </p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => onNavigate('diagnostics')}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs font-mono transition-colors"
                  >
                    View Diagnostics
                  </button>
                  <button
                    onClick={() => onNavigate('optimization')}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-600 text-white font-bold text-xs font-mono transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Generate Auto-Fix</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center space-y-3 h-full min-h-[460px]">
              <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-inner">
                <Flame className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-brand-text">SimPy Stress Testing Standby</h3>
              <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                Configure failure injections on the left deck and click <b>[ INITIATE DISASTER SIMULATION ]</b> to model civilian evacuation flows, hospital admissions, and cascading outages.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
