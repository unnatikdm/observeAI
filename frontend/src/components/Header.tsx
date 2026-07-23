import React from 'react';
import { Activity, ShieldAlert, Network, Zap, Cpu, FileText, BarChart3, RefreshCw, Sparkles, Brain, CpuIcon } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedScenario: string;
  onScenarioChange: (scenario: string) => void;
  loading: boolean;
  onRefresh: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedScenario,
  onScenarioChange,
  loading,
  onRefresh
}) => {
  const tabs = [
    { id: 'investigator', label: 'AI Incident Investigator', icon: ShieldAlert },
    { id: 'topology', label: 'Dynamic System Topology', icon: Network },
    { id: 'impact', label: 'Business Impact Intelligence', icon: Zap },
    { id: 'runbook', label: 'Adaptive Operational Runbook', icon: Cpu },
    { id: 'postmortem', label: 'Autonomous Postmortem', icon: FileText },
    { id: 'telemetry', label: 'Telemetry Explorer', icon: BarChart3 },
  ];

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md sticky top-0 z-50">
      {/* Live Telemetry Ticker Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800/50 py-1 px-4 text-[11px] font-mono text-slate-400 flex items-center justify-between overflow-hidden">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-cyan-400 font-bold uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3 h-3 text-cyan-400 animate-spin" />
            AI SRE Engine Active
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-300">
            OpenTelemetry Ingestion: <span className="text-emerald-400">1,250 RPS</span>
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-300">
            Memory Engine: <span className="text-purple-400">1,400+ Postmortems Indexed</span>
          </span>
        </div>
        <div className="hidden lg:flex items-center gap-4 text-[10px]">
          <span className="text-slate-400">Knowledge Graph Nodes: <strong className="text-cyan-300">6 Services</strong></span>
          <span className="text-slate-400">Correlation Engine: <strong className="text-emerald-400 font-semibold">Active (Logs↔Traces↔Metrics)</strong></span>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Logo Branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-white/10">
            <Brain className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-400 bg-clip-text text-transparent">
                ObserveAI
              </h1>
              <span className="text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-700/60 uppercase">
                Autonomous AI SRE
              </span>
            </div>
            <p className="text-xs text-slate-400">Continuous reasoning, topological diagnosis & adaptive runbooks</p>
          </div>
        </div>

        {/* Realtime Status & Scenario Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* SLA Performance Metrics Badge */}
          <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Live Reasoning
            </span>
            <span className="text-slate-700">|</span>
            <span className="text-cyan-400 font-mono font-medium">MTTD: 42s</span>
            <span className="text-slate-700">|</span>
            <span className="text-emerald-400 font-mono font-medium">MTTR: 6m</span>
          </div>

          {/* Failure Scenario Selector */}
          <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1 rounded-lg border border-slate-800">
            <label className="text-xs font-semibold text-slate-300">Failure Mode:</label>
            <select
              value={selectedScenario}
              onChange={(e) => onScenarioChange(e.target.value)}
              className="bg-slate-950 text-xs text-cyan-300 font-semibold border border-cyan-800/80 rounded-md px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer shadow-inner"
            >
              <option value="normal">✅ Scenario 1: Healthy Baseline</option>
              <option value="db_connection_exhaustion">🚨 Scenario 2: PostgreSQL Pool Exhaustion</option>
              <option value="memory_leak">🧠 Scenario 3: Auth Service Heap Memory Leak</option>
              <option value="cpu_spike">⚡ Scenario 4: CPU Saturation</option>
            </select>
          </div>

          {/* Refresh Action Button */}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white transition disabled:opacity-50 flex items-center gap-1.5 text-xs font-medium"
            title="Re-run AI Telemetry Analysis"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            <span className="hidden sm:inline">Analyze</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto no-scrollbar gap-1 border-t border-slate-900/80 pt-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition border-b-2 whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900/90 text-cyan-400 border-cyan-500 shadow-lg shadow-cyan-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
