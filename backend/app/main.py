import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.app.config import settings
from backend.app.database import db_manager
from backend.app.schemas import SystemStatus

# Import route handlers
from backend.app.routes.auth import router as auth_router
from backend.app.routes.detection import router as detection_router
from backend.app.routes.dashboard import router as dashboard_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Modern FastAPI lifespan handler (replaces deprecated on_event)."""
    await db_manager.connect()
    yield
    await db_manager.disconnect()


# Initialize FastAPI ASGI server
app = FastAPI(
    title="AI Media Authenticity Platform API",
    description="Backend forensics engine for detecting manipulated deepfake media.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware — allows the Next.js client running on localhost:3000 to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to specific domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve locally uploaded files as static assets
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Primary API Router
api_router = APIRouter(prefix="/api")

# System health / connection diagnostics
@api_router.get("/", tags=["Root"])
async def get_api_root():
    return {
        "message": "Welcome to the AI Media Authenticity Platform API",
        "docs": "/docs",
        "health_check": "/api/status"
    }

@api_router.get("/status", response_model=SystemStatus, tags=["Diagnostics"])
async def get_system_status():
    return {
        "status": "healthy",
        "database_status": db_manager.status,
        "database_error": db_manager.error_message,
        "storage_provider": settings.STORAGE_PROVIDER,
        "upload_directory": settings.UPLOAD_DIR
    }

# Mount routers under /api prefix
api_router.include_router(auth_router)
api_router.include_router(detection_router)
api_router.include_router(dashboard_router)

app.include_router(api_router)

# Root health check
@app.get("/")
def read_root():
    return {
        "app": "AI Media Authenticity Platform API",
        "version": "1.0.0",
        "status": "active",
        "documentation": "/docs"
    }
