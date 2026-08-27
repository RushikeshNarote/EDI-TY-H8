import os
import pytest
from backend.app.services.storage_service import LocalStorageProvider
from backend.app.config import settings

@pytest.mark.asyncio
async def test_local_storage_provider(tmp_path):
    # Setup temporary upload directory
    provider = LocalStorageProvider(str(tmp_path))
    
    file_bytes = b"fake binary image/video stream content"
    filename = "test_upload.jpg"
    
    # Save file
    path_url = await provider.save_file(file_bytes, filename)
    assert path_url == f"/static/uploads/{filename}"
    
    # Check physical file creation
    expected_path = tmp_path / filename
    assert expected_path.exists() is True
    with open(expected_path, "rb") as f:
        assert f.read() == file_bytes
        
    # Delete file
    deleted = await provider.delete_file(path_url)
    assert deleted is True
    assert expected_path.exists() is False
