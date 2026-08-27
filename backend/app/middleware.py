import logging
from typing import Optional
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from backend.app.services.auth_service import AuthService
from backend.app.database import get_db

# Configure application logs
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("app.middleware")

# Security Bearer extractor
security_bearer = HTTPBearer(auto_error=False)

async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
    db = Depends(get_db)
):
    """
    HTTP Security dependency verifying incoming JWT.
    If database is offline, validates token signature and returns claims as raw dict.
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization credentials are missing. Please log in.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    payload = AuthService.decode_access_token(token)
    
    if not payload or "user_id" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or signature invalid. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload["user_id"]
    username = payload["username"]
    
    # If Database is online, verify user document exists
    if db is not None:
        from bson import ObjectId
        try:
            user = await db.users.find_one({"_id": ObjectId(user_id)})
            if user:
                user["id"] = str(user["_id"])
                return user
        except Exception as e:
            logger.error(f"Error querying user during auth check: {e}")
    
    # Graceful fallback: return token identity when DB is offline or user lookup fails
    return {
        "id": user_id,
        "username": username,
        "email": payload.get("email", ""),
        "db_fallback": True
    }
