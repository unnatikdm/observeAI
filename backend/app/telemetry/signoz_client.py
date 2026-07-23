import logging
import clickhouse_connect
from typing import Dict, List, Any, Optional
from app.config import settings
from datetime import datetime, timedelta, timezone

logger = logging.getLogger("ObserveAI.SigNozClient")

class SigNozClient:
    def __init__(self):
        # We now query ClickHouse directly instead of the legacy SigNoz UI API
        self.host = "localhost"
        self.port = 8123
        self.username = "default"
        self.password = ""
        self._client = None

    def _get_client(self):
        if not self._client:
            try:
                self._client = clickhouse_connect.get_client(
                    host=self.host, port=self.port, username=self.username, password=self.password
                )
            except Exception as e:
                logger.error(f"Failed to connect to ClickHouse: {e}")
        return self._client

    async def get_metrics(self, service_name: Optional[str] = None, metric_name: Optional[str] = None, minutes: int = 15) -> List[Dict[str, Any]]:
        """Queries ClickHouse natively for recent metrics."""
        client = self._get_client()
        if not client:
            return []
            
        try:
            # We query the generic samples_v4 table used by signoz metric exporter
            query = f"""
            SELECT metric_name, toStartOfMinute(toDateTime(toUInt32(unix_milli/1000))) as time, avg(value) as avg_value
            FROM signoz_metrics.samples_v4
            WHERE unix_milli >= (toUnixTimestamp(now() - INTERVAL {minutes} MINUTE) * 1000)
            """
            if service_name:
                # We need to filter by service_name inside labels or just group it if simple.
                pass
            if metric_name:
                query += f" AND metric_name = '{metric_name}'"
                
            query += " GROUP BY metric_name, time ORDER BY time DESC LIMIT 100"
            
            result = client.query(query)
            
            metrics = []
            for row in result.result_rows:
                metrics.append({
                    "metric_name": row[0],
                    "timestamp": str(row[1]),
                    "value": row[2]
                })
            
            logger.info("Successfully fetched metrics from ClickHouse")
            return metrics
        except Exception as e:
            logger.error(f"ClickHouse query failed: {e}")
            return []

    async def get_traces(self, minutes: int = 15) -> List[Dict[str, Any]]:
        """Queries ClickHouse natively for traces."""
        client = self._get_client()
        if not client:
            return []
            
        try:
            query = f"""
            SELECT traceID, spanID, serviceName, name, durationNano, statusCode
            FROM signoz_traces.signoz_index_v2
            WHERE timestamp >= now() - INTERVAL {minutes} MINUTE
            ORDER BY timestamp DESC LIMIT 100
            """
            result = client.query(query)
            
            traces = []
            for row in result.result_rows:
                traces.append({
                    "trace_id": row[0],
                    "span_id": row[1],
                    "service_name": row[2],
                    "name": row[3],
                    "duration_ms": row[4] / 1e6 if row[4] else 0,
                    "status_code": row[5]
                })
            
            logger.info("Successfully fetched traces from ClickHouse")
            return traces
        except Exception as e:
            logger.error(f"ClickHouse query failed: {e}")
            return []

    async def get_logs(self, level: Optional[str] = None, minutes: int = 15) -> List[Dict[str, Any]]:
        """Queries ClickHouse natively for logs."""
        client = self._get_client()
        if not client:
            return []
            
        try:
            query = f"""
            SELECT timestamp, severity_text, body, attributes_string_key, attributes_string_value
            FROM signoz_logs.logs
            WHERE timestamp >= (toUnixTimestamp(now() - INTERVAL {minutes} MINUTE) * 1000000000)
            """
            if level:
                query += f" AND severity_text = '{level}'"
                
            query += " ORDER BY timestamp DESC LIMIT 100"
            
            result = client.query(query)
            
            logs = []
            for row in result.result_rows:
                logs.append({
                    "timestamp": str(row[0]),
                    "level": row[1],
                    "message": row[2],
                    "attributes": dict(zip(row[3], row[4])) if row[3] and row[4] else {}
                })
            
            logger.info("Successfully fetched logs from ClickHouse")
            return logs
        except Exception as e:
            logger.error(f"ClickHouse query failed: {e}")
            return []

signoz_client = SigNozClient()
