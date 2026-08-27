import pytest
from backend.app.services.auth_service import AuthService

def test_password_hashing():
    password = "SecurePass123!"
    hashed = AuthService.hash_password(password)
    
    assert hashed != password
    assert AuthService.verify_password(password, hashed) is True
    assert AuthService.verify_password("wrongpassword", hashed) is False

def test_jwt_token_creation_and_decoding():
    payload = {"user_id": "test_id_999", "username": "test_user"}
    token = AuthService.create_access_token(payload)
    
    assert token is not None
    assert isinstance(token, str)
    
    decoded = AuthService.decode_access_token(token)
    assert decoded is not None
    assert decoded["user_id"] == "test_id_999"
    assert decoded["username"] == "test_user"
    assert "exp" in decoded

def test_invalid_jwt_token():
    decoded = AuthService.decode_access_token("invalid.token.payload")
    assert decoded is None
