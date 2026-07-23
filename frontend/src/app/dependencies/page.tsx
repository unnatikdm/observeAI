"use client";

import TopologyGraph from "@/components/TopologyGraph";

export default function DependencyIntelligence() {
  return (
    <div className="h-full w-full flex flex-col bg-background/50 relative">
      <div className="absolute top-6 left-8 z-10">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-1">Dependency Intelligence</h1>
        <p className="text-muted-foreground bg-background/80 backdrop-blur-sm px-3 py-1 rounded-md mt-2 inline-block shadow-sm">Real-time service topology and traffic propagation</p>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-8 right-8 z-10 glass-panel p-4 rounded-xl flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          <span className="text-sm font-medium text-gray-300">Healthy</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
          <span className="text-sm font-medium text-gray-300">Degraded</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-3 w-3 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
          <span className="text-sm font-medium text-gray-300">Critical</span>
        </div>
      </div>

      <div className="flex-1 w-full h-full">
        <TopologyGraph />
      </div>
    </div>
  );
}
