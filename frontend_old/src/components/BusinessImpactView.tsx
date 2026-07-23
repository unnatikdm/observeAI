import React, { useState } from 'react';
import { BusinessImpact } from '../services/api';
import {
  Zap,
  Users,
  DollarSign,
  ShieldAlert,
  AlertTriangle,
  Clock,
  Briefcase,
  Terminal,
  TrendingDown,
  Sparkles,
  BarChart2,
  CheckCircle2
} from 'lucide-react';

interface BusinessImpactViewProps {
  impact: BusinessImpact | null;
  loading: boolean;
}

export const BusinessImpactView: React.FC<BusinessImpactViewProps> = ({ impact, loading }) => {
  const [roleView, setRoleView] = useState<'executive' | 'engineer'>('executive');

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] gap-4 glass-panel p-8 rounded-2xl">
        <div className="w-12 h-12 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin"></div>
        <p className="text-sm font-mono text-cyan-400 animate-pulse">Running AI Business Context Engine & SLA Exposure Analysis...</p>
      </div>
    );
  }

  if (!impact) return null;

  const isHealthy = impact.severity.includes("P4") || impact.severity.includes("Nominal");
  const roleData = impact.role_views;

  return (
    <div className="space-y-6">
      {/* Top Banner & Role View Switcher */}
      <div className={`p-6 rounded-2xl glass-panel relative overflow-hidden ${isHealthy ? 'border-emerald-500/40 bg-emerald-950/10' : 'border-red-500/40 bg-red-950/10'}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${isHealthy ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800 animate-pulse'}`}>
                {impact.severity}
              </span>
              <span className="text-xs font-mono text-slate-300 bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
                Priority: {impact.priority}
              </span>
            </div>

            <h2 className="text-2xl font-bold text-white">AI Business Context Engine</h2>
            <p className="text-xs text-slate-400">Translates technical failures into financial risk, customer experience impact, and SLA breach timelines.</p>
          </div>

          {/* Perspective Role Switcher Toggle */}
          <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 shrink-0">
            <button
              onClick={() => setRoleView('executive')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                roleView === 'executive'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Executive View
            </button>
            <button
              onClick={() => setRoleView('engineer')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                roleView === 'engineer'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-4 h-4" />
              Engineer View
            </button>
          </div>
        </div>

        {/* Selected Role Summary Callout */}
        <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800/80">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold mb-1 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>{roleView === 'executive' ? 'Executive Stakeholder Summary (Non-Technical)' : 'Engineering Operational Summary (Deep Technical)'}</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed font-sans">
            "{roleView === 'executive' ? roleData?.executive_summary : roleData?.engineer_summary}"
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Affected Users Card */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Affected Users</span>
            <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">
            {impact.affected_users_count.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400">Active customer checkout sessions experiencing dropouts</p>
        </div>

        {/* Revenue Loss Card */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Revenue at Risk Rate</span>
            <div className="p-2 rounded-xl bg-red-950 text-red-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-red-400 font-mono">
            ${impact.potential_revenue_loss_per_hour.toLocaleString()}<span className="text-xs text-slate-400">/hr</span>
          </div>
          <p className="text-[11px] text-slate-400">Estimated order loss velocity based on cart values</p>
        </div>

        {/* SLA Breach Timer Card */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">SLA Breach Window</span>
            <div className="p-2 rounded-xl bg-amber-950 text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {impact.sla_time_remaining_mins < 900 ? `${impact.sla_time_remaining_mins} mins remaining` : 'Nominal'}
          </div>
          <p className="text-[11px] text-slate-400">{impact.sla_breach_risk}</p>
        </div>

        {/* Priority Recommendation Card */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority Recommendation</span>
            <div className="p-2 rounded-xl bg-purple-950 text-purple-400">
              <Zap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-sm font-bold text-purple-300 font-mono">
            {impact.priority_recommendation}
          </div>
        </div>
      </div>

      {/* Role-Specific Metrics Breakdown */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 text-cyan-400">
          <BarChart2 className="w-5 h-5" />
          <h3 className="text-base font-bold text-white">
            {roleView === 'executive' ? 'Executive Financial & Trust Key Performance Indicators' : 'Engineer Deep Technical Telemetry Breakdown'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(roleView === 'executive' ? (roleData?.executive_key_metrics || {}) : (roleData?.engineer_key_metrics || {})).map(([k, v]) => (
            <div key={k} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-400 block">{k}</span>
              <span className="text-base font-extrabold text-cyan-300 font-mono">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Affected Customer Capabilities */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-bold text-white">Impacted Customer-Facing Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {impact.affected_features.map((feat, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <div>
                <span className="text-sm font-bold text-slate-200 block">{feat}</span>
                <span className="text-[10px] font-mono text-red-400 uppercase font-bold">STATUS: DEGRADED</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
