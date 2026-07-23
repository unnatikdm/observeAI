import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { IncidentInvestigator } from './components/IncidentInvestigator';
import { DependencyGraph } from './components/DependencyGraph';
import { OperationalRunbookView } from './components/OperationalRunbook';
import { BusinessImpactView } from './components/BusinessImpactView';
import { PostmortemGenerator } from './components/PostmortemGenerator';
import { TelemetryExplorer } from './components/TelemetryExplorer';
import {
  setScenario,
  fetchInvestigation,
  fetchGraph,
  fetchBusinessImpact,
  fetchRunbook,
  fetchPostmortem,
  InvestigationResult,
  KnowledgeGraph,
  BusinessImpact,
  OperationalRunbook,
  Postmortem
} from './services/api';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('investigator');
  const [selectedScenario, setSelectedScenario] = useState<string>('normal');
  const [loading, setLoading] = useState<boolean>(true);

  // Feature Data States
  const [investigation, setInvestigation] = useState<InvestigationResult | null>(null);
  const [graph, setGraph] = useState<KnowledgeGraph | null>(null);
  const [impact, setImpact] = useState<BusinessImpact | null>(null);
  const [runbook, setRunbook] = useState<OperationalRunbook | null>(null);
  const [postmortem, setPostmortem] = useState<Postmortem | null>(null);

  const loadAllData = async (scenarioName: string = selectedScenario) => {
    setLoading(true);
    try {
      await setScenario(scenarioName);

      const [resInv, resGraph, resImpact, resRunbook, resPostmortem] = await Promise.all([
        fetchInvestigation(scenarioName),
        fetchGraph(),
        fetchBusinessImpact(scenarioName),
        fetchRunbook(scenarioName),
        fetchPostmortem(scenarioName)
      ]);

      setInvestigation(resInv);
      setGraph(resGraph);
      setImpact(resImpact);
      setRunbook(resRunbook);
      setPostmortem(resPostmortem);
    } catch (err) {
      console.error('Error fetching ObserveAI data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData(selectedScenario);
  }, []);

  const handleScenarioChange = (scenario: string) => {
    setSelectedScenario(scenario);
    loadAllData(scenario);
  };

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedScenario={selectedScenario}
        onScenarioChange={handleScenarioChange}
        loading={loading}
        onRefresh={() => loadAllData(selectedScenario)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-6">
        {activeTab === 'investigator' && (
          <IncidentInvestigator
            data={investigation}
            loading={loading}
            onOpenRunbook={() => setActiveTab('runbook')}
            onOpenPostmortem={() => setActiveTab('postmortem')}
          />
        )}

        {activeTab === 'topology' && (
          <DependencyGraph graph={graph} loading={loading} />
        )}

        {activeTab === 'impact' && (
          <BusinessImpactView impact={impact} loading={loading} />
        )}

        {activeTab === 'runbook' && (
          <OperationalRunbookView runbook={runbook} loading={loading} />
        )}

        {activeTab === 'postmortem' && (
          <PostmortemGenerator postmortem={postmortem} loading={loading} />
        )}

        {activeTab === 'telemetry' && (
          <TelemetryExplorer />
        )}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/90 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">ObserveAI</span>
            <span>© 2026 — Autonomous AI SRE Platform</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-cyan-400 text-[11px]">
            <span>OpenTelemetry</span>
            <span>•</span>
            <span>Knowledge Graph</span>
            <span>•</span>
            <span>Gemini 2.5 Pro</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
