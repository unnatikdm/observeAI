from typing import Dict, Any, List
from datetime import datetime, timedelta
from app.models.schemas import ServiceNode, DependencyEdge, LogEntry, MetricPoint, TraceSpan, Alert

class TelemetrySimulator:
    def __init__(self):
        self.current_scenario = "db_connection_exhaustion"

    def set_scenario(self, scenario_name: str):
        self.current_scenario = scenario_name

    def get_services_data(self) -> List[ServiceNode]:
        now_str = datetime.utcnow().isoformat() + "Z"
        
        if self.current_scenario == "db_connection_exhaustion":
            return [
                ServiceNode(
                    id="api-gateway",
                    name="API Gateway",
                    type="gateway",
                    health="DEGRADED",
                    latency_ms=1850.0,
                    error_rate=0.18,
                    cpu_percent=42.0,
                    memory_percent=55.0,
                    request_volume_rps=1250.0,
                    dependencies=["auth-service", "checkout-service"],
                    recent_alerts=["High Gateway Latency (> 1.5s)", "504 Gateway Timeout Spikes"],
                    top_error_logs=[
                        f"{now_str} [ERROR] Gateway timeout waiting for upstream checkout-service response after 3000ms"
                    ],
                    deployment_time="2026-07-20T10:00:00Z"
                ),
                ServiceNode(
                    id="checkout-service",
                    name="Checkout Service",
                    type="microservice",
                    health="CRITICAL",
                    latency_ms=3420.0,
                    error_rate=0.38,
                    cpu_percent=28.0,  # CPU is normal -> I/O bottleneck!
                    memory_percent=48.0,
                    request_volume_rps=840.0,
                    dependencies=["payment-service", "inventory-service"],
                    recent_alerts=["HTTP 500 Rate > 35%", "Checkout Latency Exceeds SLA"],
                    top_error_logs=[
                        f"{now_str} [ERROR] Call to payment-service failed: Timeout after 3000ms",
                        f"{now_str} [WARN] Active thread pool saturation: 98/100 worker threads waiting on Payment API"
                    ],
                    deployment_time="2026-07-20T08:30:00Z"
                ),
                ServiceNode(
                    id="payment-service",
                    name="Payment Service",
                    type="microservice",
                    health="CRITICAL",
                    latency_ms=3890.0,
                    error_rate=0.45,
                    cpu_percent=32.0,  # CPU normal
                    memory_percent=61.0,
                    request_volume_rps=620.0,
                    dependencies=["postgres-db", "redis-cache"],
                    recent_alerts=["PostgreSQL Connection Pool Exhausted", "Connection Acquire Timeout (> 5000ms)"],
                    top_error_logs=[
                        f"{now_str} [CRITICAL] sqlalchemy.exc.TimeoutError: QueuePool limit of size 20 overflow 10 reached, connection timed out",
                        f"{now_str} [ERROR] Unable to acquire connection from pool for transaction tx_948123 within 5.0s",
                        f"{now_str} [ERROR] Payment process abort: Database connection pool fully saturated (100/100 connections in active state)"
                    ],
                    deployment_time="2026-07-19T14:00:00Z"
                ),
                ServiceNode(
                    id="postgres-db",
                    name="PostgreSQL Database",
                    type="database",
                    health="CRITICAL",
                    latency_ms=420.0,
                    error_rate=0.12,
                    cpu_percent=88.0,
                    memory_percent=82.0,
                    request_volume_rps=2400.0,
                    dependencies=[],
                    recent_alerts=["Active Connections at 100% capacity", "Slow Query Lock Contention detected"],
                    top_error_logs=[
                        f"{now_str} [FATAL] sorry, too many clients already (max_connections=100)",
                        f"{now_str} [LOG] Process 4912 waiting for ExclusiveLock on relation orders in tx 1042918"
                    ],
                    deployment_time="2026-06-01T00:00:00Z"
                ),
                ServiceNode(
                    id="redis-cache",
                    name="Redis Cache",
                    type="cache",
                    health="HEALTHY",
                    latency_ms=1.8,
                    error_rate=0.0,
                    cpu_percent=12.0,
                    memory_percent=34.0,
                    request_volume_rps=4100.0,
                    dependencies=[],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-06-01T00:00:00Z"
                ),
                ServiceNode(
                    id="auth-service",
                    name="Auth Service",
                    type="microservice",
                    health="HEALTHY",
                    latency_ms=22.0,
                    error_rate=0.001,
                    cpu_percent=18.0,
                    memory_percent=42.0,
                    request_volume_rps=1500.0,
                    dependencies=["redis-cache"],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-07-18T11:00:00Z"
                )
            ]
        elif self.current_scenario == "auth_memory_leak":
            return [
                ServiceNode(
                    id="api-gateway",
                    name="API Gateway",
                    type="gateway",
                    health="DEGRADED",
                    latency_ms=850.0,
                    error_rate=0.25,
                    cpu_percent=35.0,
                    memory_percent=50.0,
                    request_volume_rps=1200.0,
                    dependencies=["auth-service", "checkout-service"],
                    recent_alerts=["502 Bad Gateway Rate > 20%"],
                    top_error_logs=[f"{now_str} [ERROR] 502 Bad Gateway: Upstream auth-service closed connection prematurely"],
                    deployment_time="2026-07-20T10:00:00Z"
                ),
                ServiceNode(
                    id="auth-service",
                    name="Auth Service",
                    type="microservice",
                    health="CRITICAL",
                    latency_ms=2100.0,
                    error_rate=0.60,
                    cpu_percent=98.0,
                    memory_percent=96.5,
                    request_volume_rps=1400.0,
                    dependencies=["redis-cache"],
                    recent_alerts=["Memory Usage > 95%", "OOMKilled Process Warning", "GC Stop-the-World Pauses > 4s"],
                    top_error_logs=[
                        f"{now_str} [CRITICAL] java.lang.OutOfMemoryError: Java heap space",
                        f"{now_str} [ERROR] Heap utilization at 98.4%. GC spent 8.2s in full pause"
                    ],
                    deployment_time="2026-07-20T11:30:00Z"  # Recent deployment!
                ),
                ServiceNode(
                    id="checkout-service",
                    name="Checkout Service",
                    type="microservice",
                    health="HEALTHY",
                    latency_ms=45.0,
                    error_rate=0.002,
                    cpu_percent=25.0,
                    memory_percent=40.0,
                    request_volume_rps=800.0,
                    dependencies=["payment-service"],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-07-20T08:30:00Z"
                ),
                ServiceNode(
                    id="payment-service",
                    name="Payment Service",
                    type="microservice",
                    health="HEALTHY",
                    latency_ms=65.0,
                    error_rate=0.001,
                    cpu_percent=30.0,
                    memory_percent=55.0,
                    request_volume_rps=600.0,
                    dependencies=["postgres-db"],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-07-19T14:00:00Z"
                ),
                ServiceNode(
                    id="postgres-db",
                    name="PostgreSQL Database",
                    type="database",
                    health="HEALTHY",
                    latency_ms=12.0,
                    error_rate=0.0,
                    cpu_percent=22.0,
                    memory_percent=45.0,
                    request_volume_rps=800.0,
                    dependencies=[],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-06-01T00:00:00Z"
                ),
                ServiceNode(
                    id="redis-cache",
                    name="Redis Cache",
                    type="cache",
                    health="HEALTHY",
                    latency_ms=1.5,
                    error_rate=0.0,
                    cpu_percent=10.0,
                    memory_percent=30.0,
                    request_volume_rps=3000.0,
                    dependencies=[],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-06-01T00:00:00Z"
                )
            ]
        else: # Default normal/healthy
            return [
                ServiceNode(
                    id="api-gateway",
                    name="API Gateway",
                    type="gateway",
                    health="HEALTHY",
                    latency_ms=25.0,
                    error_rate=0.001,
                    cpu_percent=22.0,
                    memory_percent=40.0,
                    request_volume_rps=1500.0,
                    dependencies=["auth-service", "checkout-service"],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-07-20T10:00:00Z"
                ),
                ServiceNode(
                    id="checkout-service",
                    name="Checkout Service",
                    type="microservice",
                    health="HEALTHY",
                    latency_ms=38.0,
                    error_rate=0.001,
                    cpu_percent=28.0,
                    memory_percent=45.0,
                    request_volume_rps=900.0,
                    dependencies=["payment-service"],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-07-20T08:30:00Z"
                ),
                ServiceNode(
                    id="payment-service",
                    name="Payment Service",
                    type="microservice",
                    health="HEALTHY",
                    latency_ms=52.0,
                    error_rate=0.0005,
                    cpu_percent=30.0,
                    memory_percent=50.0,
                    request_volume_rps=700.0,
                    dependencies=["postgres-db", "redis-cache"],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-07-19T14:00:00Z"
                ),
                ServiceNode(
                    id="postgres-db",
                    name="PostgreSQL Database",
                    type="database",
                    health="HEALTHY",
                    latency_ms=14.0,
                    error_rate=0.0,
                    cpu_percent=25.0,
                    memory_percent=55.0,
                    request_volume_rps=1800.0,
                    dependencies=[],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-06-01T00:00:00Z"
                ),
                ServiceNode(
                    id="redis-cache",
                    name="Redis Cache",
                    type="cache",
                    health="HEALTHY",
                    latency_ms=1.2,
                    error_rate=0.0,
                    cpu_percent=12.0,
                    memory_percent=32.0,
                    request_volume_rps=4000.0,
                    dependencies=[],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-06-01T00:00:00Z"
                ),
                ServiceNode(
                    id="auth-service",
                    name="Auth Service",
                    type="microservice",
                    health="HEALTHY",
                    latency_ms=18.0,
                    error_rate=0.0002,
                    cpu_percent=15.0,
                    memory_percent=38.0,
                    request_volume_rps=1600.0,
                    dependencies=["redis-cache"],
                    recent_alerts=[],
                    top_error_logs=[],
                    deployment_time="2026-07-18T11:00:00Z"
                )
            ]

    def get_edges(self) -> List[DependencyEdge]:
        if self.current_scenario == "db_connection_exhaustion":
            return [
                DependencyEdge(source="api-gateway", target="checkout-service", latency_ms=1850.0, call_rate_rps=840.0, error_rate=0.38, status="FAILING"),
                DependencyEdge(source="api-gateway", target="auth-service", latency_ms=22.0, call_rate_rps=1500.0, error_rate=0.001, status="NORMAL"),
                DependencyEdge(source="checkout-service", target="payment-service", latency_ms=3420.0, call_rate_rps=620.0, error_rate=0.45, status="FAILING"),
                DependencyEdge(source="payment-service", target="postgres-db", latency_ms=3890.0, call_rate_rps=620.0, error_rate=0.45, status="FAILING"),
                DependencyEdge(source="payment-service", target="redis-cache", latency_ms=1.8, call_rate_rps=1200.0, error_rate=0.0, status="NORMAL"),
                DependencyEdge(source="auth-service", target="redis-cache", latency_ms=1.5, call_rate_rps=1500.0, error_rate=0.0, status="NORMAL"),
            ]
        else:
            return [
                DependencyEdge(source="api-gateway", target="checkout-service", latency_ms=38.0, call_rate_rps=900.0, error_rate=0.001, status="NORMAL"),
                DependencyEdge(source="api-gateway", target="auth-service", latency_ms=18.0, call_rate_rps=1600.0, error_rate=0.0002, status="NORMAL"),
                DependencyEdge(source="checkout-service", target="payment-service", latency_ms=52.0, call_rate_rps=700.0, error_rate=0.0005, status="NORMAL"),
                DependencyEdge(source="payment-service", target="postgres-db", latency_ms=14.0, call_rate_rps=700.0, error_rate=0.0, status="NORMAL"),
                DependencyEdge(source="payment-service", target="redis-cache", latency_ms=1.8, call_rate_rps=1200.0, error_rate=0.0, status="NORMAL"),
                DependencyEdge(source="auth-service", target="redis-cache", latency_ms=1.2, call_rate_rps=1600.0, error_rate=0.0, status="NORMAL"),
            ]

simulator = TelemetrySimulator()
