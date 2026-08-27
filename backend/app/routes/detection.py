import uuid
import datetime
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from backend.app.schemas import UploadResponse, AnalysisDetailResponse, HistoryItem
from backend.app.database import get_db, db_manager
from backend.app.middleware import get_current_user
from backend.app.services.storage_service import storage_provider

# Import the detectors
from ai_models.image.detector import EmptyImageDetector
from ai_models.video.detector import EmptyVideoDetector
from ai_models.audio.detector import EmptyAudioDetector

router = APIRouter(prefix="/detection", tags=["Forensic Detection"])

# Initialize detectors
image_detector = EmptyImageDetector()
video_detector = EmptyVideoDetector()
audio_detector = EmptyAudioDetector()

@router.post("/upload/{media_type}", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_media(
    media_type: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    if media_type not in ["image", "video", "audio"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported media type. Must be 'image', 'video' or 'audio'."
        )
    
    # Read file content and generate a unique filename
    file_bytes = await file.read()
    file_uuid = str(uuid.uuid4())
    extension = file.filename.split(".")[-1] if "." in file.filename else ""
    filename = f"{file_uuid}.{extension}" if extension else file_uuid
    
    # Save the file using the active StorageProvider
    media_url = await storage_provider.save_file(file_bytes, filename)
    
    # Initialize Phase 1 empty contracts
    ai_status = "unavailable"
    classifier_name = ""
    message = "Deepfake AI model not configured."
    
    if media_type == "image":
        classifier_name = "ImageDeepfakeCNN"
    elif media_type == "video":
        classifier_name = "VideoTemporalMesoNet"
    elif media_type == "audio":
        classifier_name = "AudioSpectrogramResNet"
        
    analysis_doc = {
        "user_id": current_user["id"],
        "media_type": media_type,
        "filename": file.filename,
        "media_url": media_url,
        "status": "completed",  # Completed Phase 1 (no background processing needed)
        "created_at": datetime.datetime.utcnow(),
        "ai_classification": {
            "model_status": ai_status,
            "classifier_name": classifier_name,
            "message": message,
            "predictions": {}
        },
        "forensic_analysis": {
            "ela_status": "not_implemented_phase_1",
            "noise_status": "not_implemented_phase_1",
            "signals": {}
        },
        "metadata_analysis": {
            "metadata": {
                "file_size_bytes": len(file_bytes),
                "content_type": file.content_type,
                "forensic_status": "Exif and forensic extractors loaded in Phase 2."
            }
        },
        "explainability": {
            "heatmap_url": None,
            "explanation": "Grad-CAM explanation is disabled since model weights are not loaded."
        }
    }
    
    if db is not None:
        # Write to database
        result = await db.analyses.insert_one(analysis_doc)
        analysis_id = str(result.inserted_id)
    else:
        # DB Offline: generate transient UUID for UI testing
        analysis_id = f"transient-{uuid.uuid4()}"
        analysis_doc["_id"] = analysis_id
        # Cache transient doc globally in memory for simple testing without MongoDB
        if not hasattr(router, "_transient_db"):
            router._transient_db = {}
        router._transient_db[analysis_id] = analysis_doc
        
    return {
        "id": analysis_id,
        "filename": file.filename,
        "media_type": media_type,
        "status": "completed",
        "created_at": analysis_doc["created_at"]
    }

@router.get("/analysis/{analysis_id}", response_model=AnalysisDetailResponse)
async def get_analysis(
    analysis_id: str,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    doc = None
    
    # Try fetching from DB
    if db is not None:
        from bson import ObjectId
        try:
            doc = await db.analyses.find_one({"_id": ObjectId(analysis_id), "user_id": current_user["id"]})
        except Exception:
            pass
            
    # Try fetching from transient memory fallback
    if doc is None and hasattr(router, "_transient_db"):
        doc = router._transient_db.get(analysis_id)
        if doc and doc["user_id"] != current_user["id"]:
            doc = None

    if doc is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Forensic analysis report not found."
        )
        
    # Map raw doc to Response Schema
    return {
        "id": str(doc.get("_id") or analysis_id),
        "user_id": doc["user_id"],
        "media_type": doc["media_type"],
        "filename": doc["filename"],
        "media_url": doc["media_url"],
        "status": doc["status"],
        "created_at": doc["created_at"],
        "ai_classification": doc["ai_classification"],
        "forensic_analysis": doc["forensic_analysis"],
        "metadata_analysis": doc["metadata_analysis"],
        "explainability": doc["explainability"]
    }

@router.get("/history", response_model=List[HistoryItem])
async def get_history(
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    history = []
    
    if db is not None:
        try:
            cursor = db.analyses.find({"user_id": current_user["id"]}).sort("created_at", -1)
            async for doc in cursor:
                history.append({
                    "id": str(doc["_id"]),
                    "media_type": doc["media_type"],
                    "filename": doc["filename"],
                    "status": doc["status"],
                    "created_at": doc["created_at"]
                })
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Database query error: {e}"
            )
    else:
        # DB Offline: Return transient in-memory items
        if hasattr(router, "_transient_db"):
            for aid, doc in router._transient_db.items():
                if doc["user_id"] == current_user["id"]:
                    history.append({
                        "id": aid,
                        "media_type": doc["media_type"],
                        "filename": doc["filename"],
                        "status": doc["status"],
                        "created_at": doc["created_at"]
                    })
                    
    return history

@router.delete("/analysis/{analysis_id}", status_code=status.HTTP_200_OK)
async def delete_analysis(
    analysis_id: str,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    deleted = False
    media_url = None
    
    if db is not None:
        from bson import ObjectId
        try:
            doc = await db.analyses.find_one({"_id": ObjectId(analysis_id), "user_id": current_user["id"]})
            if doc:
                media_url = doc.get("media_url")
                result = await db.analyses.delete_one({"_id": ObjectId(analysis_id)})
                deleted = result.deleted_count > 0
        except Exception:
            pass
    else:
        # Transient DB
        if hasattr(router, "_transient_db") and analysis_id in router._transient_db:
            doc = router._transient_db[analysis_id]
            if doc["user_id"] == current_user["id"]:
                media_url = doc.get("media_url")
                del router._transient_db[analysis_id]
                deleted = True
                
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis record not found or access denied."
        )
        
    # Clean up local file if present
    if media_url:
        await storage_provider.delete_file(media_url)
        
    return {"message": "Forensic analysis record successfully deleted."}
