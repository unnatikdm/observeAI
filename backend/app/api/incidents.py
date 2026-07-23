from fastapi import APIRouter, Query
from app.models.schemas import IncidentInvestigationResponse, IncidentScenarioRequest
from app.ai.reasoner import ai_reasoner
from app.telemetry.collector import collector

router = APIRouter(prefix="", tags=["Incidents & Investigation"])

active_scenario = "normal"

@router.post("/scenario")
def set_active_scenario(body: IncidentScenarioRequest):
    global active_scenario
    active_scenario = body.scenario
    collector.set_active_scenario(body.scenario)
    return {"message": f"Active scenario set to '{body.scenario}'", "scenario": body.scenario}

@router.post("/investigate", response_model=IncidentInvestigationResponse)
def investigate_incident(scenario: str = Query(default=None)):
    global active_scenario
    selected_scenario = scenario if scenario else active_scenario
    collector.set_active_scenario(selected_scenario)
    return ai_reasoner.generate_investigation(selected_scenario)
