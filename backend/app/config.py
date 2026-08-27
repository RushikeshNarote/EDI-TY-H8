import os
from pathlib import Path
from pydantic_settings import BaseSettings
from pydantic import ConfigDict

# Base directories
BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent

class Settings(BaseSettings):
    # API Server Settings
    PORT: int = 8000
    HOST: str = "127.0.0.1"
    
    # JWT Authentication Settings
    SECRET_KEY: str = "change_this_to_a_secure_random_string_in_production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    
    # Database Settings
    MONGODB_URI: str = ""
    
    # Storage Settings
    STORAGE_PROVIDER: str = "local"  # "local" or "firebase"
    UPLOAD_DIR: str = str(BACKEND_DIR / "uploads")

    model_config = ConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

# Ensure uploads folder exists if using local storage
if settings.STORAGE_PROVIDER == "local":
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
