import time
import httpx
import json

BASE_URL = "http://localhost:8000"
API_PREFIX = "/api/v1"

def run_tests():
    print("Starting backend API validation tests...")
    
    # 1. Start check root
    try:
        res = httpx.get(f"{BASE_URL}/")
        print(f"GET /: {res.status_code} - {res.json()}")
        assert res.status_code == 200
    except Exception as e:
        print(f"FastAPI backend is not running: {e}")
        print("Please start the FastAPI backend server first (python run.py)")
        return

    # 2. Inject sample metrics
    print("\n1. Testing OTLP Ingestion...")
    metrics_payload = {
        "resourceMetrics": [
            {
                "resource": {"attributes": [{"key": "service.name", "value": {"stringValue": "payment-service"}}]},
                "scopeMetrics": [
                    {
                        "metrics": [
                            {
                                "name": "db_connections",
                                "gauge": {
                                    "dataPoints": [
                                        {
                                            "timeUnixNano": str(time.time_ns()),
                                            "asDouble": 85.0
                                        }
                                    ]
                                }
                            }
                        ]
                    }
                ]
            }
        ]
    }
    res = httpx.post(f"{BASE_URL}/v1/metrics", json=metrics_payload)
    print(f"POST /v1/metrics: {res.status_code} - {res.json()}")
    assert res.status_code == 200

    # Inject sample traces
    traces_payload = {
        "resourceSpans": [
            {
                "resource": {"attributes": [{"key": "service.name", "value": {"stringValue": "payment-service"}}]},
                "scopeSpans": [
                    {
                        "spans": [
                            {
                                "traceId": "1234567890abcdef1234567890abcdef",
                                "spanId": "abcdef1234567890",
                                "name": "POST /charge",
                                "startTimeUnixNano": str(time.time_ns() - 3890000000),
                                "endTimeUnixNano": str(time.time_ns()),
                                "status": {"code": 2, "message": "sqlalchemy TimeoutError"}
                            }
                        ]
                    }
                ]
            }
        ]
    }
    res = httpx.post(f"{BASE_URL}/v1/traces", json=traces_payload)
    print(f"POST /v1/traces: {res.status_code} - {res.json()}")
    assert res.status_code == 200

    # Inject sample log
    logs_payload = {
        "resourceLogs": [
            {
                "resource": {"attributes": [{"key": "service.name", "value": {"stringValue": "payment-service"}}]},
                "scopeLogs": [
                    {
                        "logRecords": [
                            {
                                "timeUnixNano": str(time.time_ns()),
                                "severityText": "CRITICAL",
                                "body": {"stringValue": "sqlalchemy.exc.TimeoutError: QueuePool limit overflow 10 reached"}
                            }
                        ]
                    }
                ]
            }
        ]
    }
    res = httpx.post(f"{BASE_URL}/v1/logs", json=logs_payload)
    print(f"POST /v1/logs: {res.status_code} - {res.json()}")
    assert res.status_code == 200

    # 3. Test Raw Telemetry endpoints
    print("\n2. Testing Raw Telemetry Endpoints...")
    res = httpx.get(f"{BASE_URL}{API_PREFIX}/metrics")
    print(f"GET {API_PREFIX}/metrics: {res.status_code} - Ingested metric count: {len(res.json())}")
    assert res.status_code == 200
    
    res = httpx.get(f"{BASE_URL}{API_PREFIX}/traces")
    print(f"GET {API_PREFIX}/traces: {res.status_code} - Ingested trace count: {len(res.json())}")
    assert res.status_code == 200
    
    res = httpx.get(f"{BASE_URL}{API_PREFIX}/logs")
    print(f"GET {API_PREFIX}/logs: {res.status_code} - Ingested log count: {len(res.json())}")
    assert res.status_code == 200

    # 4. Test Dependency Graph
    print("\n3. Testing Dependency Graph...")
    res = httpx.get(f"{BASE_URL}{API_PREFIX}/graph")
    print(f"GET {API_PREFIX}/graph: {res.status_code} - Root cause service: {res.json().get('root_cause_node_id')}")
    assert res.status_code == 200

    # 5. Test AI Incident Investigator
    print("\n4. Testing AI Incident Investigator...")
    res = httpx.post(f"{BASE_URL}{API_PREFIX}/investigate?scenario=db_connection_exhaustion")
    print(f"POST {API_PREFIX}/investigate: {res.status_code} - Diagnosed root cause: {res.json().get('root_cause')}")
    assert res.status_code == 200

    # 6. Test Business Impact
    print("\n5. Testing Business Impact...")
    res = httpx.post(f"{BASE_URL}{API_PREFIX}/impact?scenario=db_connection_exhaustion")
    print(f"POST {API_PREFIX}/impact: {res.status_code} - Severity: {res.json().get('severity')} | Risk: {res.json().get('sla_breach_risk')}")
    assert res.status_code == 200

    # 7. Test Operational Runbook
    print("\n6. Testing Operational Runbook...")
    res = httpx.post(f"{BASE_URL}{API_PREFIX}/runbook?scenario=db_connection_exhaustion")
    print(f"POST {API_PREFIX}/runbook: {res.status_code} - Runbook ID: {res.json().get('runbook_id')} - Steps: {len(res.json().get('recovery_steps', []))}")
    assert res.status_code == 200

    # 8. Test Postmortem Report
    print("\n7. Testing Postmortem Generator...")
    res = httpx.post(f"{BASE_URL}{API_PREFIX}/postmortem?scenario=db_connection_exhaustion")
    print(f"POST {API_PREFIX}/postmortem: {res.status_code} - Postmortem ID: {res.json().get('postmortem_id')}")
    assert res.status_code == 200

    print("\nAPI validation test suite completed successfully! All endpoints verified.")

if __name__ == "__main__":
    run_tests()
