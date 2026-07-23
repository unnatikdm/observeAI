"use client";

import { TrendingDown, Users, DollarSign, Activity, AlertCircle, BarChart3, PieChart } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from "recharts";

const data = [
  { time: '10:00', revenue: 4000, expected: 4100 },
  { time: '10:10', revenue: 3800, expected: 4200 },
  { time: '10:20', revenue: 3600, expected: 4300 },
  { time: '10:30', revenue: 3200, expected: 4400 },
  { time: '10:40', revenue: 1500, expected: 4500 }, // Incident starts
  { time: '10:50', revenue: 500, expected: 4600 },
];

export default function BusinessImpact() {
  return (
    <div className="h-full overflow-y-auto p-8 space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">Business Impact</h1>
          <p className="text-muted-foreground">Executive summary of current system performance</p>
        </div>
        <div className="flex items-center space-x-2 bg-rose-500/10 px-4 py-2 rounded-lg border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]">
          <AlertCircle className="h-5 w-5 text-rose-500" />
          <span className="text-sm font-bold text-rose-400">HIGH RISK DETECTED</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Estimated Revenue Loss", value: "$42,500", icon: DollarSign, color: "text-rose-400", trend: "+12% vs last hour" },
          { title: "Affected Users", value: "12,403", icon: Users, color: "text-amber-400", trend: "+5k in last 10m" },
          { title: "Failed Transactions", value: "8,291", icon: TrendingDown, color: "text-rose-500", trend: "32% failure rate" },
          { title: "Current SLA", value: "99.2%", icon: Activity, color: "text-blue-400", trend: "-0.7% drop" },
        ].map((kpi, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-white/20 transition-colors">
            <div className="absolute -right-4 -top-4 opacity-10 transform group-hover:scale-110 transition-transform duration-500">
              <kpi.icon className={`h-32 w-32 ${kpi.color}`} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
              </div>
              <h3 className="text-3xl font-bold text-white mb-2">{kpi.value}</h3>
              <p className="text-xs font-medium text-gray-400 bg-white/5 inline-flex px-2 py-1 rounded-md">{kpi.trend}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center">
            <BarChart3 className="mr-2 h-5 w-5 text-blue-400" />
            Revenue Impact (Real-time)
          </h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="expected" stroke="#3b82f6" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorExpected)" />
                <Area type="monotone" dataKey="revenue" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center">
            <PieChart className="mr-2 h-5 w-5 text-purple-400" />
            Affected Regions
          </h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'US-East', users: 8000 },
                { name: 'EU-West', users: 3200 },
                { name: 'AP-South', users: 1203 }
              ]} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.5)" fontSize={12} width={70} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Bar dataKey="users" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
