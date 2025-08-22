#!/usr/bin/env python3
"""
Database setup script for Employee Timesheet Management System
Creates sample users and initial data for testing
"""

import os
import sys
from datetime import datetime, timedelta

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config.database import init_db, get_db
from models.user import User

def create_sample_users():
    """Create sample users for testing"""
    print("Creating sample users...")

    try:
        # Create admin user
        admin_exists = User.find_by_email('admin@company.com')
        if not admin_exists:
            admin = User(
                name='Admin User',
                email='admin@company.com',
                password='password123',
                role='admin',
                employee_id='ADM001',
                department='Administration'
            )
            admin_id = admin.save()
            print(f"✅ Admin user created: admin@company.com / password123")
        else:
            print("ℹ️  Admin user already exists")
            admin_id = admin_exists._id

        # Create manager user
        manager_exists = User.find_by_email('sarah@company.com')
        if not manager_exists:
            manager = User(
                name='Sarah Manager',
                email='sarah@company.com',
                password='password123',
                role='manager',
                employee_id='MGR001',
                department='IT'
            )
            manager_id = manager.save()
            print(f"✅ Manager user created: sarah@company.com / password123")
        else:
            print("ℹ️  Manager user already exists")
            manager_id = manager_exists._id

        # Create employee users under the manager
        employees = [
            {
                'name': 'John Doe',
                'email': 'john@company.com',
                'employee_id': 'EMP001',
                'vending_company': 'TechVendor A',
                'band': 'L1'
            },
            {
                'name': 'Alice Smith',
                'email': 'alice@company.com',
                'employee_id': 'EMP002',
                'vending_company': 'TechVendor B',
                'band': 'L2'
            },
            {
                'name': 'Bob Wilson',
                'email': 'bob@company.com',
                'employee_id': 'EMP003',
                'vending_company': 'TechVendor A',
                'band': 'L1'
            }
        ]

        for emp_data in employees:
            emp_exists = User.find_by_email(emp_data['email'])
            if not emp_exists:
                employee = User(
                    name=emp_data['name'],
                    email=emp_data['email'],
                    password='password123',
                    role='employee',
                    employee_id=emp_data['employee_id'],
                    department='IT',
                    vending_company=emp_data['vending_company'],
                    band=emp_data['band'],
                    manager_id=str(manager_id)
                )
                employee_id = employee.save()
                print(f"✅ Employee created: {emp_data['email']} / password123")
            else:
                print(f"ℹ️  Employee {emp_data['email']} already exists")

    except Exception as e:
        print(f"❌ Error creating sample users: {e}")

def create_sample_holidays():
    """Create sample holidays"""
    print("Creating sample holidays...")

    try:
        db = get_db()
        current_year = datetime.utcnow().year

        holidays = [
            {'date': datetime(current_year, 1, 1), 'name': 'New Year Day', 'type': 'national'},
            {'date': datetime(current_year, 7, 4), 'name': 'Independence Day', 'type': 'national'},
            {'date': datetime(current_year, 12, 25), 'name': 'Christmas Day', 'type': 'national'},
            {'date': datetime(current_year, 11, 28), 'name': 'Thanksgiving', 'type': 'national'}
        ]

        admin_user = User.find_by_email('admin@company.com')
        if not admin_user:
            print("❌ Admin user not found. Cannot create holidays.")
            return

        for holiday in holidays:
            existing = db.holidays.find_one({
                'date': holiday['date'],
                'is_active': True
            })

            if not existing:
                holiday_data = {
                    'date': holiday['date'],
                    'name': holiday['name'],
                    'type': holiday['type'],
                    'is_active': True,
                    'created_by': admin_user._id,
                    'created_at': datetime.utcnow()
                }

                db.holidays.insert_one(holiday_data)
                print(f"✅ Holiday created: {holiday['name']}")
            else:
                print(f"ℹ️  Holiday {holiday['name']} already exists")

    except Exception as e:
        print(f"❌ Error creating sample holidays: {e}")

def main():
    """Main setup function"""
    print("🚀 Setting up Employee Timesheet Management Database...")
    print("=" * 60)

    try:
        # Initialize database connection
        init_db()
        print("✅ Database connection established")

        # Create sample data
        create_sample_users()
        create_sample_holidays()

        print("=" * 60)
        print("🎉 Database setup completed successfully!")
        print()
        print("📋 Demo Login Credentials:")
        print("👑 Admin: admin@company.com / password123")
        print("👨‍💼 Manager: sarah@company.com / password123")
        print("👨‍💻 Employee: john@company.com / password123")
        print("👩‍💻 Employee: alice@company.com / password123")
        print("👨‍💻 Employee: bob@company.com / password123")
        print()
        print("🌐 Start the server with: python app.py")
        print("🌐 Then visit: http://localhost:5000")

    except Exception as e:
        print(f"❌ Database setup failed: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()
