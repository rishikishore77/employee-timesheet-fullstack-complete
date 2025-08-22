#!/usr/bin/env python3
"""
Alternative entry point for the Employee Timesheet Management System
"""

from app import create_app
import os

if __name__ == '__main__':
    app = create_app()

    # Get configuration from environment
    debug_mode = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
    port = int(os.environ.get('PORT', 5000))
    host = os.environ.get('HOST', '0.0.0.0')

    print("🚀 Employee Timesheet Management System")
    print("=" * 50)
    print(f"🌐 Frontend: http://localhost:{port}")
    print(f"🔧 API: http://localhost:{port}/api")
    print(f"📊 Health: http://localhost:{port}/api/health")
    print("=" * 50)
    print("📋 Demo Login Credentials:")
    print("👑 Admin: admin@company.com / password123")
    print("👨‍💼 Manager: sarah@company.com / password123")
    print("👨‍💻 Employee: john@company.com / password123")
    print("=" * 50)

    # Start the application
    app.run(host=host, port=port, debug=debug_mode)
