from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from bson import ObjectId
import calendar

from models.user import User
from models.daily_status import DailyStatus
from utils.decorators import role_required
from utils.audit_logger import log_action, get_audit_logs
from config.database import get_db

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
@role_required(['admin'])
def get_system_stats():
    """Get system statistics"""
    try:
        db = get_db()
        current_date = datetime.utcnow()
        current_month_start = current_date.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        # Calculate end of current month properly
        if current_month_start.month == 12:
            current_month_end = current_month_start.replace(year=current_month_start.year + 1, month=1) - timedelta(days=1)
        else:
            current_month_end = current_month_start.replace(month=current_month_start.month + 1) - timedelta(days=1)

        # User statistics
        total_users = db.users.count_documents({'is_active': True})
        total_employees = db.users.count_documents({'role': 'employee', 'is_active': True})
        total_managers = db.users.count_documents({'role': 'manager', 'is_active': True})

        # Attendance statistics for current month
        total_statuses = db.daily_status.count_documents({
            'date': {'$gte': current_month_start, '$lte': current_month_end}
        })

        approved_statuses = db.daily_status.count_documents({
            'date': {'$gte': current_month_start, '$lte': current_month_end},
            'approval_status': 'approved'
        })

        pending_statuses = db.daily_status.count_documents({
            'date': {'$gte': current_month_start, '$lte': current_month_end},
            'approval_status': 'pending'
        })

        # Recent activity (audit logs)
        recent_activity = get_audit_logs(limit=10)

        # Format recent activity
        activity_data = []
        for log in recent_activity:
            user = User.find_by_id(log['user_id']) if log['user_id'] else None
            activity_data.append({
                'action': log['action'],
                'resource': log['resource'],
                'user_name': user.name if user else 'Unknown',
                'user_role': user.role if user else 'Unknown',
                'timestamp': log['timestamp'].isoformat()
            })

        return jsonify({
            'success': True,
            'data': {
                'users': {
                    'total': total_users,
                    'employees': total_employees,
                    'managers': total_managers
                },
                'attendance': {
                    'current_month': current_month_start.strftime('%Y-%m'),
                    'total_submissions': total_statuses,
                    'approved': approved_statuses,
                    'pending': pending_statuses
                },
                'recent_activity': activity_data
            }
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to get system stats: {str(e)}'
        }), 500
