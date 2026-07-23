from fastapi import APIRouter, Query
from app.models.schemas import BusinessImpactResponse
from app.recommendation.impact import impact_engine
from app.api.incidents import active_scenario

router = APIRouter(prefix="", tags=["Business Impact"])

@router.post("/impact", response_model=BusinessImpactResponse)
def get_business_impact(scenario: str = Query(default=None)):
    selected_scenario = scenario if scenario else active_scenario
    return impact_engine.calculate_impact(selected_scenario)
