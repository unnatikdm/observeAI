import httpx
import logging
import json
from typing import Dict, List, Any, Optional
from app.config import settings

logger = logging.getLogger("ObserveAI.SigNozClient")

class SigNozClient:
    def __init__(self):
        self.api_url = settings.SIGNOZ_API_URL
        self.api_key = settings.SIGNOZ_API_KEY
        self.headers = {}
        if self.api_key:
            self.headers["Authorization"] = f"Bearer {self.api_key}"

    async def get_metrics(self, service_name: Optional[str] = None, metric_name: Optional[str] = None, minutes: int = 15) -> List[Dict[str, Any]]:
        """
        Queries SigNoz for recent metrics. No fallbacks.
        """
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                params = {
                    "service": service_name,
                    "metric": metric_name,
                    "step": 60,
                    "minutes": minutes
                }
                response = await client.get(f"{self.api_url}/metrics", params=params, headers=self.headers)
                if response.status_code == 200:
                    logger.info("Successfully fetched metrics from SigNoz")
                    return response.json()
                else:
                    logger.error(f"SigNoz returned status code {response.status_code}")
                    return []
        except Exception as e:
            logger.error(f"SigNoz connection failed: {e}")
            return []

    async def get_traces(self, minutes: int = 15) -> List[Dict[str, Any]]:
        """
        Queries SigNoz for traces. No fallbacks.
        """
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                params = {"minutes": minutes}
                response = await client.get(f"{self.api_url}/traces", params=params, headers=self.headers)
                if response.status_code == 200:
                    logger.info("Successfully fetched traces from SigNoz")
                    return response.json()
                else:
                    logger.error(f"SigNoz returned status code {response.status_code}")
                    return []
        except Exception as e:
            logger.error(f"SigNoz connection failed: {e}")
            return []

    async def get_logs(self, level: Optional[str] = None, minutes: int = 15) -> List[Dict[str, Any]]:
        """
        Queries SigNoz for logs. No fallbacks.
        """
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                params = {"level": level, "minutes": minutes}
                response = await client.get(f"{self.api_url}/logs", params=params, headers=self.headers)
                if response.status_code == 200:
                    logger.info("Successfully fetched logs from SigNoz")
                    return response.json()
                else:
                    logger.error(f"SigNoz returned status code {response.status_code}")
                    return []
        except Exception as e:
            logger.error(f"SigNoz connection failed: {e}")
            return []

signoz_client = SigNozClient()
