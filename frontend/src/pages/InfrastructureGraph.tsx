import React, { useState, useEffect, useRef } from 'react';
import {
  Network,
  Search,
  Filter,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ShieldAlert,
  Info,
  Hospital,
  Building2,
  Compass,
  Radio,
  Zap,
  Activity,
  Layers,
  ArrowRight,
  Flame,
  CheckCircle2,
  AlertTriangle,
  X
} from 'lucide-react';
import { api } from '../services/api';
import { GraphResponse, NodeItem, EdgeItem, GraphMetrics } from '../types';

interface InfrastructureGraphProps {
  planId: number;
  onNavigate: (page: string) => void;
}

export const InfrastructureGraph: React.FC<InfrastructureGraphProps> = ({
  planId,
  onNavigate,
}) => {
  const [graphData, setGraphData] = useState<GraphResponse | null>(null);
  const [selectedNode, setSelectedNode] = useState<NodeItem | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [highlightArticulationOnly, setHighlightArticulationOnly] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Canvas zoom/pan state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    loadGraph();
  }, [planId]);

  const loadGraph = async () => {
    setIsLoading(true);
    try {
      const data = await api.getGraph(planId);
      setGraphData(data);
      // Select the first articulation point or critical node by default
      if (data.nodes.length > 0) {
        const crit = data.nodes.find(n => n.node_id === 'bridge_north') || data.nodes[0];
        setSelectedNode(crit);
      }
    } catch (err: any) {
      console.error('Error loading graph:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Node icon helper
  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'hospital':
        return <Hospital className="w-4 h-4 text-white" />;
      case 'shelter':
        return <Building2 className="w-4 h-4 text-white" />;
      case 'bridge':
      case 'road':
        return <Compass className="w-4 h-4 text-white" />;
      case 'communication_tower':
        return <Radio className="w-4 h-4 text-white" />;
      case 'power_station':
        return <Zap className="w-4 h-4 text-white" />;
      case 'control_center':
        return <Activity className="w-4 h-4 text-white" />;
      default:
        return <Network className="w-4 h-4 text-white" />;
    }
  };

  // Node color helper
  const getNodeColor = (node: NodeItem) => {
    if (node.status === 'failed') return '#DC3545'; // Error Red
    if (node.status === 'critical') return '#2563EB'; // Critical Blue
    if (node.status === 'warning') return '#F4A62A'; // Warning Amber
    return '#159B83'; // Operational Teal
  };

  // Handle pan
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Filtered nodes
  const nodes = graphData?.nodes || [];
  const edges = graphData?.edges || [];
  const metrics = graphData?.metrics;

  const filteredNodes = nodes.filter((n) => {
    const matchesFilter = filterType === 'all' || n.type === filterType;
    const matchesSearch =
      n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.node_id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesArticulation = !highlightArticulationOnly || (metrics?.articulation_points.includes(n.node_id));
    return matchesFilter && matchesSearch && matchesArticulation;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-blue-100 text-brand-blue font-mono text-xs font-semibold mb-1">
            <Network className="w-3.5 h-3.5" />
            <span>MODULE 3 • NETWORKX TOPOLOGICAL GRAPH</span>
          </div>
          <h1 className="text-2xl font-black text-brand-text">Infrastructure Dependency Graph</h1>
          <p className="text-sm text-slate-500">
            Interactive network showing bridges, hospitals, shelters, power, and telecommunication dependencies.
          </p>
        </div>

        {/* Global Articulation Warning Pill */}
        {metrics && metrics.articulation_points.length > 0 && (
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono">
            <ShieldAlert className="w-4 h-4 text-brand-red animate-pulse" />
            <span>
              <b>{metrics.articulation_points.length} Cut Vertices</b> (Single Points of Failure)
            </span>
          </div>
        )}
      </div>

      {/* Main Interactive Work Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[640px]">
        {/* Left 8 Cols: Interactive Network Canvas */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden relative flex flex-col shadow-xl">
          {/* Top Controls Toolbar */}
          <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center space-x-2 pointer-events-auto bg-slate-900/90 p-1.5 rounded-xl border border-slate-700 shadow-md">
              <Search className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
              <input
                type="text"
                placeholder="Search node or facility..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none text-xs text-white placeholder-slate-500 focus:outline-none w-36 md:w-48 font-mono"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2 pointer-events-auto">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-slate-900/90 text-white text-xs font-mono py-1.5 px-3 rounded-xl border border-slate-700 focus:outline-none shadow-md"
              >
                <option value="all">All Types ({nodes.length})</option>
                <option value="bridge">Bridges</option>
                <option value="hospital">Hospitals</option>
                <option value="shelter">Shelters</option>
                <option value="road">Highways & Roads</option>
                <option value="power_station">Power Substation</option>
                <option value="communication_tower">Telecom / Towers</option>
              </select>

              <button
                onClick={() => setHighlightArticulationOnly(!highlightArticulationOnly)}
                className={`text-xs font-mono py-1.5 px-3 rounded-xl border transition-all shadow-md ${
                  highlightArticulationOnly
                    ? 'bg-rose-900/80 border-rose-500 text-rose-200 font-bold'
                    : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                Cut Vertices Only
              </button>

              <div className="flex items-center bg-slate-900/90 rounded-xl border border-slate-700 overflow-hidden shadow-md">
                <button onClick={() => setZoom(z => Math.min(z + 0.15, 2.5))} className="p-2 text-slate-300 hover:text-white" title="Zoom in">
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setZoom(z => Math.max(z - 0.15, 0.5))} className="p-2 text-slate-300 hover:text-white" title="Zoom out">
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button onClick={resetView} className="p-2 text-slate-300 hover:text-white" title="Reset view">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Canvas SVG Area */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className="flex-1 w-full h-full cursor-grab active:cursor-grabbing relative overflow-hidden select-none"
          >
            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:32px_32px] opacity-40"></div>

            <svg
              className="w-full h-full absolute inset-0"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
              }}
            >
              {/* Edges */}
              {edges.map((edge, idx) => {
                const srcNode = nodes.find(n => n.node_id === edge.source);
                const tgtNode = nodes.find(n => n.node_id === edge.target);
                if (!srcNode?.coordinates || !tgtNode?.coordinates) return null;

                const isFailed = srcNode.status === 'failed' || tgtNode.status === 'failed';
                const isSelected = selectedNode && (selectedNode.node_id === edge.source || selectedNode.node_id === edge.target);

                return (
                  <g key={idx}>
                    <line
                      x1={srcNode.coordinates.x * 1.05 + 50}
                      y1={srcNode.coordinates.y * 1.05 + 60}
                      x2={tgtNode.coordinates.x * 1.05 + 50}
                      y2={tgtNode.coordinates.y * 1.05 + 60}
                      stroke={isFailed ? '#DC3545' : isSelected ? '#2563EB' : '#475569'}
                      strokeWidth={isSelected ? 3.5 : isFailed ? 2.5 : 2}
                      strokeDasharray={isFailed ? '4 4' : undefined}
                      opacity={isSelected ? 1 : 0.75}
                    />
                    {/* Distance label */}
                    <text
                      x={(srcNode.coordinates.x * 1.05 + tgtNode.coordinates.x * 1.05 + 100) / 2}
                      y={(srcNode.coordinates.y * 1.05 + tgtNode.coordinates.y * 1.05 + 120) / 2 - 4}
                      fill="#94A3B8"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      {edge.distance_km}km
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {filteredNodes.map((node) => {
                const x = (node.coordinates?.x || 100) * 1.05 + 50;
                const y = (node.coordinates?.y || 100) * 1.05 + 60;
                const isSelected = selectedNode?.node_id === node.node_id;
                const isArticulation = metrics?.articulation_points.includes(node.node_id);
                const color = getNodeColor(node);

                return (
                  <g
                    key={node.node_id}
                    transform={`translate(${x}, ${y})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNode(node);
                    }}
                    className="cursor-pointer group"
                  >
                    {/* Articulation warning halo */}
                    {isArticulation && (
                      <circle
                        r="24"
                        fill="none"
                        stroke="#DC3545"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                        className="animate-spin"
                        style={{ animationDuration: '6s' }}
                      />
                    )}

                    {/* Selection halo */}
                    {isSelected && (
                      <circle
                        r="22"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.5"
                        opacity="0.8"
                      />
                    )}

                    {/* Node Circle */}
                    <circle
                      r="16"
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="transition-transform group-hover:scale-110 shadow-md"
                    />

                    {/* Label */}
                    <text
                      y="30"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="Inter, sans-serif"
                      className="pointer-events-none drop-shadow"
                    >
                      {node.name}
                    </text>

                    {/* Status badge subtext */}
                    <text
                      y="42"
                      textAnchor="middle"
                      fill={node.status === 'failed' ? '#FCA5A5' : '#94A3B8'}
                      fontSize="8"
                      fontFamily="monospace"
                      className="pointer-events-none"
                    >
                      {node.status.toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Bottom Color Legend Bar */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 text-[11px] font-mono text-slate-300 flex flex-wrap items-center justify-between gap-3 z-10">
            <div className="flex items-center space-x-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#159B83]"></span> Operational
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F4A62A]"></span> Warning / Load
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC3545]"></span> Failed / Blocked
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]"></span> Critical Infrastructure
              </span>
            </div>
            <div className="text-slate-500">
              Drag to pan • Scroll to zoom • Click node to inspect
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Node Information Panel & Centrality Metrics */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 overflow-y-auto shadow-xs flex flex-col justify-between space-y-4">
          {selectedNode ? (
            <div className="space-y-4">
              {/* Header */}
              <div className="border-b border-slate-200 pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                    {selectedNode.type.replace('_', ' ')}
                  </span>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                      selectedNode.status === 'failed'
                        ? 'bg-rose-100 text-rose-800'
                        : selectedNode.status === 'warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {selectedNode.status}
                  </span>
                </div>
                <h3 className="text-lg font-black text-brand-text mt-1">{selectedNode.name}</h3>
                <div className="text-xs text-slate-400 font-mono">ID: {selectedNode.node_id}</div>
              </div>

              {/* Description */}
              {selectedNode.details?.description && (
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedNode.details.description}
                </p>
              )}

              {/* Operational Capacity Gauge */}
              <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-600">Rated Capacity</span>
                  <span className="font-bold text-slate-800">{selectedNode.capacity} Units</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-600">Current Load</span>
                  <span className="font-bold text-brand-blue">{selectedNode.current_load} Units</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden mt-1">
                  <div
                    className="h-full bg-brand-blue"
                    style={{
                      width: `${Math.min(100, selectedNode.capacity > 0 ? (selectedNode.current_load / selectedNode.capacity) * 100 : 0)}%`
                    }}
                  ></div>
                </div>
              </div>

              {/* NetworkX Graph Metrics for Selected Node */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                  NetworkX Centrality Indices
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-blue-50/60 p-2.5 rounded-lg border border-blue-100">
                    <div className="text-[10px] text-slate-500">Degree Centrality</div>
                    <div className="text-sm font-bold text-brand-blue">
                      {metrics?.degree_centrality[selectedNode.node_id] ?? '0.000'}
                    </div>
                  </div>
                  <div className="bg-blue-50/60 p-2.5 rounded-lg border border-blue-100">
                    <div className="text-[10px] text-slate-500">Betweenness Centrality</div>
                    <div className="text-sm font-bold text-brand-blue">
                      {metrics?.betweenness_centrality[selectedNode.node_id] ?? '0.000'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Articulation Cut Vertex Warning */}
              {metrics?.articulation_points.includes(selectedNode.node_id) && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-brand-red" />
                    <span>CRITICAL ARTICULATION POINT</span>
                  </div>
                  <p className="text-[11px] leading-tight text-rose-900">
                    NetworkX identified this node as a single topological cut vertex. Failure isolates connected downstream evacuation sectors.
                  </p>
                </div>
              )}

              {/* Connected Infrastructure Corridors */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                  Connected Corridors
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {edges
                    .filter(e => e.source === selectedNode.node_id || e.target === selectedNode.node_id)
                    .map((e, idx) => {
                      const peerId = e.source === selectedNode.node_id ? e.target : e.source;
                      const peer = nodes.find(n => n.node_id === peerId);
                      return (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-xs border border-slate-100">
                          <span className="font-semibold text-slate-700">{peer?.name || peerId}</span>
                          <span className="font-mono text-slate-500 text-[10px]">{e.distance_km} km</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6 space-y-2">
              <Network className="w-10 h-10 text-slate-300" />
              <div className="text-sm font-semibold">No Node Selected</div>
              <p className="text-xs text-slate-400">Click any node on the graph canvas to inspect its capacity and dependencies.</p>
            </div>
          )}

          {/* Quick Actions at Bottom */}
          <div className="pt-3 border-t border-slate-200 flex gap-2">
            <button
              onClick={() => onNavigate('simulator')}
              className="flex-1 py-2.5 px-3 rounded-xl bg-orange-600 text-white font-bold text-xs hover:bg-orange-700 transition-colors flex items-center justify-center gap-1"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Simulate Failure</span>
            </button>
            <button
              onClick={() => onNavigate('diagnostics')}
              className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 text-white font-bold text-xs hover:bg-slate-900 transition-colors flex items-center justify-center gap-1"
            >
              <span>View Errors</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
