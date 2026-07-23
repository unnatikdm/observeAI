from typing import Dict, List, Any
from datetime import datetime
from app.models.schemas import KnowledgeGraphResponse, ServiceTopologyNode, DependencyEdge
from app.telemetry.collector import collector

class TelemetryKnowledgeGraph:
    def __init__(self):
        pass

    def get_structured_topology(self) -> KnowledgeGraphResponse:
        graph_data = collector.fetch_dependency_graph()
        now_str = datetime.utcnow().isoformat() + "Z"

        raw_nodes = graph_data.nodes
        raw_edges = graph_data.edges
        
        node_map = {n.id: n for n in raw_nodes}
        
        processed_nodes: List[ServiceTopologyNode] = []
        affected_node_ids: List[str] = []
        root_cause_id = graph_data.root_cause_node_id

        # If collector couldn't identify root cause, default to the most unhealthy node
        if not root_cause_id and raw_nodes:
            unhealthy_nodes = [n for n in raw_nodes if n.health in ["CRITICAL", "DEGRADED"]]
            if unhealthy_nodes:
                # Node with highest error rate is likely the root cause
                root_cause_id = sorted(unhealthy_nodes, key=lambda x: x.error_rate, reverse=True)[0].id

        for n in raw_nodes:
            # 1. Health Score (0-100)
            if n.health == "HEALTHY":
                health_score = max(88.0, 100.0 - (n.error_rate * 500) - (n.latency_ms / 50.0))
            elif n.health == "DEGRADED":
                health_score = max(45.0, 75.0 - (n.error_rate * 300) - (n.latency_ms / 30.0))
            else: # CRITICAL
                health_score = max(5.0, 28.0 - (n.error_rate * 100))

            # 2. Service Importance
            if n.id in ["api-gateway", "checkout-service", "payment-service"]:
                importance = "Tier 1 - Core Revenue"
            elif n.id in ["auth-service", "postgres-db"]:
                importance = "Tier 2 - Essential Infrastructure"
            else:
                importance = "Tier 3 - Supporting Service"

            # 3. Blast Radius
            downstream_affected = self._find_transitive_downstream(n.id, raw_edges)
            blast_radius_pct = round((len(downstream_affected) / len(raw_nodes)) * 100.0, 1) if raw_nodes else 0.0

            # 4. Risk Score (0-100)
            risk_score = round(min(100.0, (100.0 - health_score) * 0.7 + (blast_radius_pct * 0.3)), 1)

            # 5. Criticality
            if risk_score > 70 or n.health == "CRITICAL":
                criticality = "CRITICAL"
            elif risk_score > 45 or n.health == "DEGRADED":
                criticality = "HIGH"
            elif risk_score > 25:
                criticality = "MEDIUM"
            else:
                criticality = "LOW"

            if n.health in ["CRITICAL", "DEGRADED"]:
                affected_node_ids.append(n.id)

            # 6. AI Health Assessment
            assessment = self._generate_ai_node_assessment(n, health_score, risk_score, blast_radius_pct, downstream_affected)

            processed_nodes.append(
                ServiceTopologyNode(
                    id=n.id,
                    name=n.name,
                    type=n.type,
                    health=n.health,
                    health_score=round(health_score, 1),
                    risk_score=risk_score,
                    criticality=criticality,
                    blast_radius_percentage=blast_radius_pct,
                    blast_radius_services=downstream_affected,
                    service_importance=importance,
                    latency_ms=n.latency_ms,
                    error_rate=n.error_rate,
                    cpu_percent=n.cpu_percent,
                    memory_percent=n.memory_percent,
                    request_volume_rps=n.request_volume_rps,
                    dependencies=n.dependencies,
                    recent_alerts=n.recent_alerts,
                    top_error_logs=n.top_error_logs,
                    deployment_time=n.deployment_time,
                    ai_health_assessment=assessment
                )
            )

        # Dynamic failure propagation paths calculation
        propagation_paths = []
        processed_edges: List[DependencyEdge] = []
        
        # Determine failure paths: find any path from root cause downstream (to its callers!)
        if root_cause_id and affected_node_ids:
            # We trace from the root cause to callers
            # Let's find all edges involved in failure propagation
            propagation_edges = []
            
            # Simple DFS to find paths from root_cause back to entrypoints (gateway)
            # Edge source calls edge target. So call flows source -> target.
            # Failure propagates target -> source.
            path_nodes = [root_cause_id]
            visited = set()
            
            def trace_propagation(curr_node, current_path):
                visited.add(curr_node)
                # Find who called curr_node: edges where target == curr_node
                callers = [e.source for e in raw_edges if e.target == curr_node and e.source in affected_node_ids]
                
                if not callers:
                    if len(current_path) > 1:
                        propagation_paths.append(list(current_path))
                    return
                    
                for caller in callers:
                    if caller not in visited:
                        trace_propagation(caller, current_path + [caller])
            
            trace_propagation(root_cause_id, [root_cause_id])
            
            # Mark edges that propagate failures
            for edge in raw_edges:
                is_prop = False
                for path in propagation_paths:
                    # check if edge source/target are adjacent in path
                    for i in range(len(path) - 1):
                        # path is target -> source (e.g. root_cause -> payment-service -> checkout-service -> gateway)
                        # so path[i] is target, path[i+1] is source
                        if edge.source == path[i+1] and edge.target == path[i]:
                            is_prop = True
                            break
                    if is_prop:
                        break
                        
                processed_edges.append(
                    DependencyEdge(
                        source=edge.source,
                        target=edge.target,
                        latency_ms=edge.latency_ms,
                        call_rate_rps=edge.call_rate_rps,
                        error_rate=edge.error_rate,
                        status=edge.status,
                        failure_propagating=is_prop
                    )
                )
        else:
            for edge in raw_edges:
                processed_edges.append(
                    DependencyEdge(
                        source=edge.source,
                        target=edge.target,
                        latency_ms=edge.latency_ms,
                        call_rate_rps=edge.call_rate_rps,
                        error_rate=edge.error_rate,
                        status=edge.status,
                        failure_propagating=False
                    )
                )

        return KnowledgeGraphResponse(
            timestamp=now_str,
            nodes=processed_nodes,
            edges=processed_edges,
            root_cause_node_id=root_cause_id,
            affected_nodes=affected_node_ids,
            active_propagation_paths=propagation_paths
        )

    def _find_transitive_downstream(self, node_id: str, edges: List[Any]) -> List[str]:
        # Find all services that depend directly or indirectly on node_id (its callers)
        parents = set()
        visited = set()

        def dfs(curr: str):
            for edge in edges:
                if edge.target == curr and edge.source not in visited:
                    visited.add(edge.source)
                    parents.add(edge.source)
                    dfs(edge.source)

        dfs(node_id)
        return list(parents)

    def _generate_ai_node_assessment(self, node: Any, health: float, risk: float, blast_pct: float, downstream: List[str]) -> str:
        if node.health == "CRITICAL":
            logs_str = str(node.top_error_logs)
            if "TimeoutError" in logs_str or "QueuePool" in logs_str or "connection" in logs_str.lower():
                return f"CRITICAL: {node.name} is experiencing database connection exhaustion. Downstream impact affects {blast_pct}% of system topology ({', '.join(downstream)}). Immediate connection pool scaling or termination of zombie locks required."
            elif "OutOfMemoryError" in logs_str or "heap" in logs_str.lower() or node.memory_percent > 90:
                return f"CRITICAL: JVM heap leak detected on {node.name} (Memory: {node.memory_percent}%). Frequent Stop-The-World GC pauses are causing cascading socket dropouts in upstream callers: {', '.join(downstream)}."
            else:
                return f"CRITICAL: {node.name} error rate spiked to {round(node.error_rate * 100, 1)}%. Cascading failures detected in checkout pipeline."
        elif node.health == "DEGRADED":
            return f"DEGRADED: {node.name} latency increased to {node.latency_ms}ms due to upstream dependency delays. Operating at degraded SLA."
        else:
            return f"HEALTHY: {node.name} is operating within nominal parameters (latency: {node.latency_ms}ms, Error rate: {round(node.error_rate * 100, 2)}%). No active alerts."

knowledge_graph = TelemetryKnowledgeGraph()
