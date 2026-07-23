from app.models.schemas import BusinessImpactResponse, BusinessImpactRoleViews
from app.ai.reasoner import ai_reasoner
from app.graph.knowledge_graph import knowledge_graph

class BusinessImpactEngine:
    def calculate_impact(self, scenario: str) -> BusinessImpactResponse:
        # Fetch current real incident diagnostics
        investigation = ai_reasoner.generate_investigation(scenario)
        topology = knowledge_graph.get_structured_topology()
        
        suspect = investigation.suspect_service
        suspect_node = next((n for n in topology.nodes if n.id == suspect), None)
        
        if suspect == "None" or not topology.affected_nodes:
            # Nominal state
            role_views = BusinessImpactRoleViews(
                executive_summary="All business systems and customer checkout pipelines are operating at 100% availability with baseline latencies.",
                executive_key_metrics={
                    "Revenue at Risk": "$0.00",
                    "Active Users Affected": "0",
                    "SLA Availability": "100.00%",
                    "Trust Score": "Nominal"
                },
                engineer_summary="Zero anomalies across microservice topology. Average latency 28ms, error rate 0.001%.",
                engineer_key_metrics={
                    "Avg Latency": "28ms",
                    "Global Error Rate": "0.001%",
                    "CPU Avg": "24.5%"
                }
            )

            return BusinessImpactResponse(
                incident_id=investigation.incident_id,
                severity="P4 - Nominal",
                priority="Standard Monitoring",
                affected_users_count=0,
                potential_revenue_loss_per_hour=0.0,
                currency="USD",
                affected_features=[],
                customer_experience_impact="Optimal performance. Fast page renders and checkout speed.",
                sla_breach_risk="NONE",
                sla_time_remaining_mins=999,
                priority_recommendation="No action required.",
                role_views=role_views
            )

        # Dynamic calculations based on real metrics
        rps = suspect_node.request_volume_rps if suspect_node else 100.0
        err_rate = suspect_node.error_rate if suspect_node else 0.10
        
        # Calculate active affected users (rough heuristic: RPS * time window * error impact)
        affected_users = int(max(10, rps * 120 * err_rate))
        revenue_loss = float(round(affected_users * 3.5, 2)) # $3.5 loss per user-hour
        
        # Set severity based on blast radius / error rate
        severity = "P2 - High Severity"
        priority = "P2 Urgent Engineering Remediation"
        sla_time = 45
        sla_risk = "MEDIUM"
        
        if err_rate > 0.30 or len(topology.affected_nodes) >= 3:
            severity = "P1 - Critical Outage"
            priority = "P1 Immediate Executive Escalation"
            sla_time = 12
            sla_risk = "CRITICAL (99.9% availability SLA at risk)"

        role_views = BusinessImpactRoleViews(
            executive_summary=f"The primary '{suspect}' pipeline is degraded. Approximately {affected_users} customer sessions are failing, resulting in a potential ${revenue_loss}/hour revenue risk. Monthly availability SLA is at {sla_risk} with {sla_time} minutes remaining to breach.",
            executive_key_metrics={
                "Revenue at Risk": f"${revenue_loss:,.2f} / hr",
                "Active Users Affected": f"{affected_users:,} shoppers",
                "Error Rate Surge": f"+{round(err_rate * 100, 1)}% spike",
                "SLA Breach Window": f"{sla_time} minutes remaining",
                "Incident ID": investigation.incident_id
            },
            engineer_summary=f"Root cause '{investigation.root_cause}' in {suspect} is blocking upstream calls. Caller latency is {suspect_node.latency_ms if suspect_node else 0}ms. Thread and socket contention is propagating failures to entrypoint proxies.",
            engineer_key_metrics={
                "P99 Latency": f"{suspect_node.latency_ms if suspect_node else 0}ms",
                "Error Rate": f"{round(err_rate * 100, 2)}%",
                "CPU Utilization": f"{suspect_node.cpu_percent if suspect_node else 0}%",
                "Memory Usage": f"{suspect_node.memory_percent if suspect_node else 0}%"
            }
        )

        return BusinessImpactResponse(
            incident_id=investigation.incident_id,
            severity=severity,
            priority=priority,
            affected_users_count=affected_users,
            potential_revenue_loss_per_hour=revenue_loss,
            currency="USD",
            affected_features=[f"{suspect.replace('-service','').title()} Processing", "Upstream API Gateway Proxy", "Cascading Checkout Handlers"],
            customer_experience_impact="Users encounter errors and high loading delays. Shoppers experience order abandonment.",
            sla_breach_risk=sla_risk,
            sla_time_remaining_mins=sla_time,
            priority_recommendation=f"Immediate SRE bridge. Execute remediation runbook steps for {suspect}.",
            role_views=role_views
        )

impact_engine = BusinessImpactEngine()
