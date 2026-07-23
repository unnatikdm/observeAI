import time
import httpx
import logging
import threading

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("TrafficGenerator")

def generate_traffic():
    while True:
        try:
            with httpx.Client(timeout=5.0) as client:
                res = client.get("http://api-gateway:8001/checkout")
                logger.info(f"Checkout status: {res.status_code} - {res.text}")
                client.get("http://api-gateway:8001/health")
                client.get("http://payment-service:8002/health")
        except Exception as e:
            logger.error(f"Traffic generation error: {e}")
        time.sleep(1)

if __name__ == "__main__":
    logger.info("Starting real traffic generator...")
    t = threading.Thread(target=generate_traffic, daemon=True)
    t.start()
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        pass
