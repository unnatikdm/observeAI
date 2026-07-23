import os
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv()

class Settings(BaseModel):
    PROJECT_NAME: str = "ObserveAI"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api/v1"
    
    # AI Credentials
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    
    # SigNoz API integration
    SIGNOZ_API_URL: str = os.getenv("SIGNOZ_API_URL", "http://localhost:3301/api/v1")
    SIGNOZ_API_KEY: str = os.getenv("SIGNOZ_API_KEY", "")
    
    # ML thresholds
    ANOMALY_THRESHOLD: float = float(os.getenv("ANOMALY_THRESHOLD", "-0.2"))
    ZSCORE_THRESHOLD: float = float(os.getenv("ZSCORE_THRESHOLD", "2.5"))

settings = Settings()
