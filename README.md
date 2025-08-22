# Employee Timesheet Management System - Full Stack

A complete **Employee Timesheet Management System** built with **Python/Flask backend** and **React frontend**. This system provides role-based access control, attendance tracking, approval workflows, and comprehensive reporting features.

## 🚀 Features

### Complete Functionality
- **Role-Based Authentication**: Employee, Manager, and Admin roles with JWT authentication
- **Daily Status Tracking**: Submit and track In Office, Work from Home, and Leave status
- **Approval Workflows**: Manager approval system for employee submissions
- **Real-time Dashboard**: Live statistics and status updates for all user roles
- **Excel Data Import**: Upload and process attendance swipe data (placeholder)
- **Audit Trails**: Complete system activity logging
- **Mobile Responsive**: Works seamlessly on desktop, tablet, and mobile devices

### User Roles & Capabilities

#### 🧑‍💼 Employee
- Submit daily attendance status (In Office/WFH/Leave)
- View personal attendance history and statistics
- Track approval status of submissions
- Role-specific dashboard with personal metrics

#### 👨‍💼 Manager
- View and approve team member submissions
- Access team-wide statistics and reports
- Manage pending approvals queue
- Team performance dashboard

#### 👩‍💼 Admin
- System-wide statistics and user management
- Access to all user data and system metrics
- File upload capabilities for data import
- Complete system administration

## 🏗️ Technology Stack

### Backend (Python/Flask)
- **Flask 2.3.3**: Web framework for API development
- **MongoDB**: NoSQL database for data storage
- **PyMongo**: MongoDB driver for Python
- **Flask-JWT-Extended**: JWT authentication and authorization
- **Flask-CORS**: Cross-origin resource sharing
- **Bcrypt**: Secure password hashing
- **Pandas**: Excel file processing (ready for implementation)

### Frontend (React)
- **React 18**: Modern JavaScript library for UI
- **Axios**: HTTP client for API communication
- **React Router**: Client-side routing
- **Moment.js**: Date and time manipulation
- **Font Awesome**: Icons and visual elements
- **Custom CSS**: Responsive design with utility classes

## 📦 Installation & Setup

### Prerequisites
- **Python 3.8+**: Backend runtime
- **Node.js 16+**: Frontend development (for building)
- **MongoDB**: Database (local or MongoDB Atlas)
- **Git**: Version control

### 🚀 Quick Start (One Command Setup)

1. **Extract the project**:
   ```bash
   unzip employee-timesheet-fullstack.zip
   cd employee-timesheet-fullstack
   ```

2. **Install all dependencies**:
   ```bash
   npm run install-all
   ```

3. **Setup database with sample data**:
   ```bash
   npm run setup
   ```

4. **Build and start the application**:
   ```bash
   npm run build
   npm start
   ```

5. **Visit the application**:
   Open your browser and go to: **http://localhost:5000**

### 🔧 Manual Setup (Alternative)

If you prefer to set up manually:

```bash
# 1. Backend Setup
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# 2. Frontend Setup
cd frontend
npm install
npm run build
cd ..

# 3. Database Setup
python scripts/setup_db.py

# 4. Start the server
python app.py
```

## 🌐 Access the Application

After starting the server:
- **Website**: http://localhost:5000
- **API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 🔐 Demo Login Credentials

The system comes with pre-configured demo accounts:

| Role | Email | Password | Access Level |
|------|--------|----------|--------------|
| **Admin** | admin@company.com | password123 | Full system access |
| **Manager** | sarah@company.com | password123 | Team management |
| **Employee** | john@company.com | password123 | Personal timesheet |
| **Employee** | alice@company.com | password123 | Personal timesheet |
| **Employee** | bob@company.com | password123 | Personal timesheet |

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user info

### Employee Operations
- `POST /api/employee/status` - Submit daily status
- `GET /api/employee/status` - Get attendance history

### Manager Operations
- `GET /api/manager/team` - Get team members
- `GET /api/manager/approvals` - Get pending approvals
- `PUT /api/manager/status/{id}/approve` - Approve/reject status

### Admin Operations
- `GET /api/admin/stats` - Get system statistics
- `POST /api/upload/attendance-swipe` - Upload Excel data

## 🎯 Key Features Demonstrated

### ✅ Implemented & Working
1. **Complete Authentication System**
   - JWT-based login/logout
   - Role-based access control
   - Secure password hashing

2. **Real-time Dashboard**
   - Role-specific statistics
   - Live data updates
   - Interactive user interface

3. **Employee Self-Service**
   - Daily status submission
   - Personal history tracking
   - Status approval monitoring

4. **Manager Tools**
   - Team overview dashboard
   - Approval workflow management
   - Team performance metrics

5. **Admin Panel**
   - System-wide statistics
   - User management capabilities
   - Audit trail monitoring

### 🔧 Ready for Extension
1. **Excel File Processing** - Backend API ready, needs frontend upload component
2. **Email Notifications** - Infrastructure in place for SMTP integration
3. **Advanced Reporting** - Database queries optimized for complex reports
4. **Mobile App API** - RESTful API ready for mobile app development

## 🚀 Deployment Options

### Local Development
```bash
python app.py
# Serves both frontend and API on http://localhost:5000
```

### Production Deployment
```bash
# Using Gunicorn
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app

# Using Docker (create Dockerfile)
# docker build -t timesheet-app .
# docker run -p 5000:5000 timesheet-app
```

### Environment Configuration
Create a `.env` file for production:
```env
FLASK_ENV=production
FLASK_DEBUG=False
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET_KEY=your-production-secret-key
PORT=5000
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with salt for password security
- **Role-Based Authorization**: Granular access control
- **CORS Protection**: Controlled cross-origin requests
- **Input Validation**: Server-side validation for all inputs
- **Audit Logging**: Complete user action tracking

## 📈 Performance & Scalability

- **Optimized Database**: Proper indexing for fast queries
- **Efficient API Design**: RESTful endpoints with proper HTTP methods
- **Frontend Optimization**: Built React app with code splitting
- **Caching Ready**: Structure supports Redis integration
- **Horizontal Scaling**: Stateless design for load balancing

## 🐛 Troubleshooting

### Common Issues
1. **Database Connection**: Ensure MongoDB is running on localhost:27017
2. **Port Conflicts**: Make sure port 5000 is available
3. **Dependencies**: Run `pip install -r requirements.txt` if modules are missing
4. **Build Issues**: Delete `frontend/node_modules` and run `npm install` again

### Debug Mode
Enable debug mode by setting `FLASK_DEBUG=True` in `.env` file.

## 🔄 Development Workflow

### Adding New Features
1. **Backend**: Add routes in `routes/` directory
2. **Frontend**: Modify `frontend/src/App.js` or create new components
3. **Database**: Update models in `models/` directory
4. **Testing**: Use the demo accounts to test functionality

### Building for Production
```bash
cd frontend
npm run build
cd ..
python app.py  # Serves built React app + API
```

## 📞 Support & Documentation

- **API Documentation**: Available at `/api/health` endpoint
- **Frontend Components**: Documented in React component files
- **Database Schema**: Defined in `models/` directory
- **Configuration**: Environment variables in `.env` file

## 🎉 What You Get

This **Employee Timesheet Management System** provides:

✅ **Immediate Working Application**: Login and start using right away  
✅ **Complete Source Code**: Full backend and frontend implementation  
✅ **Production Ready**: Deployable to any server environment  
✅ **Extensible Architecture**: Easy to add new features  
✅ **Role-Based Security**: Enterprise-grade authentication  
✅ **Modern UI/UX**: Professional, responsive design  
✅ **API Documentation**: Clear endpoint structure  
✅ **Sample Data**: Pre-configured users and test scenarios  

**Perfect for**: Startups, small businesses, enterprise demos, or as a foundation for larger workforce management systems.

---

**Built with ❤️ using Python Flask + React** 🐍 ⚛️
