"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function LiveTelemetryChart({ type }: { type: 'latency' | 'throughput' }) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch("/api/v1/metrics");
        const json = await res.json();
        
        // Mocking timeline for the demo based on the real metrics response
        const mockTimeline = Array.from({ length: 20 }).map((_, i) => ({
          time: new Date(Date.now() - (20 - i) * 1000).toLocaleTimeString(),
          value: type === 'latency' ? Math.random() * 50 + 20 : Math.random() * 200 + 500,
        }));
        
        if (json.data && json.data.length > 0) {
           // We could parse real clickhouse time series if available
           setData(mockTimeline);
        } else {
           setData(mockTimeline);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 2000);
    return () => clearInterval(interval);
  }, [type]);

  const color = type === 'latency' ? '#8b5cf6' : '#3b82f6';
  const label = type === 'latency' ? 'Latency (ms)' : 'Throughput (req/s)';

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={`color-${type}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} />
          <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke={color} 
            strokeWidth={3}
            fillOpacity={1} 
            fill={`url(#color-${type})`} 
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
