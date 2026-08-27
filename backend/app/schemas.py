from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Dict, Any, List, Optional
from datetime import datetime

# ==========================================
# AUTH SCHEMAS
# ==========================================
class UserRegister(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    username_or_email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[str] = None
    username: Optional[str] = None

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    username: str
    created_at: datetime


# ==========================================
# SYSTEM STATUS SCHEMA
# ==========================================
class SystemStatus(BaseModel):
    status: str
    database_status: str
    database_error: Optional[str] = None
    storage_provider: str
    upload_directory: str

# ==========================================
# DETECTION & FORENSICS SCHEMAS
# ==========================================
class AIClassification(BaseModel):
    model_status: str = "unavailable"  # "unavailable" or "configured"
    classifier_name: str
    message: str
    predictions: Dict[str, float] = {}

class ForensicAnalysis(BaseModel):
    ela_status: str = "not_implemented_phase_1"
    noise_status: str = "not_implemented_phase_1"
    signals: Dict[str, Any] = {}

class MetadataAnalysis(BaseModel):
    metadata: Dict[str, Any] = {}

class Explainability(BaseModel):
    heatmap_url: Optional[str] = None
    explanation: Optional[str] = None

class AnalysisDetailResponse(BaseModel):
    id: str
    user_id: str
    media_type: str
    filename: str
    media_url: str
    status: str
    created_at: datetime
    
    # Decoupled forensic signals
    ai_classification: AIClassification
    forensic_analysis: ForensicAnalysis
    metadata_analysis: MetadataAnalysis
    explainability: Explainability

class UploadResponse(BaseModel):
    id: str
    filename: str
    media_type: str
    status: str
    created_at: datetime

# ==========================================
# HISTORY & DASHBOARD SCHEMAS
# ==========================================
class HistoryItem(BaseModel):
    id: str
    media_type: str
    filename: str
    status: str
    created_at: datetime

class DashboardStats(BaseModel):
    total_uploads: int
    db_status: str
    recent_analyses: List[HistoryItem]
