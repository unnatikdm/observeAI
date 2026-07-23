from typing import Dict, List, Any
from app.models.schemas import KnowledgeGraphResponse, ServiceNode
from app.telemetry.collector import collector

class KnowledgeGraphBuilder:
    def __init__(self):
        self.collector = collector

    def build_structured_context(self) -> Dict[str, Any]:
        """
        Builds a high-density, structured topology snapshot specifically formatted for fast, cheap, and accurate LLM reasoning.
        """
        graph_data = self.collector.fetch_dependency_graph()
        
        topology_summary = []
        suspect_nodes = []
        
        for node in graph_data.nodes:
            node_summary = {
                "service_id": node.id,
                "name": node.name,
                "type": node.type,
                "health": node.health,
                "latency_ms": f"{node.latency_ms}ms",
                "error_rate": f"{round(node.error_rate * 100, 2)}%",
                "cpu_percent": f"{node.cpu_percent}%",
                "memory_percent": f"{node.memory_percent}%",
                "dependencies": node.dependencies,
                "alerts": node.recent_alerts,
                "top_logs": node.top_error_logs,
                "deployment_time": node.deployment_time
            }
            topology_summary.append(node_summary)
            if node.health in ["CRITICAL", "DEGRADED"]:
                suspect_nodes.append(node_summary)
                
        return {
            "timestamp": graph_data.timestamp,
            "suspect_root_cause_candidate": graph_data.root_cause_node_id,
            "affected_services": graph_data.affected_nodes,
            "services_count": len(graph_data.nodes),
            "unhealthy_services": suspect_nodes,
            "full_topology": topology_summary,
            "call_edges": [
                {
                    "from": edge.source,
                    "to": edge.target,
                    "latency": f"{edge.latency_ms}ms",
                    "error_rate": f"{round(edge.error_rate * 100, 2)}%",
                    "status": edge.status
                }
                for edge in graph_data.edges
            ]
        }

graph_builder = KnowledgeGraphBuilder()
