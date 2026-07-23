import React, { useState } from 'react';
import { KnowledgeGraph, ServiceNode } from '../services/api';
import {
  Network,
  Server,
  Database,
  HardDrive,
  Cpu,
  Activity,
  AlertCircle,
  ArrowRight,
  X,
  Zap,
  ShieldAlert,
  Flame,
  Radio,
  Sparkles,
  Info
} from 'lucide-react';

interface DependencyGraphProps {
  graph: KnowledgeGraph | null;
  loading: boolean;
}

export const DependencyGraph: React.FC<DependencyGraphProps> = ({ graph, loading }) => {
  const [selectedNode, setSelectedNode] = useState<ServiceNode | null>(null);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] gap-4 glass-panel p-8 rounded-2xl">
        <div className="w-12 h-12 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin"></div>
        <p className="text-sm font-mono text-cyan-400 animate-pulse">Building Telemetry Knowledge Graph & Failure Propagation Map...</p>
      </div>
    );
  }

  if (!graph) return null;

  const getServiceIcon = (type: string) => {
    switch (type) {
      case 'database': return Database;
      case 'cache': return HardDrive;
      case 'gateway': return Network;
      default: return Server;
    }
  };

  const activePropagation = graph.active_propagation_paths && graph.active_propagation_paths.length > 0
    ? graph.active_propagation_paths[0]
    : [];

  return (
    <div className="space-y-6">
      {/* Top Topology Summary Banner */}
      <div className="glass-panel p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 border border-cyan-900/40">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-tr from-cyan-950 to-indigo-950 border border-cyan-700/60 text-cyan-400 shadow-md">
            <Network className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Dynamic System Topology Engine</h2>
              <span className="text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800">
                Continuous Calculation Active
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Continuously computing Health Score, Risk Score, Criticality, Blast Radius, and Failure Propagation.
            </p>
          </div>
        </div>

        {/* Failure Propagation Indicator */}
        {activePropagation.length > 0 && (
          <div className="flex items-center gap-2 bg-red-950/80 px-3 py-1.5 rounded-xl border border-red-800/80 text-xs font-mono text-red-300 animate-pulse">
            <Flame className="w-4 h-4 text-red-400" />
            <span>Active Failure Cascade: {activePropagation.join(' → ')}</span>
          </div>
        )}
      </div>

      {/* Main Interactive Graph Grid View */}
      <div className="relative glass-panel p-6 rounded-2xl min-h-[520px] border border-slate-800/90 flex flex-col justify-between overflow-hidden">
        {/* Animated Background Grid */}
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:20px_20px]"></div>

        {/* Nodes Grid Layout */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {graph.nodes.map((node) => {
            const Icon = getServiceIcon(node.type);
            const isRootCause = graph.root_cause_node_id === node.id;
            const isSelected = selectedNode?.id === node.id;
            const isPropagating = activePropagation.includes(node.id);

            return (
              <div
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`cursor-pointer transition-all duration-300 transform hover:-translate-y-1 p-5 rounded-2xl border relative flex flex-col justify-between space-y-4 ${
                  node.health === 'CRITICAL'
                    ? 'bg-red-950/70 border-red-500 shadow-xl shadow-red-500/20 ring-1 ring-red-500/50'
                    : node.health === 'DEGRADED'
                    ? 'bg-amber-950/70 border-amber-500/80 shadow-xl shadow-amber-500/20'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                } ${isSelected ? 'ring-2 ring-cyan-400 bg-slate-900' : ''}`}
              >
                {/* Node Top Badges */}
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider font-mono ${
                    node.criticality === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' :
                    node.criticality === 'HIGH' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                    'bg-cyan-950 text-cyan-400 border border-cyan-800'
                  }`}>
                    {node.criticality}
                  </span>

                  {isRootCause && (
                    <span className="bg-red-600 text-white text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded shadow animate-bounce">
                      Root Cause Node
                    </span>
                  )}

                  {isPropagating && !isRootCause && (
                    <span className="bg-amber-600/90 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded animate-pulse">
                      Propagating Failure
                    </span>
                  )}
                </div>

                {/* Node Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${
                      node.health === 'CRITICAL' ? 'bg-red-900/80 text-red-200' :
                      node.health === 'DEGRADED' ? 'bg-amber-900/80 text-amber-200' :
                      'bg-slate-800 text-cyan-400'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white">{node.name}</h3>
                      <span className="text-[11px] text-slate-400 uppercase font-mono">{node.service_importance}</span>
                    </div>
                  </div>
                </div>

                {/* Health & Risk Scores Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-400">Health Score</span>
                    <span className={`font-bold ${node.health_score < 40 ? 'text-red-400' : node.health_score < 75 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {node.health_score} / 100
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-500 ${node.health_score < 40 ? 'bg-red-500' : node.health_score < 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${node.health_score}%` }}
                    ></div>
                  </div>
                </div>

                {/* Calculated Risk & Blast Radius Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-800/80">
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-900">
                    <span className="text-[10px] text-slate-500 block">Risk Score</span>
                    <span className={`font-bold ${node.risk_score > 60 ? 'text-red-400' : 'text-slate-300'}`}>
                      {node.risk_score} / 100
                    </span>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-900">
                    <span className="text-[10px] text-slate-500 block">Blast Radius</span>
                    <span className={`font-bold ${node.blast_radius_percentage > 40 ? 'text-red-400' : 'text-slate-300'}`}>
                      {node.blast_radius_percentage}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Failure Propagation Path Visualizer Banner at bottom */}
        {activePropagation.length > 0 && (
          <div className="mt-8 pt-4 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono">
            <div className="flex items-center gap-2 text-slate-400">
              <Radio className="w-4 h-4 text-red-400 animate-ping" />
              <span className="font-bold text-slate-200">Failure Cascade Path:</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {activePropagation.map((svcId, i) => (
                <React.Fragment key={svcId}>
                  <span className={`px-3 py-1.5 rounded-lg border font-bold ${
                    i === 0 ? 'bg-red-950 text-red-300 border-red-800' : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`}>
                    {svcId} {i === 0 && '(Origin)'}
                  </span>
                  {i < activePropagation.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-red-500 shrink-0 animate-pulse" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Node Health Summary Modal Drawer */}
      {selectedNode && (
        <div className="glass-panel-glow p-6 rounded-2xl border border-cyan-500/60 space-y-5 animate-fadeIn bg-slate-950">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                selectedNode.health === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-slate-900 text-cyan-400 border border-slate-800'
              }`}>
                <Activity className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{selectedNode.name} — AI Health Assessment</h3>
                <span className="text-xs font-mono text-slate-400">{selectedNode.service_importance}</span>
              </div>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* AI Assessment Callout Box */}
          {selectedNode.ai_health_assessment && (
            <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-800/60 text-xs font-mono text-cyan-200 leading-relaxed flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-cyan-300 block mb-1">AI Diagnostic Assessment:</span>
                {selectedNode.ai_health_assessment}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Health, Risk & Blast Metrics */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Node Topology Metrics</h4>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Health Score</span>
                  <span className="text-lg font-bold text-cyan-400">{selectedNode.health_score} / 100</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Risk Score</span>
                  <span className="text-lg font-bold text-amber-400">{selectedNode.risk_score} / 100</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Blast Radius %</span>
                  <span className="text-lg font-bold text-red-400">{selectedNode.blast_radius_percentage}%</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Criticality</span>
                  <span className="text-lg font-bold text-slate-200">{selectedNode.criticality}</span>
                </div>
              </div>

              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pt-2">Affected Downstream Services ({selectedNode.blast_radius_services.length})</h4>
              <div className="flex flex-wrap gap-2">
                {selectedNode.blast_radius_services.length > 0 ? (
                  selectedNode.blast_radius_services.map((dep) => (
                    <span key={dep} className="text-xs font-mono px-3 py-1 bg-red-950/60 border border-red-900/60 rounded-lg text-red-300">
                      ⚠ {dep}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 font-mono">No downstream services impacted.</span>
                )}
              </div>
            </div>

            {/* Right Column: Error Logs & Recent Alerts */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Error Logs & Traces</h4>
              {selectedNode.top_error_logs.length > 0 ? (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {selectedNode.top_error_logs.map((log, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-red-300 font-mono leading-relaxed break-all">
                      {log}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 font-mono">No error logs detected for this node.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
