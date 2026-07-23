from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class LogEntry(BaseModel):
    timestamp: str
    service: str
    level: str  # INFO, WARN, ERROR, CRITICAL
    message: str
    trace_id: Optional[str] = None
    attributes: Dict[str, Any] = Field(default_factory=dict)

class MetricPoint(BaseModel):
    timestamp: str
    metric_name: str
    value: float
    unit: str
    labels: Dict[str, str] = Field(default_factory=dict)

class TraceSpan(BaseModel):
    trace_id: str
    span_id: str
    parent_id: Optional[str] = None
    service_name: str
    operation: str
    duration_ms: float
    status_code: str  # OK, ERROR
    logs: List[str] = Field(default_factory=list)

class Alert(BaseModel):
    id: str
    timestamp: str
    service: str
    alert_name: str
    severity: str  # CRITICAL, WARNING, INFO
    description: str
    status: str  # FIRING, RESOLVED

class ServiceTopologyNode(BaseModel):
    id: str
    name: str
    type: str  # microservice, database, cache, gateway, queue
    health: str  # HEALTHY, DEGRADED, CRITICAL
    health_score: float = 0.0  # 0 to 100
    risk_score: float = 0.0    # 0 to 100
    criticality: str = "LOW"     # CRITICAL, HIGH, MEDIUM, LOW
    blast_radius_percentage: float = 0.0
    blast_radius_services: List[str] = Field(default_factory=list)
    service_importance: str = "Tier 3 - Supporting Service"  # Tier 1 - Core Revenue, Tier 2 - Essential, Tier 3 - Supporting
    latency_ms: float
    error_rate: float
    cpu_percent: float
    memory_percent: float
    request_volume_rps: float
    dependencies: List[str] = Field(default_factory=list)
    recent_alerts: List[str] = Field(default_factory=list)
    top_error_logs: List[str] = Field(default_factory=list)
    deployment_time: Optional[str] = None
    ai_health_assessment: Optional[str] = None

# Alias for backward compatibility
ServiceNode = ServiceTopologyNode

class DependencyEdge(BaseModel):
    source: str
    target: str
    latency_ms: float
    call_rate_rps: float
    error_rate: float
    status: str  # NORMAL, SLOW, FAILING
    failure_propagating: bool = False

class KnowledgeGraphResponse(BaseModel):
    timestamp: str
    nodes: List[ServiceTopologyNode]
    edges: List[DependencyEdge]
    root_cause_node_id: Optional[str] = None
    affected_nodes: List[str] = Field(default_factory=list)
    active_propagation_paths: List[List[str]] = Field(default_factory=list)

class MLAnomalyResult(BaseModel):
    anomaly_detected: bool
    score: float
    anomaly_types: List[str]
    suspect_metrics: List[str]
    z_scores: Dict[str, float]

class EvidenceItem(BaseModel):
    type: str  # LOG, METRIC, TRACE, ALERT, DEPENDENCY
    source: str
    description: str
    timestamp: str
    metric_value: Optional[str] = None
    confidence_contribution: float

class ReasoningStage(BaseModel):
    stage_number: int
    name: str
    description: str
    status: str  # COMPLETED, PROCESSING, WAITING
    execution_time_ms: int
    findings: List[str] = Field(default_factory=list)

class HistoricalIncidentMatch(BaseModel):
    incident_id: str
    title: str
    root_cause: str
    similarity_percentage: float  # e.g., 91.5
    resolution_time_mins: int
    matched_patterns: List[str] = Field(default_factory=list)
    effective_resolution: str

class IncidentInvestigationResponse(BaseModel):
    incident_id: str
    timestamp: str
    root_cause: str
    confidence_score: float  # 0.0 to 1.0 (or percentage)
    suspect_service: str
    affected_services: List[str]
    reasoning_pipeline: List[ReasoningStage]
    supporting_evidence: List[EvidenceItem]
    historical_match: Optional[HistoricalIncidentMatch] = None
    technical_explanation: str
    summary: str
    ml_anomaly_analysis: MLAnomalyResult
    scenario_id: str

class RunbookStep(BaseModel):
    step_number: int
    action: str
    command: Optional[str] = None
    target_service: str
    description: str
    risk: str  # LOW, MEDIUM, HIGH
    estimated_time_mins: int
    prerequisites: List[str] = Field(default_factory=list)
    validation_check: str
    rollback_plan: str
    confidence_score: float

class OperationalRunbookResponse(BaseModel):
    runbook_id: str
    incident_id: str
    target_service: str
    root_cause: str
    infrastructure: str        # Kubernetes / EKS / VM
    cloud_provider: str        # AWS / GCP / Azure
    container_platform: str    # EKS / ECS / Docker
    severity: str              # P1 - Critical, P2 - High
    recovery_steps: List[RunbookStep]
    risk_level: str            # Low, Medium, High
    estimated_recovery_time_mins: int
    total_confidence: float
    validation_checklist: List[str]
    rollback_strategy: str
    auto_remediation_available: bool = True

class BusinessImpactRoleViews(BaseModel):
    executive_summary: str
    executive_key_metrics: Dict[str, str] = Field(default_factory=dict)
    engineer_summary: str
    engineer_key_metrics: Dict[str, str] = Field(default_factory=dict)

class BusinessImpactResponse(BaseModel):
    incident_id: str
    severity: str  # P1 - Critical, P2 - High, P3 - Medium
    priority: str  # P1 Immediate Executive Escalation
    affected_users_count: int
    potential_revenue_loss_per_hour: float
    currency: str = "USD"
    affected_features: List[str]
    customer_experience_impact: str
    sla_breach_risk: str  # HIGH, MEDIUM, LOW
    sla_time_remaining_mins: int
    priority_recommendation: str
    role_views: BusinessImpactRoleViews

class FiveWhysStep(BaseModel):
    why_number: int
    question: str
    answer: str

class ActionItem(BaseModel):
    id: str
    description: str
    priority: str  # P0, P1, P2
    owner: str
    status: str    # OPEN, IN_PROGRESS, COMPLETED
    target_date: str

class IncidentTimelineEvent(BaseModel):
    timestamp: str
    event: str
    source: str
    type: str  # ALERT, ANOMALY, ACTION, DEPLOYMENT

class PostmortemResponse(BaseModel):
    postmortem_id: str
    title: str
    incident_id: str
    timestamp: str
    author_role: str = "Senior Site Reliability Engineer"
    executive_summary: str
    incident_timeline: List[IncidentTimelineEvent]
    technical_root_cause: str
    five_whys: List[FiveWhysStep]
    contributing_factors: List[str]
    recovery_actions_taken: List[str]
    lessons_learned: List[str]
    action_items: List[ActionItem]
    preventive_recommendations: List[str]
    ownership_assignments: Dict[str, str]
    markdown_content: str

class IncidentScenarioRequest(BaseModel):
    scenario: str  # db_connection_exhaustion, auth_memory_leak, redis_cache_miss_storm
