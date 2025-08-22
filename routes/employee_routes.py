from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from bson import ObjectId

from models.user import User
from models.daily_status import DailyStatus
from utils.decorators import role_required
from utils.audit_logger import log_action
from utils.validators import validate_date

employee_bp = Blueprint('employee', __name__)

@employee_bp.route('/status', methods=['POST'])
@jwt_required()
@role_required(['employee'])
def submit_daily_status():
    """Submit daily attendance status"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()

        # Validate required fields
        required_fields = ['date', 'status', 'type']
        missing_fields = [field for field in required_fields if not data.get(field)]

        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        # Validate date
        if not validate_date(data['date']):
            return jsonify({
                'success': False,
                'message': 'Invalid date format. Use YYYY-MM-DD'
            }), 400

        # Validate status and type
        valid_statuses = ['in_office', 'work_from_home', 'on_leave']
        valid_types = ['full_day', 'half_day']

        if data['status'] not in valid_statuses:
            return jsonify({
                'success': False,
                'message': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'
            }), 400

        if data['type'] not in valid_types:
            return jsonify({
                'success': False,
                'message': f'Invalid type. Must be one of: {", ".join(valid_types)}'
            }), 400

        # Check if status already exists for the date
        existing_status = DailyStatus.find_by_employee_and_date(user_id, data['date'])

        if existing_status and existing_status.approval_status == 'approved':
            return jsonify({
                'success': False,
                'message': 'Cannot modify approved status'
            }), 400

        # Check for late submission
        status_date = datetime.strptime(data['date'], '%Y-%m-%d')
        current_time = datetime.utcnow()
        submission_deadline = status_date + timedelta(days=1, hours=10)  # Next day 10 AM
        is_late_submission = current_time > submission_deadline

        if existing_status:
            # Update existing status
            existing_status.status = data['status']
            existing_status.type = data['type']
            existing_status.location = data.get('location', '')
            existing_status.comments = data.get('comments', '')
            existing_status.approval_status = 'pending'  # Reset to pending
            existing_status.is_late_submission = is_late_submission
            existing_status.submitted_at = datetime.utcnow()

            success = existing_status.save()
            status_id = existing_status._id
        else:
            # Create new status
            daily_status = DailyStatus(
                employee_id=user_id,
                date=data['date'],
                status=data['status'],
                type_=data['type'],
                location=data.get('location', ''),
                comments=data.get('comments', ''),
                approval_status='pending'
            )
            daily_status.is_late_submission = is_late_submission

            status_id = daily_status.save()
            success = bool(status_id)

        if success:
            # Log action
            log_action(user_id, 'SUBMIT_STATUS', 'DAILY_STATUS', str(status_id))

            return jsonify({
                'success': True,
                'message': 'Status submitted successfully',
                'is_late_submission': is_late_submission
            }), 201
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to submit status'
            }), 500

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to submit status: {str(e)}'
        }), 500

@employee_bp.route('/status', methods=['GET'])
@jwt_required()
@role_required(['employee'])
def get_status_history():
    """Get employee's status history"""
    try:
        user_id = get_jwt_identity()

        # Get query parameters
        month = request.args.get('month')
        year = request.args.get('year')

        # Calculate date range
        if month and year:
            start_date = f"{year}-{month.zfill(2)}-01"
            # Get last day of month
            if month == '12':
                end_date = f"{int(year)+1}-01-01"
            else:
                end_date = f"{year}-{str(int(month)+1).zfill(2)}-01"
            end_date = (datetime.strptime(end_date, '%Y-%m-%d') - timedelta(days=1)).strftime('%Y-%m-%d')
        elif year:
            start_date = f"{year}-01-01"
            end_date = f"{year}-12-31"
        else:
            # Default to current month
            now = datetime.utcnow()
            start_date = now.strftime('%Y-%m-01')
            if now.month == 12:
                end_date = f"{now.year+1}-01-01"
            else:
                end_date = f"{now.year}-{now.month+1:02d}-01"
            end_date = (datetime.strptime(end_date, '%Y-%m-%d') - timedelta(days=1)).strftime('%Y-%m-%d')

        # Get status history
        statuses = DailyStatus.get_employee_status_history(user_id, start_date, end_date)

        # Calculate summary statistics
        total_entries = len(statuses)
        approved = len([s for s in statuses if s.approval_status == 'approved'])
        pending = len([s for s in statuses if s.approval_status == 'pending'])
        rejected = len([s for s in statuses if s.approval_status == 'rejected'])

        in_office = len([s for s in statuses if s.status == 'in_office'])
        work_from_home = len([s for s in statuses if s.status == 'work_from_home'])
        on_leave = len([s for s in statuses if s.status == 'on_leave'])

        # Format response
        status_list = []
        for status in statuses:
            status_list.append({
                'id': str(status._id),
                'date': status.date.strftime('%Y-%m-%d'),
                'status': status.status,
                'type': status.type,
                'location': status.location,
                'comments': status.comments,
                'approval_status': status.approval_status,
                'submitted_at': status.submitted_at.isoformat() if status.submitted_at else None,
                'is_late_submission': status.is_late_submission
            })

        return jsonify({
            'success': True,
            'data': {
                'statuses': status_list,
                'summary': {
                    'total_entries': total_entries,
                    'approval_status': {
                        'approved': approved,
                        'pending': pending,
                        'rejected': rejected
                    },
                    'work_status': {
                        'in_office': in_office,
                        'work_from_home': work_from_home,
                        'on_leave': on_leave
                    }
                }
            }
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to get status history: {str(e)}'
        }), 500
