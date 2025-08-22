from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from bson import ObjectId

from models.user import User
from models.daily_status import DailyStatus
from utils.decorators import role_required
from utils.audit_logger import log_action
from config.database import get_db

manager_bp = Blueprint('manager', __name__)

@manager_bp.route('/team', methods=['GET'])
@jwt_required()
@role_required(['manager', 'admin'])
def get_team_members():
    """Get team members for manager or all employees for admin"""
    try:
        user_id = get_jwt_identity()
        current_user = User.find_by_id(user_id)

        if not current_user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404

        if current_user.role == 'admin':
            # Admin can see all employees
            team_members = User.get_all_users({'role': 'employee', 'is_active': True})
        else:
            # Manager sees only their team members
            team_members = User.get_all_users({'manager_id': ObjectId(user_id), 'is_active': True})

        # Format response
        team_data = []
        for member in team_members:
            team_data.append({
                'id': str(member._id),
                'name': member.name,
                'email': member.email,
                'employee_id': member.employee_id,
                'department': member.department,
                'vending_company': member.vending_company,
                'band': member.band
            })

        return jsonify({
            'success': True,
            'data': team_data
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to get team members: {str(e)}'
        }), 500

@manager_bp.route('/approvals', methods=['GET'])
@jwt_required()
@role_required(['manager', 'admin'])
def get_pending_approvals():
    """Get pending approvals for manager"""
    try:
        user_id = get_jwt_identity()
        current_user = User.find_by_id(user_id)

        if not current_user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404

        # Get query parameters
        limit = min(int(request.args.get('limit', 50)), 100)

        # Get team member IDs
        if current_user.role == 'admin':
            team_members = User.get_all_users({'role': 'employee', 'is_active': True})
        else:
            team_members = User.get_all_users({'manager_id': ObjectId(user_id), 'is_active': True})

        team_member_ids = [member._id for member in team_members]

        # Get pending status approvals
        db = get_db()
        pending_statuses = db.daily_status.find({
            'employee_id': {'$in': team_member_ids},
            'approval_status': 'pending'
        }).sort('submitted_at', -1).limit(limit)

        # Format response
        approvals = []
        for status_data in pending_statuses:
            employee = User.find_by_id(status_data['employee_id'])
            if employee:
                approvals.append({
                    'id': str(status_data['_id']),
                    'employee': {
                        'id': str(employee._id),
                        'name': employee.name,
                        'employee_id': employee.employee_id,
                        'department': employee.department
                    },
                    'date': status_data['date'].strftime('%Y-%m-%d'),
                    'status': status_data['status'],
                    'type': status_data['type'],
                    'location': status_data['location'],
                    'comments': status_data['comments'],
                    'submitted_at': status_data['submitted_at'].isoformat() if status_data['submitted_at'] else None,
                    'is_late_submission': status_data.get('is_late_submission', False)
                })

        return jsonify({
            'success': True,
            'data': approvals,
            'count': len(approvals)
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to get pending approvals: {str(e)}'
        }), 500

@manager_bp.route('/team/status', methods=['GET'])
@jwt_required()
@role_required(['manager', 'admin'])
def get_team_status():
    """Get team members' status for a specific date"""
    try:
        user_id = get_jwt_identity()
        current_user = User.find_by_id(user_id)
        
        if not current_user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
        
        # Get date parameter
        date_str = request.args.get('date', datetime.utcnow().strftime('%Y-%m-%d'))
        
        try:
            query_date = datetime.strptime(date_str, '%Y-%m-%d')
        except ValueError:
            return jsonify({
                'success': False,
                'message': 'Invalid date format. Use YYYY-MM-DD'
            }), 400
        
        # Get team members
        if current_user.role == 'admin':
            team_members = User.get_all_users({'role': 'employee', 'is_active': True})
        else:
            team_members = User.get_all_users({'manager_id': ObjectId(user_id), 'is_active': True})
        
        # Get status for each team member
        team_status = []
        db = get_db()
        
        for member in team_members:
            member_status = {
                'id': str(member._id),
                'name': member.name,
                'email': member.email,
                'employee_id': member.employee_id,
                'department': member.department,
                'has_submitted': False,
                'status': None
            }
            
            # Check if member has submitted status for this date
            daily_status = db.daily_status.find_one({
                'employee_id': member._id,
                'date': query_date
            })
            
            if daily_status:
                member_status['has_submitted'] = True
                member_status['status'] = {
                    'status': daily_status['status'],
                    'type': daily_status['type'],
                    'location': daily_status.get('location', ''),
                    'comments': daily_status.get('comments', ''),
                    'approval_status': daily_status['approval_status'],
                    'submitted_at': daily_status['submitted_at'].isoformat() if daily_status.get('submitted_at') else None,
                    'is_late_submission': daily_status.get('is_late_submission', False)
                }
            
            team_status.append(member_status)
        
        return jsonify({
            'success': True,
            'data': {
                'date': date_str,
                'team_members': team_status
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to get team status: {str(e)}'
        }), 500

@manager_bp.route('/status/<status_id>/approve', methods=['PUT'])
@jwt_required()
@role_required(['manager', 'admin'])
def approve_status(status_id):
    """Approve or reject a daily status"""
    try:
        user_id = get_jwt_identity()
        current_user = User.find_by_id(user_id)
        data = request.get_json()

        if not current_user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404

        # Validate action
        action = data.get('action')
        if action not in ['approve', 'reject']:
            return jsonify({
                'success': False,
                'message': 'Invalid action. Must be "approve" or "reject"'
            }), 400

        # Get status record
        db = get_db()
        status_data = db.daily_status.find_one({'_id': ObjectId(status_id)})

        if not status_data:
            return jsonify({
                'success': False,
                'message': 'Status record not found'
            }), 404

        daily_status = DailyStatus.from_dict(status_data)

        # Check if manager has authority (if not admin)
        if current_user.role == 'manager':
            employee = User.find_by_id(daily_status.employee_id)
            if not employee or str(employee.manager_id) != user_id:
                return jsonify({
                    'success': False,
                    'message': 'Not authorized to approve this employee\'s status'
                }), 403

        # Update status
        daily_status.approval_status = 'approved' if action == 'approve' else 'rejected'
        daily_status.approved_by = ObjectId(user_id)
        daily_status.approved_at = datetime.utcnow()

        # Add comments if provided
        if data.get('comments'):
            daily_status.comments = data['comments']

        success = daily_status.save()

        if success:
            # Log action
            log_action(user_id, f'{action.upper()}_STATUS', 'DAILY_STATUS', status_id)

            return jsonify({
                'success': True,
                'message': f'Status {action}d successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to update status'
            }), 500

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to {action} status: {str(e)}'
        }), 500
