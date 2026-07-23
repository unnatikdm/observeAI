import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Cpu,
  Terminal,
  ArrowRight,
  Activity,
  Database,
  Layers,
  Search,
  Sparkles,
  GitBranch,
  History,
  Scale,
  FileCheck,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { InvestigationResult } from '../services/api';

interface IncidentInvestigatorProps {
  data: InvestigationResult | null;
  loading: boolean;
  onOpenRunbook: () => void;
  onOpenPostmortem: () => void;
}

export const IncidentInvestigator: React.FC<IncidentInvestigatorProps> = ({
  data,
  loading,
  onOpenRunbook,
  onOpenPostmortem
}) => {
  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] gap-4 glass-panel p-8 rounded-2xl">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin-slow"></div>
        </div>
        <div className="text-center space-y-1">
          <p className="text-base font-bold text-slate-200">Executing 6-Stage AI Reasoning Pipeline</p>
          <p className="text-xs font-mono text-cyan-400 animate-pulse">
            Ingesting Telemetry → Knowledge Graph → Evidence Ranking → Incident Memory Search...
          </p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const isHealthy = data.suspect_service === "None" || (data.confidence_score > 0.98 && data.root_cause.includes("No Active Incidents"));

  return (
    <div className="space-y-6">
      {/* Root Cause Banner */}
      <div className={`p-6 rounded-2xl glass-panel relative overflow-hidden ${isHealthy ? 'border-emerald-500/40 bg-emerald-950/10' : 'border-red-500/30 bg-red-950/10 shadow-2xl shadow-red-950/20'}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${isHealthy ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800 animate-pulse'}`}>
                {isHealthy ? 'System Operational' : 'Critical Root Cause Diagnosed'}
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
                ID: {data.incident_id}
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
                Timestamp: {new Date(data.timestamp).toLocaleTimeString()}
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {data.root_cause}
            </h2>

            <p className="text-slate-300 text-sm leading-relaxed bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 font-sans">
              <span className="text-cyan-400 font-bold">AI SRE Synthesis: </span>
              "{data.summary}"
            </p>
          </div>

          {/* Confidence Score Card */}
          <div className="flex flex-col items-center md:items-end justify-center gap-3 bg-slate-900/90 p-5 rounded-xl border border-slate-800 min-w-[240px] shadow-xl">
            <div className="text-center md:text-right">
              <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block">AI Confidence Score</span>
              <div className="text-4xl font-black text-cyan-400 font-mono tracking-tight">
                {Math.round(data.confidence_score * 100)}%
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">High Precision Multi-Modal Match</span>
            </div>

            {!isHealthy && (
              <div className="flex flex-col w-full gap-2 pt-1">
                <button
                  onClick={onOpenRunbook}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs transition shadow-lg shadow-cyan-500/20"
                >
                  <Cpu className="w-4 h-4" />
                  Adaptive Runbook
                </button>
                <button
                  onClick={onOpenPostmortem}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition"
                >
                  <Terminal className="w-4 h-4" />
                  SRE Postmortem
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6-Stage Transparent AI Reasoning Pipeline Visualizer */}
      {data.reasoning_pipeline && data.reasoning_pipeline.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl space-y-5 border border-cyan-900/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-cyan-400">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Transparent AI Reasoning Pipeline</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
              Pipeline Execution: 512ms Total
            </span>
          </div>

          {/* Stepper Pipeline Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {data.reasoning_pipeline.map((stage, idx) => {
              const isSelected = activeStageIndex === idx;
              return (
                <div
                  key={stage.stage_number}
                  onClick={() => setActiveStageIndex(isSelected ? null : idx)}
                  className={`p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-cyan-950/80 border-cyan-500 shadow-lg shadow-cyan-500/20'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="w-6 h-6 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-700/60 flex items-center justify-center text-xs font-bold font-mono">
                      {stage.stage_number}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">{stage.execution_time_ms}ms</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200 line-clamp-1">{stage.name}</h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{stage.description}</p>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-[10px] text-cyan-400 font-mono border-t border-slate-800/60">
                    <span>{stage.findings.length} findings</span>
                    {isSelected ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Expanded Stage Findings Box */}
          {activeStageIndex !== null && (
            <div className="p-4 rounded-xl bg-slate-950 border border-cyan-800/80 space-y-2 text-xs font-mono animate-fadeIn">
              <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-slate-800 pb-2">
                <span>Stage {data.reasoning_pipeline[activeStageIndex].stage_number}: {data.reasoning_pipeline[activeStageIndex].name}</span>
                <span className="text-slate-400 font-normal">{data.reasoning_pipeline[activeStageIndex].execution_time_ms}ms execution time</span>
              </div>
              <ul className="space-y-1.5 pt-1 text-slate-300">
                {data.reasoning_pipeline[activeStageIndex].findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Grid: Supporting Evidence Breakdown & Historical Incident Similarity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Correlated Evidence Ranking */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400">
              <Scale className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Evidence Ranking Engine Breakdown</h3>
            </div>
            <span className="text-xs text-slate-400">{data.supporting_evidence.length} Ranked Evidence Items</span>
          </div>

          <div className="space-y-3">
            {data.supporting_evidence.map((ev, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold font-mono uppercase ${
                      ev.type === 'LOG' ? 'bg-red-950 text-red-400 border border-red-900' :
                      ev.type === 'METRIC' ? 'bg-amber-950 text-amber-400 border border-amber-900' :
                      'bg-cyan-950 text-cyan-400 border border-cyan-900'
                    }`}>
                      {ev.type}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-200">{ev.source}</span>
                  </div>
                  <p className="text-xs text-slate-300 font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-900 leading-relaxed">
                    {ev.description}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0 justify-between md:justify-end border-t md:border-t-0 border-slate-800 pt-2 md:pt-0">
                  {ev.metric_value && (
                    <div className="text-xs font-mono text-cyan-300 bg-cyan-950/60 px-3 py-1.5 rounded-lg border border-cyan-800/60">
                      {ev.metric_value}
                    </div>
                  )}
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400 uppercase font-semibold">Evidence Weight</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">+{Math.round(ev.confidence_contribution * 100)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Historical Memory Match & ML Anomaly Score */}
        <div className="space-y-6">
          {/* Historical Incident Memory Match Card */}
          {data.historical_match && (
            <div className="glass-panel p-6 rounded-2xl space-y-4 border border-purple-900/50 bg-purple-950/10">
              <div className="flex items-center gap-2 text-purple-400">
                <History className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Incident Memory Similarity Search</h3>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-900/90 p-3.5 rounded-xl border border-purple-800/40 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono text-purple-300 font-bold">{data.historical_match.incident_id}</span>
                    <span className="text-xs font-mono font-extrabold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      {data.historical_match.similarity_percentage}% Similar
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-200">{data.historical_match.title}</h4>
                </div>

                <div className="text-xs space-y-1 text-slate-300 bg-slate-950/80 p-3 rounded-xl border border-slate-900">
                  <span className="text-slate-400 font-semibold block text-[11px]">Effective Historical Resolution:</span>
                  <p className="font-mono text-[11px] text-slate-300">{data.historical_match.effective_resolution}</p>
                </div>
              </div>
            </div>
          )}

          {/* ML Anomaly Engine Card */}
          <div className="glass-panel p-6 rounded-2xl space-y-4 border border-cyan-900/40">
            <div className="flex items-center gap-2 text-cyan-400">
              <Activity className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">ML Anomaly Engine Signals</h3>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400">Isolation Forest Score</span>
                <span className="text-sm font-mono font-extrabold text-cyan-400">
                  {data.ml_anomaly_analysis.score}
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-xs text-slate-400 font-semibold">Detected Anomaly Flags</span>
                <div className="space-y-1 pt-0.5">
                  {data.ml_anomaly_analysis.anomaly_types.map((atype, i) => (
                    <span key={i} className="block text-[11px] font-mono text-amber-300 bg-amber-950/50 px-2 py-1 rounded border border-amber-900/40">
                      • {atype}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-xs text-slate-400 font-semibold">Metric Z-Score Deviation</span>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {Object.entries(data.ml_anomaly_analysis.z_scores).map(([m, z]) => (
                    <div key={m} className="bg-slate-950 p-2 rounded-lg text-[11px] font-mono border border-slate-800 flex justify-between">
                      <span className="text-slate-400">{m.replace('_ms', '').replace('_percent', '')}</span>
                      <span className={z > 2.0 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                        +{z}σ
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
