from datetime import datetime
from bson import ObjectId
from config.database import get_db

class DailyStatus:
    def __init__(self, employee_id, date, status, type_='full_day', location='', 
                 comments='', approval_status='pending'):
        self.employee_id = ObjectId(employee_id)
        self.date = date if isinstance(date, datetime) else datetime.strptime(str(date), '%Y-%m-%d')
        self.status = status  # 'in_office', 'work_from_home', 'on_leave'
        self.type = type_  # 'full_day', 'half_day'
        self.location = location  # 'office', 'home', ''
        self.comments = comments
        self.approval_status = approval_status  # 'pending', 'approved', 'rejected'
        self.approved_by = None
        self.approved_at = None
        self.submitted_at = datetime.utcnow()
        self.is_late_submission = False

    def to_dict(self):
        status_dict = {
            'employee_id': self.employee_id,
            'date': self.date,
            'status': self.status,
            'type': self.type,
            'location': self.location,
            'comments': self.comments,
            'approval_status': self.approval_status,
            'approved_by': self.approved_by,
            'approved_at': self.approved_at,
            'submitted_at': self.submitted_at,
            'is_late_submission': self.is_late_submission
        }
        
        # Only include _id if it exists and is not None
        if hasattr(self, '_id') and self._id is not None:
            status_dict['_id'] = self._id
            
        return status_dict

    @staticmethod
    def from_dict(data):
        status = DailyStatus.__new__(DailyStatus)
        status._id = data.get('_id')
        status.employee_id = data.get('employee_id')
        status.date = data.get('date')
        status.status = data.get('status')
        status.type = data.get('type')
        status.location = data.get('location', '')
        status.comments = data.get('comments', '')
        status.approval_status = data.get('approval_status', 'pending')
        status.approved_by = data.get('approved_by')
        status.approved_at = data.get('approved_at')
        status.submitted_at = data.get('submitted_at')
        status.is_late_submission = data.get('is_late_submission', False)
        return status

    def save(self):
        db = get_db()
        status_data = self.to_dict()

        if hasattr(self, '_id') and self._id:
            result = db.daily_status.update_one(
                {'_id': self._id},
                {'$set': status_data}
            )
            return result.modified_count > 0
        else:
            result = db.daily_status.insert_one(status_data)
            self._id = result.inserted_id
            return result.inserted_id

    @staticmethod
    def find_by_employee_and_date(employee_id, date):
        db = get_db()
        query_date = date if isinstance(date, datetime) else datetime.strptime(str(date), '%Y-%m-%d')
        data = db.daily_status.find_one({
            'employee_id': ObjectId(employee_id),
            'date': query_date
        })
        return DailyStatus.from_dict(data) if data else None

    @staticmethod
    def get_employee_status_history(employee_id, start_date=None, end_date=None):
        db = get_db()
        query = {'employee_id': ObjectId(employee_id)}

        if start_date or end_date:
            date_query = {}
            if start_date:
                date_query['$gte'] = datetime.strptime(str(start_date), '%Y-%m-%d')
            if end_date:
                date_query['$lte'] = datetime.strptime(str(end_date), '%Y-%m-%d')
            query['date'] = date_query

        data = db.daily_status.find(query).sort('date', -1)
        return [DailyStatus.from_dict(item) for item in data]
