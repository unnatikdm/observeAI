from fastapi import APIRouter, Query
from app.models.schemas import OperationalRunbookResponse
from app.recommendation.engine import recommendation_engine
from app.api.incidents import active_scenario

router = APIRouter(prefix="", tags=["Runbooks"])

@router.post("/runbook", response_model=OperationalRunbookResponse)
def generate_runbook(
    scenario: str = Query(default=None),
    infrastructure: str = Query(default="Kubernetes"),
    cloud_provider: str = Query(default="AWS"),
    container_platform: str = Query(default="EKS")
):
    selected_scenario = scenario if scenario else active_scenario
    return recommendation_engine.generate_runbook(
        selected_scenario,
        infrastructure=infrastructure,
        cloud_provider=cloud_provider,
        container_platform=container_platform
    )
