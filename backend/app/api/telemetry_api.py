from fastapi import APIRouter
from app.telemetry import database
import json

router = APIRouter(prefix="", tags=["Raw Telemetry"])

@router.get("/metrics")
def get_metrics():
    # Return real metrics from database
    metrics = database.get_recent_metrics(minutes=15)
    result = []
    for m in metrics:
        labels = {}
        try:
            if isinstance(m["labels"], str):
                labels = json.loads(m["labels"])
            else:
                labels = m["labels"]
        except Exception:
            pass
            
        result.append({
            "service": m["service_name"],
            "timestamp": m["timestamp"],
            "metric_name": m["metric_name"],
            "value": m["value"],
            "unit": m["unit"],
            "labels": labels
        })
    return result

@router.get("/traces")
def get_traces():
    # Return real traces from database
    traces = database.get_recent_traces(minutes=15)
    result = []
    for t in traces:
        attrs = {}
        try:
            if isinstance(t["attributes"], str):
                attrs = json.loads(t["attributes"])
            else:
                attrs = t["attributes"]
        except Exception:
            pass
            
        result.append({
            "trace_id": t["trace_id"],
            "span_id": t["span_id"],
            "parent_id": t["parent_id"],
            "service": t["service_name"],
            "operation": t["operation"],
            "duration_ms": t["duration_ms"],
            "status": "ERROR" if t["status_code"] == "ERROR" else "OK",
            "timestamp": t["timestamp"],
            "attributes": attrs,
            "span_details": f"Duration: {round(t['duration_ms'], 1)}ms | Parent: {t['parent_id'] or 'None'} | peer: {attrs.get('peer.service', 'None')}"
        })
    return result

@router.get("/logs")
def get_logs():
    # Return real logs from database
    logs = database.get_recent_logs(minutes=15)
    result = []
    for l in logs:
        attrs = {}
        try:
            if isinstance(l["attributes"], str):
                attrs = json.loads(l["attributes"])
            else:
                attrs = l["attributes"]
        except Exception:
            pass
            
        result.append({
            "timestamp": l["timestamp"],
            "service": l["service_name"],
            "level": l["level"],
            "message": l["message"],
            "trace_id": l["trace_id"],
            "attributes": attrs,
            "log": f"{l['timestamp']} [{l['level']}] {l['message']}"
        })
    return result
