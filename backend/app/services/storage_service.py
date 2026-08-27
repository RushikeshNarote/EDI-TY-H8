import os
import shutil
import logging
from abc import ABC, abstractmethod
from pathlib import Path
from backend.app.config import settings

logger = logging.getLogger("app.storage")

class BaseStorageProvider(ABC):
    """
    Abstract Base Class for file storage.
    Ensures backend storage providers (Local, Firebase, S3, etc.)
    are interchangeable.
    """
    
    @abstractmethod
    async def save_file(self, file_bytes: bytes, filename: str) -> str:
        """
        Saves file to the storage medium.
        Returns the public URL or relative access path of the saved file.
        """
        pass

    @abstractmethod
    async def delete_file(self, file_path: str) -> bool:
        """
        Deletes file from the storage medium.
        Returns True if successful, False otherwise.
        """
        pass


class LocalStorageProvider(BaseStorageProvider):
    """
    Saves and manages files on the local filesystem.
    """
    def __init__(self, upload_dir: str):
        self.upload_dir = Path(upload_dir)
        self.upload_dir.mkdir(parents=True, exist_ok=True)

    async def save_file(self, file_bytes: bytes, filename: str) -> str:
        try:
            # Generate a secure path
            dest_path = self.upload_dir / filename
            
            # Write bytes to destination
            with open(dest_path, "wb") as buffer:
                buffer.write(file_bytes)
            
            logger.info(f"File saved locally: {dest_path}")
            # Return relative URL path for local API retrieval
            return f"/static/uploads/{filename}"
        except Exception as e:
            logger.error(f"Failed to save file locally: {e}")
            raise IOError(f"Failed to save uploaded file: {e}")

    async def delete_file(self, file_path: str) -> bool:
        try:
            # Extract filename from local static path
            if file_path.startswith("/static/uploads/"):
                filename = file_path.replace("/static/uploads/", "")
                local_path = self.upload_dir / filename
                if local_path.exists():
                    os.remove(local_path)
                    logger.info(f"File deleted locally: {local_path}")
                    return True
            return False
        except Exception as e:
            logger.error(f"Failed to delete file locally: {e}")
            return False


# Factory pattern to resolve configured storage provider
def get_storage_provider() -> BaseStorageProvider:
    provider = settings.STORAGE_PROVIDER.lower()
    if provider == "local":
        return LocalStorageProvider(settings.UPLOAD_DIR)
    elif provider == "firebase":
        # Placeholder for Firebase: In Phase 1 we default to Local storage
        logger.warning("Firebase Storage selected but not implemented. Defaulting to LocalStorageProvider.")
        return LocalStorageProvider(settings.UPLOAD_DIR)
    else:
        raise ValueError(f"Unsupported storage provider: {settings.STORAGE_PROVIDER}")

storage_provider = get_storage_provider()
