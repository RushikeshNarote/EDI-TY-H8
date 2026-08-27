from fastapi import APIRouter, Depends
from backend.app.schemas import DashboardStats, HistoryItem
from backend.app.database import get_db, db_manager
from backend.app.middleware import get_current_user
from backend.app.routes.detection import router as detection_router

router = APIRouter(prefix="/dashboard", tags=["Forensic Dashboard"])

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    total_uploads = 0
    recent_analyses = []
    
    # 1. Database is online
    if db is not None:
        try:
            # Get total count for current user
            total_uploads = await db.analyses.count_documents({"user_id": current_user["id"]})
            
            # Get 5 most recent analyses
            cursor = db.analyses.find({"user_id": current_user["id"]}).sort("created_at", -1).limit(5)
            async for doc in cursor:
                recent_analyses.append({
                    "id": str(doc["_id"]),
                    "media_type": doc["media_type"],
                    "filename": doc["filename"],
                    "status": doc["status"],
                    "created_at": doc["created_at"]
                })
        except Exception:
            pass
            
    # 2. Database is offline (fallback to transient memory in routing module)
    else:
        if hasattr(detection_router, "_transient_db"):
            transient_items = []
            for aid, doc in detection_router._transient_db.items():
                if doc["user_id"] == current_user["id"]:
                    transient_items.append(doc)
            
            total_uploads = len(transient_items)
            
            # Sort transient items by created_at descending
            transient_items.sort(key=lambda x: x["created_at"], reverse=True)
            for doc in transient_items[:5]:
                recent_analyses.append({
                    "id": doc["_id"],
                    "media_type": doc["media_type"],
                    "filename": doc["filename"],
                    "status": doc["status"],
                    "created_at": doc["created_at"]
                })
                
    return {
        "total_uploads": total_uploads,
        "db_status": db_manager.status,
        "recent_analyses": recent_analyses
    }
