from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from datetime import timedelta
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import blueprints
from routes.auth_routes import auth_bp
from routes.employee_routes import employee_bp
from routes.manager_routes import manager_bp
from routes.admin_routes import admin_bp
from routes.upload_routes import upload_bp

# Import database connection
from config.database import init_db

def create_app():
    # Configure Flask to serve React build files
    app = Flask(__name__, 
                static_folder='frontend/build',
                static_url_path='/')

    # Configuration
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
    app.config['JWT_REFRESH_TOKEN_EXPIRES'] = timedelta(days=30)
    app.config['UPLOAD_FOLDER'] = os.environ.get('UPLOAD_FOLDER', 'uploads')
    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

    # Initialize extensions
    CORS(app)
    jwt = JWTManager(app)

    # Initialize database
    init_db()

    # Create upload directory if it doesn't exist
    upload_dir = app.config['UPLOAD_FOLDER']
    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)

    # Register API blueprints with /api prefix
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(employee_bp, url_prefix='/api/employee')
    app.register_blueprint(manager_bp, url_prefix='/api/manager')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(upload_bp, url_prefix='/api/upload')

    # API Health check endpoint
    @app.route('/api/health')
    def health_check():
        return {'status': 'OK', 'message': 'Employee Timesheet Management API is running'}, 200

    # Serve React App - this handles all non-API routes
    @app.route('/')
    @app.route('/<path:path>')
    def serve_react_app(path=''):
        # Check if it's an API route
        if path.startswith('api/'):
            return jsonify({'error': 'API endpoint not found'}), 404

        # Check if the file exists in the build directory
        if path and os.path.exists(os.path.join(app.static_folder, path)):
            return send_from_directory(app.static_folder, path)

        # For all other routes, serve the React app's index.html
        return send_from_directory(app.static_folder, 'index.html')

    # JWT error handlers
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return {'message': 'Token has expired', 'error': 'token_expired'}, 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return {'message': 'Invalid token', 'error': 'invalid_token'}, 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return {'message': 'Authorization token is required', 'error': 'authorization_required'}, 401

    return app

if __name__ == '__main__':
    app = create_app()
    debug_mode = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
    port = int(os.environ.get('PORT', 5000))
    print("🚀 Starting Employee Timesheet Management System...")
    print(f"📱 Frontend: http://localhost:{port}")
    print(f"🔧 API: http://localhost:{port}/api")
    app.run(host='0.0.0.0', port=port, debug=debug_mode)
