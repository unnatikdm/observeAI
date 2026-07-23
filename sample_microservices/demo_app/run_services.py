import uvicorn
import threading
import sys
import os

def run_api_gateway():
    os.environ["OTEL_SERVICE_NAME"] = "api-gateway"
    os.environ.setdefault("OTEL_EXPORTER_OTLP_ENDPOINT", "http://otel-collector:4317")
    uvicorn.run("services:app", host="0.0.0.0", port=8001, log_level="info")

def run_payment_service():
    os.environ["OTEL_SERVICE_NAME"] = "payment-service"
    os.environ.setdefault("OTEL_EXPORTER_OTLP_ENDPOINT", "http://otel-collector:4317")
    uvicorn.run("services:app", host="0.0.0.0", port=8002, log_level="info")

if __name__ == "__main__":
    t1 = threading.Thread(target=run_api_gateway, daemon=True)
    t2 = threading.Thread(target=run_payment_service, daemon=True)
    
    t1.start()
    t2.start()
    
    try:
        t1.join()
        t2.join()
    except KeyboardInterrupt:
        sys.exit(0)
