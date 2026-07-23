from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api import incidents, graph, telemetry_api, runbooks, impact_api, postmortem_api

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="ObserveAI - AI-Powered Autonomous Incident Intelligence Platform Backend"
)

# Enable CORS for Next.js / Vite React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(incidents.router, prefix=settings.API_PREFIX)
app.include_router(graph.router, prefix=settings.API_PREFIX)
app.include_router(telemetry_api.router, prefix=settings.API_PREFIX)
app.include_router(runbooks.router, prefix=settings.API_PREFIX)
app.include_router(impact_api.router, prefix=settings.API_PREFIX)
app.include_router(postmortem_api.router, prefix=settings.API_PREFIX)

@app.get("/")
def root():
    return {
        "platform": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "Operational",
        "docs_url": "/docs"
    }
