from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from datetime import datetime
import re

from models.user import User
from utils.validators import validate_email, validate_password
from utils.audit_logger import log_action

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()

        # Validate required fields
        required_fields = ['name', 'email', 'password', 'employee_id', 'department', 'role']
        missing_fields = [field for field in required_fields if not data.get(field)]

        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        # Validate email format
        if not validate_email(data['email']):
            return jsonify({
                'success': False,
                'message': 'Invalid email format'
            }), 400

        # Validate password strength
        password_validation = validate_password(data['password'])
        if not password_validation['valid']:
            return jsonify({
                'success': False,
                'message': password_validation['message']
            }), 400

        # Check if user already exists
        if User.find_by_email(data['email']):
            return jsonify({
                'success': False,
                'message': 'User with this email already exists'
            }), 400

        if User.find_by_employee_id(data['employee_id']):
            return jsonify({
                'success': False,
                'message': 'User with this employee ID already exists'
            }), 400

        # Create new user
        user = User(
            name=data['name'],
            email=data['email'],
            password=data['password'],
            role=data['role'],
            employee_id=data['employee_id'],
            department=data['department'],
            vending_company=data.get('vending_company'),
            band=data.get('band'),
            manager_id=data.get('manager_id')
        )

        user_id = user.save()

        if user_id:
            # Create access token
            access_token = create_access_token(identity=str(user_id))
            refresh_token = create_refresh_token(identity=str(user_id))

            # Log action
            log_action(str(user_id), 'USER_REGISTRATION', 'USER', str(user_id))

            return jsonify({
                'success': True,
                'message': 'User registered successfully',
                'access_token': access_token,
                'refresh_token': refresh_token,
                'user': {
                    'id': str(user_id),
                    'name': user.name,
                    'email': user.email,
                    'role': user.role,
                    'employee_id': user.employee_id,
                    'department': user.department
                }
            }), 201
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to create user'
            }), 500

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Registration failed: {str(e)}'
        }), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """Authenticate user and return JWT tokens"""
    try:
        data = request.get_json()

        if not data.get('email') or not data.get('password'):
            return jsonify({
                'success': False,
                'message': 'Email and password are required'
            }), 400

        # Find user by email
        user = User.find_by_email(data['email'])

        if not user or not user.check_password(data['password']):
            return jsonify({
                'success': False,
                'message': 'Invalid email or password'
            }), 401

        if not user.is_active:
            return jsonify({
                'success': False,
                'message': 'Account is deactivated'
            }), 401

        # Update last login
        user.update_last_login()

        # Create tokens
        access_token = create_access_token(identity=str(user._id))
        refresh_token = create_refresh_token(identity=str(user._id))

        # Log action
        log_action(str(user._id), 'USER_LOGIN', 'USER', str(user._id))

        return jsonify({
            'success': True,
            'message': 'Login successful',
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': {
                'id': str(user._id),
                'name': user.name,
                'email': user.email,
                'role': user.role,
                'employee_id': user.employee_id,
                'department': user.department,
                'vending_company': user.vending_company,
                'band': user.band,
                'last_login': user.last_login.isoformat() if user.last_login else None
            }
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Login failed: {str(e)}'
        }), 500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current authenticated user"""
    try:
        user_id = get_jwt_identity()
        user = User.find_by_id(user_id)

        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404

        return jsonify({
            'success': True,
            'user': {
                'id': str(user._id),
                'name': user.name,
                'email': user.email,
                'role': user.role,
                'employee_id': user.employee_id,
                'department': user.department,
                'vending_company': user.vending_company,
                'band': user.band,
                'is_active': user.is_active,
                'last_login': user.last_login.isoformat() if user.last_login else None
            }
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to get user info: {str(e)}'
        }), 500
