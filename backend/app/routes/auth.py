import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from backend.app.schemas import UserRegister, UserLogin, Token, UserResponse
from backend.app.database import get_db, db_manager
from backend.app.services.auth_service import AuthService
from backend.app.middleware import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister, db = Depends(get_db)):
    # Check DB online status
    if db is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection is offline: {db_manager.error_message or 'No connection context.'}"
        )
    
    # Check if user already exists (by email)
    existing_email = await db.users.find_one({"email": user_data.email})
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email is already registered."
        )
        
    # Check if user already exists (by username)
    existing_username = await db.users.find_one({"username": user_data.username})
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this username is already registered."
        )
        
    # Create user document
    password_hash = AuthService.hash_password(user_data.password)
    new_user = {
        "email": user_data.email,
        "username": user_data.username,
        "password_hash": password_hash,
        "created_at": datetime.datetime.utcnow()
    }
    
    result = await db.users.insert_one(new_user)
    
    return {
        "id": str(result.inserted_id),
        "email": user_data.email,
        "username": user_data.username,
        "created_at": new_user["created_at"]
    }

@router.post("/login", response_model=Token)
async def login(credentials: UserLogin, db = Depends(get_db)):
    if db is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection is offline: {db_manager.error_message or 'No connection context.'}"
        )
        
    # Search user by email or username
    user = await db.users.find_one({
        "$or": [
            {"email": credentials.username_or_email},
            {"username": credentials.username_or_email}
        ]
    })
    
    if not user or not AuthService.verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password."
        )
        
    # Create token payload
    token_data = {
        "user_id": str(user["_id"]),
        "username": user["username"],
        "email": user["email"]
    }
    
    token = AuthService.create_access_token(token_data)
    
    return {
        "access_token": token,
        "token_type": "bearer"
    }

@router.get("/me", response_model=UserResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "email": current_user["email"],
        "username": current_user["username"],
        "created_at": current_user.get("created_at", datetime.datetime.utcnow())
    }
