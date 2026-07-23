"use client";

import { Bell, Search, Zap, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function TopNav() {
  const [scenario, setScenario] = useState("normal");
  const [loading, setLoading] = useState(false);

  const injectFault = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setScenario(val);
    if (val === "normal") return;

    setLoading(true);
    try {
      await fetch("/api/v1/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: val }),
      });
    } catch (err) {
      console.error(err);
    }
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <header className="h-16 flex-shrink-0 flex items-center justify-between px-6 border-b border-white/5 bg-background/50 backdrop-blur-md z-40 relative shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
      <div className="flex items-center flex-1">
        <div className="relative w-96 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search resources, metrics, traces..."
            className="w-full bg-black/20 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all placeholder:text-muted-foreground/50"
          />
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2 bg-black/20 border border-white/5 rounded-full px-4 py-1.5">
          <Zap className="h-4 w-4 text-amber-400" />
          <span className="text-sm font-medium text-muted-foreground">Scenario:</span>
          <select
            value={scenario}
            onChange={injectFault}
            disabled={loading}
            className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer disabled:opacity-50"
          >
            <option className="bg-background" value="normal">Normal Operations</option>
            <option className="bg-background" value="db_connection_exhaustion">DB Connection Exhaustion</option>
            <option className="bg-background" value="payment_gateway_timeout">Payment Gateway Timeout</option>
            <option className="bg-background" value="cpu_spike">CPU Spike</option>
          </select>
          {loading && <div className="h-3 w-3 rounded-full border-2 border-primary border-t-transparent animate-spin ml-2" />}
        </div>

        <div className="flex items-center space-x-3 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span className="text-sm font-bold text-emerald-400 tracking-wide">SYSTEM HEALTHY</span>
        </div>

        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full hover:bg-white/5">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_5px_rgba(244,63,94,0.8)]"></span>
        </button>

        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center shadow-lg cursor-pointer hover:opacity-90 transition-opacity border border-white/10">
          <span className="text-xs font-bold text-white">EM</span>
        </div>
      </div>
    </header>
  );
}
