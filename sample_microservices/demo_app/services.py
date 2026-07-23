import os
import time
import httpx
from fastapi import FastAPI, Request
from opentelemetry import trace, metrics
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.resources import Resource
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.exporter.otlp.proto.grpc.metric_exporter import OTLPMetricExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor
from datetime import datetime

# Configure OTel based on env vars
SERVICE_NAME = os.getenv("OTEL_SERVICE_NAME", "unknown-service")
OTEL_EXPORTER_OTLP_ENDPOINT = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://localhost:4317")

resource = Resource.create({"service.name": SERVICE_NAME})

# Tracer
trace.set_tracer_provider(TracerProvider(resource=resource))
span_processor = BatchSpanProcessor(OTLPSpanExporter(endpoint=OTEL_EXPORTER_OTLP_ENDPOINT, insecure=True))
trace.get_tracer_provider().add_span_processor(span_processor)
tracer = trace.get_tracer(__name__)

# Metrics
metric_reader = PeriodicExportingMetricReader(OTLPMetricExporter(endpoint=OTEL_EXPORTER_OTLP_ENDPOINT, insecure=True))
metrics.set_meter_provider(MeterProvider(resource=resource, metric_readers=[metric_reader]))
meter = metrics.get_meter(__name__)
cpu_metric = meter.create_gauge("system.cpu.utilization", description="CPU utilization")
memory_metric = meter.create_gauge("system.memory.utilization", description="Memory utilization")

# Scenario control
active_scenario = "normal"

app = FastAPI(title=f"{SERVICE_NAME} API")
FastAPIInstrumentor.instrument_app(app)
HTTPXClientInstrumentor().instrument()

@app.post("/scenario")
def set_scenario(payload: dict):
    global active_scenario
    active_scenario = payload.get("scenario", "normal")
    return {"status": "ok", "scenario": active_scenario}

@app.get("/health")
def health():
    # Export dummy OS metrics for this service
    cpu = 15.0
    mem = 30.0
    if active_scenario == "cpu_spike":
        cpu = 95.0
    elif active_scenario == "memory_leak":
        mem = 98.0
    
    cpu_metric.set(cpu)
    memory_metric.set(mem)
    return {"status": "healthy"}

@app.get("/checkout")
async def checkout():
    # Simulate a downstream call to the database or payment service
    async with httpx.AsyncClient() as client:
        try:
            res = await client.get("http://payment-service:8002/process_payment")
            if res.status_code != 200:
                raise Exception(f"Payment failed: {res.status_code}")
        except Exception as e:
            with tracer.start_as_current_span("payment_fallback") as span:
                span.set_attribute("error", True)
                span.record_exception(e)
            return {"status": "error", "message": str(e)}
    return {"status": "success", "order_id": int(time.time())}

@app.get("/process_payment")
def process_payment():
    # Simulate a database call
    with tracer.start_as_current_span("db_query") as span:
        span.set_attribute("db.system", "postgresql")
        span.set_attribute("db.statement", "UPDATE accounts SET balance = balance - 100")
        
        if active_scenario == "db_connection_exhaustion":
            # Simulate high latency & DB error
            time.sleep(2.0)
            span.set_attribute("error", True)
            raise Exception("TimeoutError: QueuePool limit of size 10 reached")
            
        time.sleep(0.1)
    return {"payment": "processed"}
