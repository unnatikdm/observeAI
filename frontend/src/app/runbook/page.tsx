"use client";

import { CheckSquare, Copy, ShieldAlert, Timer, TerminalSquare, AlertTriangle, ArrowRight, Activity } from "lucide-react";
import { useState } from "react";

export default function Runbook() {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeSnippet = `kubectl scale deployment payment-service --replicas=3
kubectl rollout restart deployment payment-service`;

  return (
    <div className="max-w-4xl mx-auto py-12 px-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
          <BookOpenIcon className="h-8 w-8 text-blue-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Auto-Generated Runbook</h1>
          <p className="text-muted-foreground mt-1">Incident: DB Connection Exhaustion - Payment Service</p>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl mb-8 flex items-center justify-between border-rose-500/20">
        <div className="flex items-center space-x-4">
          <ShieldAlert className="h-8 w-8 text-rose-500" />
          <div>
            <h3 className="font-semibold text-white">Critical Incident Detected</h3>
            <p className="text-sm text-gray-400">Payment API latency has spiked &gt; 5000ms. Potential revenue impact.</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 bg-rose-500/10 px-4 py-2 rounded-lg border border-rose-500/20">
          <Timer className="h-5 w-5 text-rose-400" />
          <span className="text-sm font-bold text-rose-400">TTR Target: &lt;15m</span>
        </div>
      </div>

      <div className="space-y-8">
        {/* Step 1 */}
        <div className="relative pl-10 border-l border-white/10 ml-4">
          <div className="absolute -left-[17px] top-0 h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            1
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Increase Connection Pool Size</h3>
          <p className="text-gray-400 mb-4 leading-relaxed">
            The PostgreSQL database is rejecting connections from the payment service due to `max_connections` being reached.
            We need to increase the available replicas or adjust the PgBouncer configuration.
          </p>
          
          <div className="bg-black/50 border border-white/5 rounded-xl overflow-hidden relative group">
            <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/5">
              <div className="flex items-center space-x-2 text-sm text-gray-400 font-medium">
                <TerminalSquare className="h-4 w-4" />
                <span>bash</span>
              </div>
              <button 
                onClick={() => copyToClipboard(codeSnippet)}
                className="flex items-center space-x-1.5 text-xs font-medium text-gray-400 hover:text-white transition-colors"
              >
                {copied ? <CheckSquare className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <pre className="p-4 text-sm text-blue-300 font-mono overflow-x-auto">
              {codeSnippet}
            </pre>
          </div>
        </div>

        {/* Step 2 */}
        <div className="relative pl-10 border-l border-white/10 ml-4 pb-8">
          <div className="absolute -left-[17px] top-0 h-8 w-8 rounded-full bg-background border-2 border-white/20 flex items-center justify-center font-bold text-gray-400">
            2
          </div>
          <h3 className="text-xl font-bold text-gray-300 mb-2">Verify Service Health</h3>
          <p className="text-gray-400 mb-4 leading-relaxed">
            After scaling the pods, verify that the active connections drop and latency returns to &lt;200ms.
          </p>
          
          <div className="glass-panel p-4 rounded-xl flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer">
            <div className="flex items-center space-x-3">
              <Activity className="h-5 w-5 text-emerald-400" />
              <span className="font-medium text-white">Check Live Telemetry</span>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-500" />
          </div>
        </div>

        {/* Rollback */}
        <div className="relative pl-10 ml-4">
          <div className="absolute -left-[17px] top-0 h-8 w-8 rounded-full bg-background border-2 border-amber-500/50 flex items-center justify-center">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <h3 className="text-xl font-bold text-amber-400 mb-2">Rollback Procedure</h3>
          <p className="text-gray-400 mb-4 leading-relaxed">
            If the system becomes unstable after scaling, immediately revert to the previous deployment state.
          </p>
          <div className="bg-black/50 border border-white/5 rounded-xl p-4 font-mono text-sm text-amber-300/70">
            kubectl rollout undo deployment payment-service
          </div>
        </div>
      </div>
    </div>
  );
}

// Inline Icon to avoid extra imports
function BookOpenIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  )
}
