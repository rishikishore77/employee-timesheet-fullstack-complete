from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity
from models.user import User

def role_required(allowed_roles):
    """Decorator to check if user has required role"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            try:
                user_id = get_jwt_identity()
                user = User.find_by_id(user_id)

                if not user:
                    return jsonify({
                        'success': False,
                        'message': 'User not found'
                    }), 404

                if user.role not in allowed_roles:
                    return jsonify({
                        'success': False,
                        'message': f'Access denied. Required roles: {", ".join(allowed_roles)}'
                    }), 403

                return f(*args, **kwargs)

            except Exception as e:
                return jsonify({
                    'success': False,
                    'message': f'Authorization error: {str(e)}'
                }), 500

        return decorated_function
    return decorator
