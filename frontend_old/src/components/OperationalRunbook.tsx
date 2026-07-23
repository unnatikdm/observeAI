import React, { useState, useEffect } from 'react';
import { OperationalRunbook, fetchRunbook } from '../services/api';
import {
  Cpu,
  CheckSquare,
  Square,
  Clock,
  ShieldCheck,
  Copy,
  Check,
  RotateCcw,
  Cloud,
  Server,
  Layers,
  Sparkles,
  Play
} from 'lucide-react';

interface OperationalRunbookProps {
  runbook: OperationalRunbook | null;
  loading: boolean;
}

export const OperationalRunbookView: React.FC<OperationalRunbookProps> = ({ runbook: initialRunbook, loading: initialLoading }) => {
  const [currentRunbook, setCurrentRunbook] = useState<OperationalRunbook | null>(initialRunbook);
  const [loading, setLoading] = useState<boolean>(initialLoading);

  // Environment Parameter Selectors
  const [cloudProvider, setCloudProvider] = useState<string>('AWS');
  const [infrastructure, setInfrastructure] = useState<string>('Kubernetes');
  const [containerPlatform, setContainerPlatform] = useState<string>('EKS');

  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  useEffect(() => {
    setCurrentRunbook(initialRunbook);
  }, [initialRunbook]);

  const handleParamChange = async (cloud: string, infra: string, container: string) => {
    setCloudProvider(cloud);
    setInfrastructure(infra);
    setContainerPlatform(container);

    if (currentRunbook) {
      setLoading(true);
      try {
        const updated = await fetchRunbook(
          currentRunbook.target_service ? undefined : undefined,
          infra,
          cloud,
          container
        );
        setCurrentRunbook(updated);
      } catch (e) {
        console.error('Error updating runbook params:', e);
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading && !currentRunbook) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] gap-4 glass-panel p-8 rounded-2xl">
        <div className="w-12 h-12 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin"></div>
        <p className="text-sm font-mono text-cyan-400 animate-pulse">Synthesizing Adaptive Operational Runbook...</p>
      </div>
    );
  }

  if (!currentRunbook) return null;

  const toggleCheck = (stepNumber: number) => {
    setCompletedSteps(prev => ({ ...prev, [stepNumber]: !prev[stepNumber] }));
  };

  const copyToClipboard = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Adaptive Environment Controls */}
      <div className="glass-panel p-6 rounded-2xl space-y-4 border-l-4 border-l-cyan-500 border-cyan-900/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-3 py-1 rounded text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                Runbook ID: {currentRunbook.runbook_id}
              </span>
              <span className="text-xs font-mono text-slate-400">Target: {currentRunbook.target_service}</span>
              <span className="text-xs font-mono text-purple-400 bg-purple-950 px-2 py-0.5 rounded border border-purple-800">
                {currentRunbook.severity}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white">Adaptive AI Operational Runbook</h2>
            <p className="text-sm text-slate-300">
              <span className="text-cyan-400 font-semibold">Diagnosed Root Cause: </span>
              {currentRunbook.root_cause}
            </p>
          </div>

          {/* Key Stats */}
          <div className="flex items-center gap-4 bg-slate-900/90 p-4 rounded-xl border border-slate-800 shrink-0">
            <div>
              <span className="text-[10px] uppercase text-slate-400 font-bold block">Risk Assessment</span>
              <span className={`text-sm font-bold font-mono ${
                currentRunbook.risk_level === 'High' ? 'text-red-400' :
                currentRunbook.risk_level === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                {currentRunbook.risk_level} Risk
              </span>
            </div>
            <div className="w-px h-8 bg-slate-800"></div>
            <div>
              <span className="text-[10px] uppercase text-slate-400 font-bold block">Est. Recovery Time</span>
              <span className="text-sm font-bold font-mono text-cyan-400 flex items-center gap-1">
                <Clock className="w-4 h-4 text-cyan-400" />
                {currentRunbook.estimated_recovery_time_mins} mins
              </span>
            </div>
            <div className="w-px h-8 bg-slate-800"></div>
            <div>
              <span className="text-[10px] uppercase text-slate-400 font-bold block">AI Confidence</span>
              <span className="text-sm font-bold font-mono text-emerald-400">
                {Math.round(currentRunbook.total_confidence * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Adaptive Infrastructure Parameter Toggles */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-slate-200">Adaptive Environment Parameters:</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap text-xs font-mono">
            {/* Cloud Provider Toggle */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
              <Cloud className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
              {['AWS', 'GCP', 'Azure'].map((c) => (
                <button
                  key={c}
                  onClick={() => handleParamChange(c, infrastructure, containerPlatform)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition ${
                    cloudProvider === c ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Infrastructure Toggle */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
              <Server className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
              {['Kubernetes', 'AWS ECS', 'BareMetal VM'].map((inf) => (
                <button
                  key={inf}
                  onClick={() => handleParamChange(cloudProvider, inf, containerPlatform)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition ${
                    infrastructure === inf ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {inf}
                </button>
              ))}
            </div>

            {/* Container Platform Toggle */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
              <Layers className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
              {['EKS', 'GKE', 'Docker'].map((plat) => (
                <button
                  key={plat}
                  onClick={() => handleParamChange(cloudProvider, infrastructure, plat)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition ${
                    containerPlatform === plat ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Adaptive Steps & Validation Strategy */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Step-by-Step Remediation Actions */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400">
              <Cpu className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Targeted Adaptive Recovery Steps</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {Object.values(completedSteps).filter(Boolean).length} / {currentRunbook.recovery_steps.length} Executed
            </span>
          </div>

          <div className="space-y-4">
            {currentRunbook.recovery_steps.map((step) => {
              const isDone = !!completedSteps[step.step_number];
              return (
                <div
                  key={step.step_number}
                  className={`p-5 rounded-xl border transition-all ${
                    isDone
                      ? 'bg-slate-900/40 border-emerald-900/50 opacity-75'
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleCheck(step.step_number)}
                        className="text-cyan-400 hover:text-cyan-300 transition"
                      >
                        {isDone ? (
                          <CheckSquare className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-500" />
                        )}
                      </button>
                      <div>
                        <span className="text-xs font-mono font-bold text-cyan-400 mr-2">STEP {step.step_number}</span>
                        <h4 className={`text-sm font-bold ${isDone ? 'line-through text-slate-400' : 'text-white'}`}>
                          {step.action}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        ⏱ {step.estimated_time_mins}m
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-extrabold ${
                        step.risk === 'HIGH' ? 'bg-red-950 text-red-400 border border-red-900' : 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                      }`}>
                        {step.risk} RISK
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 mb-3 ml-8 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Prerequisites */}
                  {step.prerequisites && step.prerequisites.length > 0 && (
                    <div className="ml-8 mb-3 text-[11px] font-mono text-slate-400 space-y-0.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-900">
                      <span className="text-cyan-400 font-bold block mb-1">Prerequisites:</span>
                      {step.prerequisites.map((p, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <span className="text-slate-500">•</span>
                          <span>{p}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Command block */}
                  {step.command && (
                    <div className="ml-8 relative group mb-3">
                      <pre className="bg-slate-950 p-3.5 rounded-lg border border-slate-900 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed">
                        {step.command}
                      </pre>
                      <button
                        onClick={() => copyToClipboard(step.command!)}
                        className="absolute right-2 top-2 p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition"
                        title="Copy Command"
                      >
                        {copiedCmd === step.command ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}

                  {/* Validation check */}
                  {step.validation_check && (
                    <div className="ml-8 text-[11px] font-mono text-emerald-400 bg-emerald-950/30 p-2.5 rounded-lg border border-emerald-900/40 flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Validation Check: {step.validation_check}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar: Validation & Rollback Checklist */}
        <div className="space-y-6">
          {/* Validation Checklist */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Validation Checklist</h3>
            </div>

            <div className="space-y-2.5">
              {currentRunbook.validation_checklist.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-300 bg-slate-900/80 p-3 rounded-xl border border-slate-800 font-mono">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rollback Strategy */}
          <div className="glass-panel p-6 rounded-2xl space-y-4 border border-amber-900/40">
            <div className="flex items-center gap-2 text-amber-400">
              <RotateCcw className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Rollback Strategy</h3>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950 p-3.5 rounded-xl border border-slate-900 font-mono leading-relaxed">
              {currentRunbook.rollback_strategy}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
