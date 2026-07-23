"use client";

import { useEffect, useState } from "react";
import ReactFlow, { Background, Controls, Node, Edge, MarkerType } from "reactflow";
import "reactflow/dist/style.css";
import { Server, Database, Cloud } from "lucide-react";

export default function TopologyGraph() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  useEffect(() => {
    // Fetch initial graph
    fetch("/api/v1/graph")
      .then((res) => res.json())
      .then((data) => {
        if (!data || !data.nodes) return;
        
        const newNodes: Node[] = data.nodes.map((n: any, idx: number) => ({
          id: n.id,
          position: { x: 250 * (idx % 3), y: 150 * Math.floor(idx / 3) },
          data: { label: n.label, type: n.type },
          type: "custom",
        }));

        const newEdges: Edge[] = data.edges.map((e: any, idx: number) => ({
          id: `e-${idx}`,
          source: e.source,
          target: e.target,
          animated: true,
          style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(255,255,255,0.4)' },
        }));

        setNodes(newNodes);
        setEdges(newEdges);
      })
      .catch(console.error);
  }, []);

  const CustomNode = ({ data }: any) => {
    return (
      <div className="px-4 py-3 shadow-xl rounded-xl bg-card/80 backdrop-blur-md border border-white/10 flex items-center space-x-3 transition-transform hover:scale-105 min-w-[180px]">
        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
          {data.type === "db" ? <Database className="h-5 w-5 text-primary" /> : <Server className="h-5 w-5 text-primary" />}
        </div>
        <div>
          <div className="text-sm font-bold text-white">{data.label}</div>
          <div className="text-xs text-emerald-400 mt-0.5 flex items-center">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse-slow"></span>
            Healthy
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={{ custom: CustomNode }}
        fitView
        className="bg-transparent"
      >
        <Background color="rgba(255,255,255,0.05)" gap={20} size={1} />
        <Controls className="bg-card/50 backdrop-blur-md border border-white/10 rounded-lg overflow-hidden fill-white" />
      </ReactFlow>
    </div>
  );
}
