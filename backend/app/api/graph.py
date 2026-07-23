from fastapi import APIRouter
from app.models.schemas import KnowledgeGraphResponse
from app.graph.knowledge_graph import knowledge_graph

router = APIRouter(prefix="", tags=["Dependency Graph"])

@router.get("/graph", response_model=KnowledgeGraphResponse)
def get_dependency_graph():
    return knowledge_graph.get_structured_topology()

@router.get("/services")
def get_services_list():
    topology = knowledge_graph.get_structured_topology()
    return topology.nodes
