from fastapi import APIRouter
from app.telemetry.signoz_client import signoz_client
import json

router = APIRouter(prefix="", tags=["Raw Telemetry"])

@router.get("/metrics")
async def get_metrics():
    return await signoz_client.get_metrics(minutes=15)

@router.get("/traces")
async def get_traces():
    return await signoz_client.get_traces(minutes=15)

@router.get("/logs")
async def get_logs():
    return await signoz_client.get_logs(minutes=15)
