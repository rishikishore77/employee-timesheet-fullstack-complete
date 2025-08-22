from datetime import datetime
import bcrypt
from bson import ObjectId
from config.database import get_db

class User:
    def __init__(self, name, email, password, role='employee', employee_id=None, 
                 department=None, vending_company=None, band=None, manager_id=None):
        self.name = name
        self.email = email.lower()
        self.password = self._hash_password(password)
        self.role = role
        self.employee_id = employee_id
        self.department = department
        self.vending_company = vending_company
        self.band = band
        self.manager_id = ObjectId(manager_id) if manager_id else None
        self.team_members = []
        self.is_active = True
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()
        self.last_login = None

    def _hash_password(self, password):
        """Hash password using bcrypt"""
        return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    def check_password(self, password):
        """Check if provided password matches stored hash"""
        return bcrypt.checkpw(password.encode('utf-8'), self.password.encode('utf-8'))

    def to_dict(self, include_password=False):
        """Convert user object to dictionary"""
        user_dict = {
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'employee_id': self.employee_id,
            'department': self.department,
            'vending_company': self.vending_company,
            'band': self.band,
            'manager_id': self.manager_id,
            'team_members': self.team_members,
            'is_active': self.is_active,
            'created_at': self.created_at,
            'updated_at': self.updated_at,
            'last_login': self.last_login
        }

        # Only include _id if it exists and is not None
        if hasattr(self, '_id') and self._id is not None:
            user_dict['_id'] = self._id

        if include_password:
            user_dict['password'] = self.password

        return user_dict

    @staticmethod
    def from_dict(data):
        """Create User object from dictionary"""
        user = User.__new__(User)
        user._id = data.get('_id')
        user.name = data.get('name')
        user.email = data.get('email')
        user.password = data.get('password')
        user.role = data.get('role', 'employee')
        user.employee_id = data.get('employee_id')
        user.department = data.get('department')
        user.vending_company = data.get('vending_company')
        user.band = data.get('band')
        user.manager_id = data.get('manager_id')
        user.team_members = data.get('team_members', [])
        user.is_active = data.get('is_active', True)
        user.created_at = data.get('created_at')
        user.updated_at = data.get('updated_at')
        user.last_login = data.get('last_login')
        return user

    def save(self):
        """Save user to database"""
        db = get_db()
        user_data = self.to_dict(include_password=True)

        if hasattr(self, '_id') and self._id:
            # Update existing user
            user_data['updated_at'] = datetime.utcnow()
            result = db.users.update_one(
                {'_id': self._id},
                {'$set': user_data}
            )
            return result.modified_count > 0
        else:
            # Create new user
            result = db.users.insert_one(user_data)
            self._id = result.inserted_id
            return result.inserted_id

    @staticmethod
    def find_by_email(email):
        """Find user by email"""
        db = get_db()
        user_data = db.users.find_one({'email': email.lower()})
        return User.from_dict(user_data) if user_data else None

    @staticmethod
    def find_by_id(user_id):
        """Find user by ID"""
        db = get_db()
        user_data = db.users.find_one({'_id': ObjectId(user_id)})
        return User.from_dict(user_data) if user_data else None

    @staticmethod
    def find_by_employee_id(employee_id):
        """Find user by employee ID"""
        db = get_db()
        user_data = db.users.find_one({'employee_id': employee_id})
        return User.from_dict(user_data) if user_data else None

    @staticmethod
    def get_all_users(filters=None):
        """Get all users with optional filters"""
        db = get_db()
        query = filters or {}
        users_data = db.users.find(query)
        return [User.from_dict(user_data) for user_data in users_data]

    def update_last_login(self):
        """Update last login timestamp"""
        db = get_db()
        self.last_login = datetime.utcnow()
        db.users.update_one(
            {'_id': self._id},
            {'$set': {'last_login': self.last_login}}
        )
