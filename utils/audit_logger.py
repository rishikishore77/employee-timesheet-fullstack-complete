from datetime import datetime
from config.database import get_db
from bson import ObjectId

def log_action(user_id, action, resource, resource_id=None, details=None):
    """Log user action for audit trail"""
    try:
        db = get_db()

        audit_entry = {
            'user_id': ObjectId(user_id) if user_id else None,
            'action': action,
            'resource': resource,
            'resource_id': resource_id,
            'details': details or {},
            'timestamp': datetime.utcnow(),
            'ip_address': None,  # Could be extracted from request in real implementation
            'user_agent': None   # Could be extracted from request in real implementation
        }

        db.audit_logs.insert_one(audit_entry)

    except Exception as e:
        # Log errors but don't fail the main operation
        print(f"Audit logging error: {e}")

def get_audit_logs(user_id=None, action=None, start_date=None, end_date=None, limit=100):
    """Get audit logs with optional filtering"""
    try:
        db = get_db()
        query = {}

        if user_id:
            query['user_id'] = ObjectId(user_id)

        if action:
            query['action'] = action

        if start_date or end_date:
            date_query = {}
            if start_date:
                date_query['$gte'] = start_date
            if end_date:
                date_query['$lte'] = end_date
            query['timestamp'] = date_query

        logs = db.audit_logs.find(query).sort('timestamp', -1).limit(limit)

        return list(logs)

    except Exception as e:
        print(f"Error fetching audit logs: {e}")
        return []
