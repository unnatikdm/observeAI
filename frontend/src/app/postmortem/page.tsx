"use client";

import { FileText, Download, Share2, CheckCircle2, Clock } from "lucide-react";
import ReactMarkdown from 'react-markdown';

export default function Postmortem() {
  const markdownContent = `
## Incident Summary
On **July 23, 2026**, a database connection exhaustion incident caused the Payment Gateway to experience a 100% failure rate for approximately 12 minutes. ObserveAI automatically detected the anomaly, correlated it to the Postgres connection pool, and generated a runbook which the on-call engineer executed.

## Root Cause
The \`max_connections\` limit on the Postgres database was reached due to a sudden spike in traffic from a marketing campaign, combined with a bug in the payment service that failed to close idle connections promptly.

## Timeline
* **10:40 AM** - Traffic spike begins.
* **10:42 AM** - ObserveAI detects Latency > 5000ms.
* **10:43 AM** - AI correlates Latency to DB connection pool saturation.
* **10:44 AM** - Runbook generated and sent to on-call.
* **10:48 AM** - Engineer executes runbook (scale replicas & restart).
* **10:52 AM** - Services fully recovered.

## Action Items
1. **[High]** Implement connection pooling using PgBouncer.
2. **[Medium]** Fix the idle connection leak in the payment service.
3. **[Low]** Setup proactive alerting for connection pool at 80% capacity.
`;

  return (
    <div className="max-w-5xl mx-auto py-12 px-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <FileText className="h-8 w-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Incident Postmortem</h1>
            <p className="text-muted-foreground mt-1">INC-8924: Payment Gateway Outage</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm font-medium text-white transition-colors">
            <Share2 className="h-4 w-4 text-gray-400" />
            <span>Share</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primary/90 rounded-lg text-sm font-medium text-primary-foreground transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel p-8 rounded-2xl border-white/5">
            <div className="prose prose-invert max-w-none prose-headings:text-white prose-a:text-blue-400">
              <ReactMarkdown>{markdownContent}</ReactMarkdown>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border-white/5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Metadata</h3>
            <div className="space-y-4">
              <div>
                <span className="block text-xs text-muted-foreground mb-1">Status</span>
                <span className="inline-flex items-center px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="mr-1.5 h-3 w-3" /> Approved
                </span>
              </div>
              <div>
                <span className="block text-xs text-muted-foreground mb-1">Author</span>
                <span className="text-sm text-gray-200">ObserveAI (Autonomous)</span>
              </div>
              <div>
                <span className="block text-xs text-muted-foreground mb-1">Reviewer</span>
                <span className="text-sm text-gray-200">Sarah Jenkins (SRE Lead)</span>
              </div>
              <div>
                <span className="block text-xs text-muted-foreground mb-1">Duration</span>
                <span className="flex items-center text-sm text-gray-200">
                  <Clock className="mr-1.5 h-3 w-3 text-gray-400" /> 12 minutes
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
