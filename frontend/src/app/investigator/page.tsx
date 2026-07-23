"use client";

import { useState } from "react";
import { Send, Bot, User, BrainCircuit, Activity, Database, Server } from "lucide-react";
import ReactMarkdown from 'react-markdown';

export default function AIInvestigator() {
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: 'ai', content: 'System is currently operating normally. Would you like me to run a deep diagnostic scan?' }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [evidence, setEvidence] = useState<any[]>([]);

  const handleInvestigate = async () => {
    if (!input) return;
    const q = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: q }]);
    setLoading(true);

    try {
      const res = await fetch("/api/v1/investigate", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incident_id: "test", query: q })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'ai', content: data.analysis || "Analysis complete." }]);
      
      if (data.correlations) {
        setEvidence(data.correlations.metrics || []);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', content: 'Failed to contact AI Reasoning Engine.' }]);
    }
    setLoading(false);
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left Panel: History */}
      <div className="w-64 border-r border-white/5 bg-background/50 flex flex-col hidden lg:flex">
        <div className="p-4 border-b border-white/5">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recent Investigations</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {["DB Connection Exhaustion", "High CPU on Payment API", "Redis Latency Spike"].map((item, i) => (
            <button key={i} className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors truncate">
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Middle: AI Workspace */}
      <div className="flex-1 flex flex-col relative bg-gradient-to-b from-background to-background/50">
        <div className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth">
          {messages.map((m, i) => (
            <div key={i} className={`flex space-x-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'ai' && (
                <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                  <BrainCircuit className="h-5 w-5 text-blue-400" />
                </div>
              )}
              <div className={`max-w-[80%] rounded-2xl p-6 ${
                m.role === 'user' 
                  ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                  : 'glass-panel rounded-tl-sm text-gray-200'
              }`}>
                {m.role === 'ai' ? (
                  <div className="prose prose-invert prose-blue max-w-none prose-sm sm:prose-base">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="text-[15px] leading-relaxed">{m.content}</div>
                )}
              </div>
              {m.role === 'user' && (
                <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex space-x-4 justify-start">
              <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <BrainCircuit className="h-5 w-5 text-blue-400 animate-pulse" />
              </div>
              <div className="glass-panel rounded-2xl rounded-tl-sm p-6 flex space-x-2 items-center">
                <div className="h-2 w-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="h-2 w-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="h-2 w-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="ml-3 text-sm text-muted-foreground font-medium">Analyzing telemetry correlations...</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-6 bg-background/80 backdrop-blur-xl border-t border-white/5">
          <div className="max-w-4xl mx-auto relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleInvestigate()}
              placeholder="Ask the AI to investigate a service, analyze logs, or trace an error..."
              className="w-full bg-black/40 border border-white/10 rounded-2xl pl-6 pr-14 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all shadow-inner"
            />
            <button
              onClick={handleInvestigate}
              disabled={loading || !input}
              className="absolute right-2 top-2 bottom-2 aspect-square rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-blue-500 flex items-center justify-center transition-colors shadow-[0_0_15px_rgba(59,130,246,0.4)]"
            >
              <Send className="h-4 w-4 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Panel: Evidence */}
      <div className="w-80 border-l border-white/5 bg-background/50 flex flex-col hidden xl:flex">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Correlated Evidence</h3>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {evidence.length > 0 ? (
            evidence.map((ev, i) => (
              <div key={i} className="glass-panel p-4 rounded-xl">
                <div className="flex items-center space-x-2 mb-3">
                  <Database className="h-4 w-4 text-primary" />
                  <span className="text-xs font-bold text-white uppercase">{ev.name || "Metric"}</span>
                </div>
                <div className="h-16 w-full flex items-end space-x-1">
                  {/* Fake sparkline for visual flair */}
                  {Array.from({ length: 15 }).map((_, j) => (
                    <div 
                      key={j} 
                      className="flex-1 bg-blue-500/40 rounded-t-sm transition-all hover:bg-blue-400"
                      style={{ height: `${Math.random() * 100}%` }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                  <span>10m ago</span>
                  <span>Now</span>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
              <Server className="h-12 w-12 mb-4" />
              <p className="text-sm text-center">No evidence correlated yet.<br/>Run an investigation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
