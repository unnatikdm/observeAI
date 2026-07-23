"use client";

import { Activity, ShieldAlert, CheckCircle, Clock } from "lucide-react";
import TopologyGraph from "@/components/TopologyGraph";
import LiveTelemetryChart from "@/components/LiveTelemetryChart";

export default function Dashboard() {
  return (
    <div className="p-8 space-y-6 h-full flex flex-col overflow-y-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">System Overview</h1>
          <p className="text-muted-foreground">Autonomous AI monitoring and telemetry analysis</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "AI Health Score", value: "98.5%", icon: Activity, color: "text-emerald-400", bg: "bg-emerald-400/10" },
          { title: "Active Incidents", value: "0", icon: ShieldAlert, color: "text-blue-400", bg: "bg-blue-400/10" },
          { title: "Services Online", value: "8 / 8", icon: CheckCircle, color: "text-purple-400", bg: "bg-purple-400/10" },
          { title: "MTTR", value: "4.2m", icon: Clock, color: "text-amber-400", bg: "bg-amber-400/10" },
        ].map((kpi, i) => (
          <div key={i} className="glass-panel p-6 flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${kpi.bg}`}>
              <kpi.icon className={`h-6 w-6 ${kpi.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
              <h3 className="text-2xl font-bold text-white mt-1">{kpi.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        <div className="lg:col-span-2 glass-panel rounded-2xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-white/5 bg-white/[0.02]">
            <h3 className="text-lg font-semibold text-white">Service Topology</h3>
          </div>
          <div className="flex-1 bg-black/20">
            <TopologyGraph />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-4">Recent AI Investigations</h3>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium text-rose-400">DB Connection Drop</span>
                  <span className="text-xs text-muted-foreground">10m ago</span>
                </div>
                <p className="text-sm text-gray-300 line-clamp-2">AI automatically correlated a CPU spike on the payment service to exhausted connection pools in postgres...</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-semibold text-white mb-6">Global Latency</h3>
          <LiveTelemetryChart type="latency" />
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-semibold text-white mb-6">System Throughput</h3>
          <LiveTelemetryChart type="throughput" />
        </div>
      </div>
    </div>
  );
}
