const API_BASE = '/api/v1';

export interface ServiceNode {
  id: string;
  name: string;
  type: string;
  health: 'HEALTHY' | 'DEGRADED' | 'CRITICAL';
  health_score: number;
  risk_score: number;
  criticality: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  blast_radius_percentage: number;
  blast_radius_services: string[];
  service_importance: string;
  latency_ms: number;
  error_rate: number;
  cpu_percent: number;
  memory_percent: number;
  request_volume_rps: number;
  dependencies: string[];
  recent_alerts: string[];
  top_error_logs: string[];
  deployment_time?: string;
  ai_health_assessment?: string;
}

export interface DependencyEdge {
  source: string;
  target: string;
  latency_ms: number;
  call_rate_rps: number;
  error_rate: number;
  status: 'NORMAL' | 'SLOW' | 'FAILING';
  failure_propagating: boolean;
}

export interface KnowledgeGraph {
  timestamp: string;
  nodes: ServiceNode[];
  edges: DependencyEdge[];
  root_cause_node_id?: string;
  affected_nodes: string[];
  active_propagation_paths?: string[][];
}

export interface EvidenceItem {
  type: string;
  source: string;
  description: string;
  timestamp: string;
  metric_value?: string;
  confidence_contribution: number;
}

export interface ReasoningStage {
  stage_number: number;
  name: string;
  description: string;
  status: 'COMPLETED' | 'PROCESSING' | 'WAITING';
  execution_time_ms: number;
  findings: string[];
}

export interface HistoricalIncidentMatch {
  incident_id: string;
  title: string;
  root_cause: string;
  similarity_percentage: number;
  resolution_time_mins: number;
  matched_patterns: string[];
  effective_resolution: string;
}

export interface InvestigationResult {
  incident_id: string;
  timestamp: string;
  root_cause: string;
  confidence_score: number;
  suspect_service: string;
  affected_services: string[];
  reasoning_pipeline: ReasoningStage[];
  supporting_evidence: EvidenceItem[];
  historical_match?: HistoricalIncidentMatch;
  technical_explanation: string;
  summary: string;
  ml_anomaly_analysis: {
    anomaly_detected: boolean;
    score: number;
    anomaly_types: string[];
    suspect_metrics: string[];
    z_scores: Record<string, number>;
  };
  scenario_id: string;
}

export interface BusinessImpactRoleViews {
  executive_summary: string;
  executive_key_metrics: Record<string, string>;
  engineer_summary: string;
  engineer_key_metrics: Record<string, string>;
}

export interface BusinessImpact {
  incident_id: string;
  severity: string;
  priority: string;
  affected_users_count: number;
  potential_revenue_loss_per_hour: number;
  currency: string;
  affected_features: string[];
  customer_experience_impact: string;
  sla_breach_risk: string;
  sla_time_remaining_mins: number;
  priority_recommendation: string;
  role_views: BusinessImpactRoleViews;
}

export interface RunbookStep {
  step_number: number;
  action: string;
  command?: string;
  target_service: string;
  description: string;
  risk: string;
  estimated_time_mins: number;
  prerequisites: string[];
  validation_check: string;
  rollback_plan: string;
  confidence_score: number;
}

export interface OperationalRunbook {
  runbook_id: string;
  incident_id: string;
  target_service: string;
  root_cause: string;
  infrastructure: string;
  cloud_provider: string;
  container_platform: string;
  severity: string;
  recovery_steps: RunbookStep[];
  risk_level: string;
  estimated_recovery_time_mins: number;
  total_confidence: number;
  validation_checklist: string[];
  rollback_strategy: string;
  auto_remediation_available: boolean;
}

export interface FiveWhysStep {
  why_number: number;
  question: string;
  answer: string;
}

export interface ActionItem {
  id: string;
  description: string;
  priority: string;
  owner: string;
  status: string;
  target_date: string;
}

export interface Postmortem {
  postmortem_id: string;
  title: string;
  incident_id: string;
  timestamp: string;
  author_role: string;
  executive_summary: string;
  incident_timeline: Array<{
    timestamp: string;
    event: string;
    source: string;
    type: string;
  }>;
  technical_root_cause: string;
  five_whys: FiveWhysStep[];
  contributing_factors: string[];
  recovery_actions_taken: string[];
  lessons_learned: string[];
  action_items: ActionItem[];
  preventive_recommendations: string[];
  ownership_assignments: Record<string, string>;
  markdown_content: string;
}

export async function setScenario(scenario: string): Promise<any> {
  const res = await fetch(`${API_BASE}/scenario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenario }),
  });
  return res.json();
}

export async function fetchInvestigation(scenario?: string): Promise<InvestigationResult> {
  const url = scenario ? `${API_BASE}/investigate?scenario=${scenario}` : `${API_BASE}/investigate`;
  const res = await fetch(url, { method: 'POST' });
  return res.json();
}

export async function fetchGraph(): Promise<KnowledgeGraph> {
  const res = await fetch(`${API_BASE}/graph`);
  return res.json();
}

export async function fetchBusinessImpact(scenario?: string): Promise<BusinessImpact> {
  const url = scenario ? `${API_BASE}/impact?scenario=${scenario}` : `${API_BASE}/impact`;
  const res = await fetch(url, { method: 'POST' });
  return res.json();
}

export async function fetchRunbook(
  scenario?: string,
  infrastructure: string = 'Kubernetes',
  cloud_provider: string = 'AWS',
  container_platform: string = 'EKS'
): Promise<OperationalRunbook> {
  const query = new URLSearchParams();
  if (scenario) query.append('scenario', scenario);
  query.append('infrastructure', infrastructure);
  query.append('cloud_provider', cloud_provider);
  query.append('container_platform', container_platform);

  const res = await fetch(`${API_BASE}/runbook?${query.toString()}`, { method: 'POST' });
  return res.json();
}

export async function fetchPostmortem(scenario?: string): Promise<Postmortem> {
  const url = scenario ? `${API_BASE}/postmortem?scenario=${scenario}` : `${API_BASE}/postmortem`;
  const res = await fetch(url, { method: 'POST' });
  return res.json();
}
