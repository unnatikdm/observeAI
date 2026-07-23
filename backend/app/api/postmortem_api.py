from fastapi import APIRouter, Query
from app.models.schemas import PostmortemResponse
from app.reports.generator import postmortem_generator
from app.api.incidents import active_scenario

router = APIRouter(prefix="", tags=["Autonomous Postmortem"])

@router.post("/postmortem", response_model=PostmortemResponse)
def generate_postmortem(scenario: str = Query(default=None)):
    selected_scenario = scenario if scenario else active_scenario
    return postmortem_generator.generate_postmortem(selected_scenario)
