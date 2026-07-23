import React, { useState, useEffect } from 'react';
import { BarChart3, Terminal, Activity, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const TelemetryExplorer: React.FC = () => {
  const [metrics, setMetrics] = useState<any[]>([]);
  const [traces, setTraces] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resM, resT, resL] = await Promise.all([
        fetch('/api/v1/metrics').then(r => r.json()),
        fetch('/api/v1/traces').then(r => r.json()),
        fetch('/api/v1/logs').then(r => r.json())
      ]);
      setMetrics(resM);
      setTraces(resT);
      setLogs(resL);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compile chartData dynamically from fetched traces
  const getChartData = () => {
    if (!traces || traces.length === 0) {
      return [
        { time: new Date().toLocaleTimeString().slice(0, 5), gateway: 20, checkout: 35, payment: 45 }
      ];
    }
    
    const buckets: Record<string, { time: string, gateway: number, checkout: number, payment: number, g_count: number, c_count: number, p_count: number }> = {};
    
    // Process traces chronologically
    const sortedTraces = [...traces].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    
    sortedTraces.forEach(t => {
      // Get hour:minute:second or hour:minute format
      const timeStr = t.timestamp ? t.timestamp.slice(11, 16) : new Date().toLocaleTimeString().slice(0, 5);
      
      if (!buckets[timeStr]) {
        buckets[timeStr] = { time: timeStr, gateway: 0, checkout: 0, payment: 0, g_count: 0, c_count: 0, p_count: 0 };
      }
      
      const val = t.duration_ms || 0;
      if (t.service === 'api-gateway') {
        buckets[timeStr].gateway += val;
        buckets[timeStr].g_count += 1;
      } else if (t.service === 'checkout-service') {
        buckets[timeStr].checkout += val;
        buckets[timeStr].c_count += 1;
      } else if (t.service === 'payment-service') {
        buckets[timeStr].payment += val;
        buckets[timeStr].p_count += 1;
      }
    });
    
    const data = Object.values(buckets).map(b => ({
      time: b.time,
      gateway: b.g_count > 0 ? Math.round(b.gateway / b.g_count) : 0,
      checkout: b.c_count > 0 ? Math.round(b.checkout / b.c_count) : 0,
      payment: b.p_count > 0 ? Math.round(b.payment / b.p_count) : 0
    }));
    
    return data.length > 0 ? data.slice(-10) : [{ time: new Date().toLocaleTimeString().slice(0, 5), gateway: 20, checkout: 35, payment: 45 }];
  };
  
  const chartData = getChartData();

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-400">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Live Telemetry Explorer</h2>
            <p className="text-xs text-slate-400">OpenTelemetry metrics, SigNoz traces, and log stream correlation</p>
          </div>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          Refresh Stream
        </button>
      </div>

      {/* Latency Chart */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-bold text-white">Latency Surge Across Microservice Pipeline (ms)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorPayment" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorCheckout" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              <Area type="monotone" dataKey="payment" name="Payment Service" stroke="#ef4444" fillOpacity={1} fill="url(#colorPayment)" />
              <Area type="monotone" dataKey="checkout" name="Checkout Service" stroke="#f59e0b" fillOpacity={1} fill="url(#colorCheckout)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Traces & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traces */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Distributed Traces
          </h3>

          <div className="space-y-3">
            {traces.map((t, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 font-bold">{t.trace_id}</span>
                  <span className="text-red-400 bg-red-950 px-2 py-0.5 rounded">{t.status}</span>
                </div>
                <div className="text-slate-300">{t.service} → {t.operation}</div>
                <div className="text-slate-400 text-[11px] bg-slate-950 p-2 rounded">{t.span_details}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Logs */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            Ingested Error Log Stream
          </h3>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {logs.map((l, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-900 text-xs font-mono text-red-300 leading-relaxed break-all">
                <span className="text-slate-500 font-bold mr-2">[{l.service}]</span>
                {l.log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
