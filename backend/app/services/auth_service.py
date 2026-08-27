import bcrypt
import jwt
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from backend.app.config import settings


class AuthService:
    @staticmethod
    def hash_password(password: str) -> str:
        """
        Hash the plain text password using bcrypt directly (avoids passlib/bcrypt 5.x incompatibility).
        """
        return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """
        Verify the plain text password against the stored bcrypt hash.
        """
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

    @staticmethod
    def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
        """
        Generate a signed JWT token with the given payload.
        """
        to_encode = data.copy()
        expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
        to_encode.update({"exp": expire})
        return jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")

    @staticmethod
    def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
        """
        Decode the JWT token and return the payload dictionary.
        Returns None if the token is invalid or expired.
        """
        try:
            return jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        except jwt.PyJWTError:
            return None
