#!/usr/bin/env python3
"""
Setup script for Employee Timesheet Management System
Automates the complete setup process
"""

import os
import sys
import subprocess
import platform

def run_command(command, description):
    """Run a command and handle errors"""
    print(f"🔧 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed: {e}")
        print(f"Error output: {e.stderr}")
        return False

def check_prerequisites():
    """Check if required software is installed"""
    print("🔍 Checking prerequisites...")

    # Check Python
    try:
        python_version = sys.version_info
        if python_version.major >= 3 and python_version.minor >= 8:
            print(f"✅ Python {python_version.major}.{python_version.minor} found")
        else:
            print("❌ Python 3.8+ required")
            return False
    except:
        print("❌ Python not found")
        return False

    # Check Node.js
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Node.js {result.stdout.strip()} found")
        else:
            print("❌ Node.js not found")
            return False
    except:
        print("❌ Node.js not found")
        return False

    # Check MongoDB (optional - will work with MongoDB Atlas too)
    try:
        result = subprocess.run(['mongod', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ MongoDB found")
        else:
            print("⚠️  MongoDB not found locally (you can use MongoDB Atlas)")
    except:
        print("⚠️  MongoDB not found locally (you can use MongoDB Atlas)")

    return True

def setup_python_environment():
    """Setup Python virtual environment and install dependencies"""
    print("🐍 Setting up Python environment...")

    # Create virtual environment
    if not os.path.exists('venv'):
        if not run_command(f'{sys.executable} -m venv venv', 'Creating virtual environment'):
            return False

    # Determine activation command based on OS
    if platform.system() == 'Windows':
        activate_cmd = 'venv\\Scripts\\activate && '
    else:
        activate_cmd = '. venv/bin/activate && '

    # Install Python dependencies
    if not run_command(f'{activate_cmd}pip install -r requirements.txt', 'Installing Python dependencies'):
        return False

    return True

def setup_frontend():
    """Setup React frontend"""
    print("⚛️  Setting up React frontend...")

    if not os.path.exists('frontend'):
        print("❌ Frontend directory not found")
        return False

    # Install Node.js dependencies
    if not run_command('cd frontend && npm install', 'Installing Node.js dependencies'):
        return False

    # Build React app
    if not run_command('cd frontend && npm run build', 'Building React application'):
        return False

    return True

def setup_database():
    """Setup database with sample data"""
    print("🗄️  Setting up database...")

    # Determine Python command based on OS
    if platform.system() == 'Windows':
        python_cmd = 'venv\\Scripts\\python'
    else:
        python_cmd = 'venv/bin/python'

    if not run_command(f'{python_cmd} scripts/setup_db.py', 'Setting up database with sample data'):
        return False

    return True

def main():
    """Main setup function"""
    print("🚀 Employee Timesheet Management System Setup")
    print("=" * 60)

    # Check prerequisites
    if not check_prerequisites():
        print("❌ Prerequisites not met. Please install required software.")
        sys.exit(1)

    # Setup Python environment
    if not setup_python_environment():
        print("❌ Python environment setup failed.")
        sys.exit(1)

    # Setup frontend
    if not setup_frontend():
        print("❌ Frontend setup failed.")
        sys.exit(1)

    # Setup database
    if not setup_database():
        print("❌ Database setup failed.")
        sys.exit(1)

    print("=" * 60)
    print("🎉 Setup completed successfully!")
    print()
    print("🚀 To start the application:")
    print("   python app.py")
    print()
    print("🌐 Then visit: http://localhost:5000")
    print()
    print("📋 Demo Login Credentials:")
    print("👑 Admin: admin@company.com / password123")
    print("👨‍💼 Manager: sarah@company.com / password123")
    print("👨‍💻 Employee: john@company.com / password123")
    print("=" * 60)

if __name__ == '__main__':
    main()
