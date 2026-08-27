import logging
from motor.motor_asyncio import AsyncIOMotorClient
from backend.app.config import settings

logger = logging.getLogger("app.database")

class DatabaseManager:
    def __init__(self):
        self.client: AsyncIOMotorClient = None
        self.db = None
        self.status = "offline"
        self.error_message = None

    async def connect(self):
        if not settings.MONGODB_URI:
            self.status = "offline"
            self.error_message = "MONGODB_URI is not set in environmental configuration."
            logger.warning("MongoDB URI not found. Operating in DATABASE-OFFLINE mode.")
            return

        try:
            logger.info("Connecting to MongoDB...")
            # Set a 3-second timeout for server selection so startup doesn't hang indefinitely
            self.client = AsyncIOMotorClient(
                settings.MONGODB_URI,
                serverSelectionTimeoutMS=3000
            )
            # Access default database from the URI, or fallback to 'ai_media_authenticity'
            self.db = self.client.get_default_database()
            if self.db is None:
                self.db = self.client["ai_media_authenticity"]
            
            # Ping the database to check if the connection is live
            await self.client.admin.command('ping')
            self.status = "online"
            self.error_message = None
            logger.info("MongoDB connection successfully established.")
            
            # Setup collection indexes
            await self.setup_indexes()
            
        except Exception as e:
            self.status = "offline"
            self.error_message = str(e)
            self.client = None
            self.db = None
            logger.error(f"Failed to connect to MongoDB: {e}. Operating in DATABASE-OFFLINE mode.")

    async def setup_indexes(self):
        if self.db is not None:
            try:
                # Unique index on email
                await self.db.users.create_index("email", unique=True)
                # Unique index on username
                await self.db.users.create_index("username", unique=True)
                # Index on analyses for efficient user history lookup
                await self.db.analyses.create_index([("user_id", 1), ("created_at", -1)])
                logger.info("MongoDB collection indexes initialized.")
            except Exception as e:
                logger.error(f"Failed to create database indexes: {e}")

    async def disconnect(self):
        if self.client:
            self.client.close()
            self.status = "offline"
            logger.info("MongoDB connection closed.")

db_manager = DatabaseManager()

# Dependency helper to retrieve the database
def get_db():
    if db_manager.status == "offline" or db_manager.db is None:
        return None
    return db_manager.db
