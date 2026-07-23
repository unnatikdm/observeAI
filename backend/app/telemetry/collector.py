import logging
import json
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from app.models.schemas import ServiceNode, DependencyEdge, LogEntry, MetricPoint, TraceSpan, Alert, KnowledgeGraphResponse, ServiceTopologyNode
from app.telemetry.signoz_client import signoz_client

logger = logging.getLogger("ObserveAI.TelemetryCollector")

class TelemetryCollector:
    def __init__(self):
        self.active_scenario = "normal"

    def set_active_scenario(self, scenario_name: str):
        self.active_scenario = scenario_name
        try:
            import httpx
            # Notify demo app of scenario change
            httpx.post("http://localhost:8001/scenario", json={"scenario": scenario_name}, timeout=1.0)
        except Exception:
            pass

    def _run_async(self, coro):
        try:
            loop = asyncio.get_event_loop()
        except RuntimeError:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
        return loop.run_until_complete(coro)

    def fetch_all_services(self) -> List[ServiceNode]:
        """
        Gathers service information strictly from SigNoz live traces, metrics, and logs.
        """
        # Fetch data from SigNoz
        traces_data = self._run_async(signoz_client.get_traces(minutes=5))
        metrics_data = self._run_async(signoz_client.get_metrics(minutes=5))
        logs_data = self._run_async(signoz_client.get_logs(minutes=5))
        
        services = set()
        for t in traces_data:
            if "service_name" in t:
                services.add(t["service_name"])
        for m in metrics_data:
            if "service_name" in m:
                services.add(m["service_name"])
        for l in logs_data:
            if "service_name" in l:
                services.add(l["service_name"])
                
        services.discard(None)
        services.discard("unknown-service")
        services.discard("")

        if not services:
            return []

        service_nodes = []
        for s in services:
            s_traces = [t for t in traces_data if t.get("service_name") == s]
            s_metrics = [m for m in metrics_data if m.get("service_name") == s]
            s_logs = [l for l in logs_data if l.get("service_name") == s]

            latency_ms = sum(t.get("duration_ms", 0) for t in s_traces) / max(len(s_traces), 1)
            error_spans = sum(1 for t in s_traces if t.get("status_code") == "ERROR")
            error_rate = error_spans / max(len(s_traces), 1)
            
            recent_traces = [t for t in s_traces if t.get("timestamp") and t["timestamp"] >= (datetime.utcnow() - timedelta(seconds=60)).isoformat()]
            request_volume_rps = len(recent_traces) / 60.0

            cpu_percent = 0.0
            memory_percent = 0.0
            db_connections = 0.0

            for m in s_metrics:
                name = m.get("metric_name", "")
                val = m.get("value", 0.0)
                if "cpu" in name.lower():
                    cpu_percent = val
                elif "memory" in name.lower():
                    memory_percent = val
                elif "connections" in name.lower():
                    db_connections = val

            recent_alerts = []
            if latency_ms > 1500:
                recent_alerts.append(f"High Latency: {round(latency_ms, 1)}ms")
            if error_rate > 0.10:
                recent_alerts.append(f"High Error Rate: {round(error_rate * 100, 1)}%")
            if cpu_percent > 85:
                recent_alerts.append(f"CPU Saturation: {round(cpu_percent, 1)}%")
            if memory_percent > 90:
                recent_alerts.append(f"Memory Leak: {round(memory_percent, 1)}%")

            top_error_logs = []
            for l in s_logs:
                level = l.get("level", "INFO")
                msg = l.get("message", "")
                if level in ["ERROR", "CRITICAL", "FATAL"] or "error" in msg.lower():
                    top_error_logs.append(f"{l.get('timestamp', '')} [{level}] {msg}")
                if len(top_error_logs) >= 3:
                    break

            health = "HEALTHY"
            if error_rate > 0.20 or cpu_percent > 90 or memory_percent > 95:
                health = "CRITICAL"
            elif error_rate > 0.05 or latency_ms > 1000 or cpu_percent > 70:
                health = "DEGRADED"

            dependencies = set()
            for t in s_traces:
                attrs = t.get("attributes", {})
                if isinstance(attrs, str):
                    try:
                        attrs = json.loads(attrs)
                    except:
                        attrs = {}
                peer = attrs.get("peer.service") or attrs.get("http.target_service")
                if peer and peer != s:
                    dependencies.add(peer)

            s_type = "microservice"
            if "gateway" in s.lower() or "api" in s.lower():
                s_type = "gateway"
            elif "db" in s.lower() or "postgres" in s.lower() or "sql" in s.lower():
                s_type = "database"

            service_nodes.append(
                ServiceNode(
                    id=s,
                    name=s.replace("-", " ").title(),
                    type=s_type,
                    health=health,
                    latency_ms=round(latency_ms, 2),
                    error_rate=round(error_rate, 4),
                    cpu_percent=round(cpu_percent, 2),
                    memory_percent=round(memory_percent, 2),
                    request_volume_rps=round(request_volume_rps, 2),
                    dependencies=list(dependencies),
                    recent_alerts=recent_alerts,
                    top_error_logs=top_error_logs,
                    deployment_time="2026-07-20T10:00:00Z"
                )
            )

        return service_nodes

    def fetch_dependency_graph(self) -> KnowledgeGraphResponse:
        """
        Dynamically builds the topology from SigNoz traces.
        """
        services_list = self.fetch_all_services()
        node_map = {n.id: n for n in services_list}
        all_traces = self._run_async(signoz_client.get_traces(minutes=5))
        
        edges_map = {}
        for t in all_traces:
            parent_id = t.get("parent_id")
            if not parent_id:
                continue
                
            parent_span = next((pt for pt in all_traces if pt.get("span_id") == parent_id and pt.get("trace_id") == t.get("trace_id")), None)
            if parent_span and parent_span.get("service_name") != t.get("service_name"):
                src = parent_span.get("service_name")
                dst = t.get("service_name")
                if src and dst and src != "unknown-service" and dst != "unknown-service":
                    edge_key = (src, dst)
                    if edge_key not in edges_map:
                        edges_map[edge_key] = []
                    edges_map[edge_key].append(t)

        edges = []
        for (src, dst), spans in edges_map.items():
            avg_lat = sum(s.get("duration_ms", 0) for s in spans) / max(len(spans), 1)
            err_spans = sum(1 for s in spans if s.get("status_code") == "ERROR")
            err_rate = err_spans / max(len(spans), 1)
            rps = len(spans) / 300.0
            
            status = "NORMAL"
            if err_rate > 0.15:
                status = "FAILING"
            elif avg_lat > 1000:
                status = "SLOW"
                
            edges.append(
                DependencyEdge(
                    source=src,
                    target=dst,
                    latency_ms=round(avg_lat, 2),
                    call_rate_rps=round(rps, 2),
                    error_rate=round(err_rate, 4),
                    status=status
                )
            )

        if not edges:
            for node in services_list:
                for dep in node.dependencies:
                    if dep in node_map:
                        edges.append(DependencyEdge(
                            source=node.id, target=dep,
                            latency_ms=node.latency_ms, call_rate_rps=node.request_volume_rps,
                            error_rate=node.error_rate, status="NORMAL"
                        ))

        critical_nodes = [n.id for n in services_list if n.health == "CRITICAL"]
        degraded_nodes = [n.id for n in services_list if n.health in ["CRITICAL", "DEGRADED"]]
        
        root_cause_id = None
        if critical_nodes:
            critical_nodes_sorted = sorted([n for n in services_list if n.id in critical_nodes], key=lambda x: (x.error_rate, len(x.recent_alerts)), reverse=True)
            root_cause_id = critical_nodes_sorted[0].id
        elif degraded_nodes:
            degraded_nodes_sorted = sorted([n for n in services_list if n.id in degraded_nodes], key=lambda x: x.error_rate, reverse=True)
            root_cause_id = degraded_nodes_sorted[0].id

        return KnowledgeGraphResponse(
            timestamp=datetime.utcnow().isoformat() + "Z",
            nodes=services_list,
            edges=edges,
            root_cause_node_id=root_cause_id,
            affected_nodes=degraded_nodes
        )

collector = TelemetryCollector()
