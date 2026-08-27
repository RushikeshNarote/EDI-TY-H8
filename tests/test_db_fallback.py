import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.database import db_manager

client = TestClient(app)

def test_system_status_offline():
    # Force DB state to offline for test reproducibility
    original_status = db_manager.status
    db_manager.status = "offline"
    db_manager.error_message = "Test forced offline mode"
    
    try:
        response = client.get("/api/status")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["database_status"] == "offline"
        assert data["database_error"] == "Test forced offline mode"
    finally:
        db_manager.status = original_status
        db_manager.error_message = None

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "AI Media Authenticity" in response.json()["app"]
