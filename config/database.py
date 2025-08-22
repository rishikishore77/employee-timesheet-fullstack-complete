import os
from pymongo import MongoClient, ASCENDING
from pymongo.errors import ConnectionFailure
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global database connection
db = None
client = None

def init_db():
    """Initialize database connection and create indexes"""
    global db, client

    try:
        # Get MongoDB URI from environment
        mongodb_uri = os.environ.get('MONGODB_URI', 'mongodb://localhost:27017/timesheet_management')

        # Create MongoDB client
        client = MongoClient(mongodb_uri)

        # Test the connection
        client.admin.command('ping')

        # Get database
        db_name = mongodb_uri.split('/')[-1] if '/' in mongodb_uri else 'timesheet_management'
        db = client[db_name]

        logger.info(f"Successfully connected to MongoDB database: {db_name}")

        # Create indexes for better performance
        create_indexes()

        return db

    except ConnectionFailure as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        raise
    except Exception as e:
        logger.error(f"Database initialization error: {e}")
        raise

def create_indexes():
    """Create database indexes for better performance"""
    try:
        # Users collection indexes
        db.users.create_index([("email", ASCENDING)], unique=True)
        db.users.create_index([("employee_id", ASCENDING)], unique=True)
        db.users.create_index([("role", ASCENDING)])

        # Daily status collection indexes
        db.daily_status.create_index([("employee_id", ASCENDING), ("date", ASCENDING)], unique=True)
        db.daily_status.create_index([("date", ASCENDING)])
        db.daily_status.create_index([("approval_status", ASCENDING)])

        # Attendance swipe collection indexes
        db.attendance_swipe.create_index([("employee_code", ASCENDING), ("attendance_date", ASCENDING)])
        db.attendance_swipe.create_index([("attendance_date", ASCENDING)])

        # Mismatch reviews collection indexes
        db.mismatch_reviews.create_index([("employee_id", ASCENDING), ("date", ASCENDING)])
        db.mismatch_reviews.create_index([("manager_approval", ASCENDING)])

        # Holidays collection indexes
        db.holidays.create_index([("date", ASCENDING)], unique=True)

        # Audit logs collection indexes
        db.audit_logs.create_index([("user_id", ASCENDING), ("timestamp", ASCENDING)])
        db.audit_logs.create_index([("timestamp", ASCENDING)])

        logger.info("Database indexes created successfully")

    except Exception as e:
        logger.error(f"Error creating indexes: {e}")

def get_db():
    """Get database connection"""
    global db
    if db is None:
        init_db()
    return db

def close_db():
    """Close database connection"""
    global client
    if client:
        client.close()
        logger.info("Database connection closed")
