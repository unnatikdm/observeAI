import React, { useState } from 'react';
import { Postmortem } from '../services/api';
import {
  FileText,
  Copy,
  Check,
  Edit3,
  Eye,
  Download,
  ShieldCheck,
  HelpCircle,
  Calendar,
  CheckSquare,
  Sparkles,
  UserCheck
} from 'lucide-react';

interface PostmortemGeneratorProps {
  postmortem: Postmortem | null;
  loading: boolean;
}

export const PostmortemGenerator: React.FC<PostmortemGeneratorProps> = ({ postmortem, loading }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [markdownText, setMarkdownText] = useState<string>('');
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (postmortem) {
      setMarkdownText(postmortem.markdown_content);
    }
  }, [postmortem]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] gap-4 glass-panel p-8 rounded-2xl">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
        <p className="text-sm font-mono text-indigo-400 animate-pulse">Compiling Autonomous Senior SRE Postmortem Document...</p>
      </div>
    );
  }

  if (!postmortem) return null;

  const copyMarkdown = () => {
    navigator.clipboard.writeText(markdownText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadReport = () => {
    const blob = new Blob([markdownText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${postmortem.postmortem_id}_SRE_Postmortem.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 border-l-4 border-l-purple-500 border-purple-900/40">
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="px-3 py-1 rounded text-xs font-mono font-bold bg-purple-950 text-purple-300 border border-purple-800">
              ID: {postmortem.postmortem_id}
            </span>
            <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
              Author: {postmortem.author_role || 'Senior Site Reliability Engineer'}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white">{postmortem.title}</h2>
          <p className="text-sm text-slate-300">
            Autonomous engineering postmortem compiled in 1.4 seconds. Ready for executive & engineering review.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-semibold transition"
          >
            {isEditing ? <Eye className="w-4 h-4 text-cyan-400" /> : <Edit3 className="w-4 h-4 text-cyan-400" />}
            {isEditing ? 'Preview Mode' : 'Edit Report'}
          </button>
          <button
            onClick={copyMarkdown}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition shadow-lg shadow-cyan-500/20"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Markdown'}
          </button>
          <button
            onClick={downloadReport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow-lg shadow-purple-600/20"
          >
            <Download className="w-4 h-4" />
            Download .md
          </button>
        </div>
      </div>

      {/* Main Content View */}
      {isEditing ? (
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-bold text-slate-300">Markdown Document Editor</h3>
          <textarea
            value={markdownText}
            onChange={(e) => setMarkdownText(e.target.value)}
            className="w-full h-[650px] bg-slate-950 text-slate-200 font-mono text-xs p-5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 leading-relaxed"
          ></textarea>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Executive Summary & Technical Root Cause */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-base font-bold text-white">1. Executive Summary</h3>
              <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/80 p-4 rounded-xl border border-slate-900 font-sans">
                {postmortem.executive_summary}
              </p>

              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pt-2">2. Technical Root Cause Analysis</h4>
              <p className="text-xs font-mono text-slate-300 bg-slate-950/90 p-4 rounded-xl border border-slate-900 leading-relaxed">
                {postmortem.technical_root_cause}
              </p>
            </div>

            {/* Ownership Assignment Box */}
            <div className="glass-panel p-6 rounded-2xl space-y-4 border border-purple-900/40">
              <div className="flex items-center gap-2 text-purple-400">
                <UserCheck className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Ownership Assignments</h3>
              </div>

              <div className="space-y-2.5">
                {Object.entries(postmortem.ownership_assignments || {}).map(([team, owner]) => (
                  <div key={team} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
                    <span className="text-slate-400 font-bold block text-[11px] uppercase tracking-wider">{team}</span>
                    <span className="text-cyan-300 font-mono font-bold">{owner}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5 Whys Analysis Section */}
          {postmortem.five_whys && postmortem.five_whys.length > 0 && (
            <div className="glass-panel p-6 rounded-2xl space-y-4 border border-cyan-900/40">
              <div className="flex items-center gap-2 text-cyan-400">
                <HelpCircle className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">3. Five Whys Root Cause Analysis</h3>
              </div>

              <div className="space-y-3">
                {postmortem.five_whys.map((why) => (
                  <div key={why.why_number} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5 font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 font-bold text-[10px] border border-cyan-800">
                        WHY #{why.why_number}
                      </span>
                      <span className="text-slate-200 font-bold">{why.question}</span>
                    </div>
                    <p className="text-slate-300 bg-slate-950 p-2.5 rounded-lg border border-slate-900 pl-4 border-l-2 border-l-cyan-500">
                      ↳ {why.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Items Table */}
          {postmortem.action_items && postmortem.action_items.length > 0 && (
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckSquare className="w-5 h-5" />
                  <h3 className="text-base font-bold text-white">4. Preventative Action Items & Ownership</h3>
                </div>
                <span className="text-xs font-mono text-slate-400">{postmortem.action_items.length} Action Items</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono">
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Owner</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Target Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {postmortem.action_items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-900/40">
                        <td className="py-3 px-4 text-cyan-400 font-bold">{item.id}</td>
                        <td className="py-3 px-4 text-slate-200 font-sans">{item.description}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.priority === 'P0' ? 'bg-red-950 text-red-300 border border-red-900' :
                            item.priority === 'P1' ? 'bg-amber-950 text-amber-300 border border-amber-900' : 'bg-slate-900 text-slate-300'
                          }`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-300">{item.owner}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.status === 'COMPLETED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-900' :
                            item.status === 'IN_PROGRESS' ? 'bg-cyan-950 text-cyan-300 border border-cyan-900' : 'bg-slate-950 text-slate-400'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{item.target_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Incident Timeline Table */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white">5. Chronological Technical Timeline</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Event Description</th>
                    <th className="py-3 px-4">Source System</th>
                    <th className="py-3 px-4">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {postmortem.incident_timeline.map((ev, i) => (
                    <tr key={i} className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 text-cyan-400 font-bold">{ev.timestamp}</td>
                      <td className="py-3 px-4 text-slate-200 font-sans">{ev.event}</td>
                      <td className="py-3 px-4 text-slate-400">{ev.source}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ev.type === 'ACTION' ? 'bg-cyan-950 text-cyan-300 border border-cyan-900' :
                          ev.type === 'ALERT' ? 'bg-red-950 text-red-300 border border-red-900' : 'bg-slate-900 text-slate-300'
                        }`}>
                          {ev.type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Full Markdown Raw Document */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white">6. Senior SRE Document Output</h3>
            <pre className="bg-slate-950 p-6 rounded-xl border border-slate-900 text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {markdownText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
