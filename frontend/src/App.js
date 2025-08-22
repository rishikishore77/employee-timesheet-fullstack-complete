import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import moment from 'moment';
import './App.css';

// API Base URL
const API_BASE = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api';

// Axios configuration
axios.defaults.baseURL = API_BASE;

// Authentication Context
const AuthContext = React.createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get('/auth/me');
      setUser(response.data.user);
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post('/auth/login', { email, password });
      const { access_token, user } = response.data;
      
      localStorage.setItem('token', access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      setUser(user);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const value = { user, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Login Component
function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = React.useContext(AuthContext);

  const demoUsers = [
    { email: 'john@company.com', role: 'Employee', password: 'password123' },
    { email: 'sarah@company.com', role: 'Manager', password: 'password123' },
    { email: 'admin@company.com', role: 'Admin', password: 'password123' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(email, password);
    
    if (!result.success) {
      setError(result.message);
    }
    
    setLoading(false);
  };

  const quickLogin = (user) => {
    setEmail(user.email);
    setPassword(user.password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-lg">
            <i className="fas fa-clock text-2xl text-blue-500"></i>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white">
            Timesheet Management
          </h2>
          <p className="mt-2 text-sm text-blue-100">
            Sign in to your account
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Demo Users */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center mb-4">Quick Demo Login:</p>
            <div className="space-y-2">
              {demoUsers.map((user, index) => (
                <button
                  key={index}
                  onClick={() => quickLogin(user)}
                  className="w-full text-left px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between">
                    <span className="font-medium">{user.role}</span>
                    <span className="text-gray-500">{user.email}</span>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 text-center mt-2">
              Password for all demo accounts: password123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Header Component
function Header() {
  const { user, logout } = React.useContext(AuthContext);
  const [currentTime, setCurrentTime] = useState(moment());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(moment());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Welcome back, {user?.name}!
            </h2>
            <p className="text-sm text-gray-600">
              {currentTime.format('dddd, MMMM Do YYYY')}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">
              {currentTime.format('HH:mm:ss')}
            </p>
            <p className="text-xs text-gray-600">
              {currentTime.format('ddd, MMM DD')}
            </p>
          </div>

          <button
            onClick={logout}
            className="flex items-center p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-2">
              <i className="fas fa-user text-white text-sm"></i>
            </div>
            <span className="text-sm font-medium mr-2">{user?.name}</span>
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </div>
    </header>
  );
}

// Sidebar Component
function Sidebar({ activeView, setActiveView }) {
  const { user } = React.useContext(AuthContext);

  const menuItems = {
    employee: [
      { id: 'dashboard', icon: 'fas fa-home', label: 'Dashboard' },
      { id: 'submit-status', icon: 'fas fa-calendar-check', label: 'Submit Status' },
      { id: 'history', icon: 'fas fa-history', label: 'History' },
      { id: 'mismatch', icon: 'fas fa-exclamation-triangle', label: 'Mismatches' }
    ],
    manager: [
      { id: 'dashboard', icon: 'fas fa-tachometer-alt', label: 'Dashboard' },
      { id: 'team-status', icon: 'fas fa-users', label: 'Team Status' },
      { id: 'approvals', icon: 'fas fa-check-circle', label: 'Approvals' },
      { id: 'team-reports', icon: 'fas fa-chart-bar', label: 'Reports' }
    ],
    admin: [
      { id: 'dashboard', icon: 'fas fa-cogs', label: 'Dashboard' },
      { id: 'user-management', icon: 'fas fa-user-cog', label: 'Users' },
      { id: 'system-stats', icon: 'fas fa-chart-line', label: 'Statistics' },
      { id: 'data-upload', icon: 'fas fa-upload', label: 'Upload' }
    ]
  };

  const currentMenuItems = menuItems[user?.role] || [];

  return (
    <div className="sidebar fixed left-0 top-0 w-64 h-full bg-gray-900 text-white shadow-lg z-50">
      <div className="sidebar-header p-6 border-b border-gray-700">
        <div className="flex items-center">
          <i className="fas fa-clock text-2xl text-blue-400 mr-3"></i>
          <div>
            <h1 className="text-lg font-bold">Timesheet</h1>
            <p className="text-sm text-gray-400">Management</p>
          </div>
        </div>
      </div>

      <div className="sidebar-content p-4">
        <div className="user-info mb-6 p-3 bg-gray-800 rounded-lg">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-3">
              <i className="fas fa-user text-white"></i>
            </div>
            <div>
              <p className="font-medium text-sm">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        <nav className="space-y-1">
          {currentMenuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center px-4 py-3 text-sm rounded-lg transition-colors duration-200 ${
                activeView === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <i className={`${item.icon} w-5 mr-3`}></i>
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

// Employee Components
function StatusSubmissionForm({ onBack, onSuccess }) {
  const [status, setStatus] = useState('in_office');
  const [type, setType] = useState('full_day');
  const [location, setLocation] = useState('');
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/employee/status', {
        date,
        status,
        type,
        location,
        comments
      });

      if (response.data.success) {
        alert('✅ Status submitted successfully!');
        if (onSuccess) onSuccess();
        // Reset form
        setComments('');
        setLocation('');
      }
    } catch (error) {
      alert('❌ Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Submit Daily Status</h2>
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
          <i className="fas fa-arrow-left text-xl"></i>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="full_day">Full Day</option>
              <option value="half_day">Half Day</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="in_office">In Office</option>
            <option value="work_from_home">Work from Home</option>
            <option value="on_leave">On Leave</option>
          </select>
        </div>

        {status !== 'in_office' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={status === 'work_from_home' ? 'e.g., Home, Client Office' : 'Leave location'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Comments (Optional)</label>
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Any additional details..."
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          ></textarea>
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block mr-2"></div>
                Submitting...
              </>
            ) : (
              <>
                <i className="fas fa-check mr-2"></i>
                Submit Status
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function StatusHistory({ onBack }) {
  const [statusHistory, setStatusHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(moment().format('MM'));
  const [year, setYear] = useState(moment().format('YYYY'));

  useEffect(() => {
    fetchStatusHistory();
  }, [month, year]);

  const fetchStatusHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/employee/status?month=${month}&year=${year}`);
      if (response.data.success) {
        setStatusHistory(response.data.data.statuses || []);
      }
    } catch (error) {
      console.error('Error fetching status history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      in_office: 'bg-blue-100 text-blue-800',
      work_from_home: 'bg-green-100 text-green-800',
      on_leave: 'bg-orange-100 text-orange-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getApprovalColor = (status) => {
    const colors = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Status History</h2>
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
          <i className="fas fa-arrow-left text-xl"></i>
        </button>
      </div>

      <div className="flex space-x-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                {moment().month(i).format('MMMM')}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading history...</p>
        </div>
      ) : statusHistory.length === 0 ? (
        <div className="text-center py-8">
          <i className="fas fa-calendar-times text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">No status entries found for this period</p>
        </div>
      ) : (
        <div className="space-y-3">
          {statusHistory.map((entry) => (
            <div key={entry.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-600">
                    {moment(entry.date).format('MMM DD, YYYY')}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(entry.status)}`}>
                    {entry.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className="text-xs text-gray-500">
                    {entry.type.replace('_', ' ')}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getApprovalColor(entry.approval_status)}`}>
                  {entry.approval_status.toUpperCase()}
                </span>
              </div>
              {entry.comments && (
                <div className="mt-2 text-sm text-gray-600">
                  <strong>Comments:</strong> {entry.comments}
                </div>
              )}
              {entry.location && (
                <div className="mt-1 text-sm text-gray-500">
                  <strong>Location:</strong> {entry.location}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Manager Components
function TeamStatusView({ onBack }) {
  const [teamStatus, setTeamStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));

  useEffect(() => {
    fetchTeamStatus();
  }, [selectedDate]);

  const fetchTeamStatus = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/manager/team/status?date=${selectedDate}`);
      if (response.data.success) {
        setTeamStatus(response.data.data.team_members || []);
      }
    } catch (error) {
      console.error('Error fetching team status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      in_office: 'bg-blue-100 text-blue-800',
      work_from_home: 'bg-green-100 text-green-800',
      on_leave: 'bg-orange-100 text-orange-800'
    };
    const badgeColor = badges[status] || 'bg-gray-100 text-gray-800';
    return `px-2 py-1 rounded-full text-xs font-medium ${badgeColor}`;
  };

  const getApprovalBadge = (status) => {
    const badges = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800'
    };
    const badgeColor = badges[status] || 'bg-gray-100 text-gray-800';
    return `px-2 py-1 rounded-full text-xs font-medium ${badgeColor}`;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Team Status</h2>
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
          <i className="fas fa-arrow-left text-xl"></i>
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading team status...</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Emp ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Approval
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {teamStatus.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                    No team members found
                  </td>
                </tr>
              ) : (
                teamStatus.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-white text-xs font-medium">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div className="text-sm font-medium text-gray-900">{member.name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {member.employee_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {member.has_submitted ? (
                        <span className={getStatusBadge(member.status.status)}>
                          {member.status.status.replace('_', ' ').toUpperCase()}
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          NO SUBMISSION
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {member.has_submitted ? (
                        member.status.type.replace('_', ' ')
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {member.has_submitted ? (
                        <span className={getApprovalBadge(member.status.approval_status)}>
                          {member.status.approval_status.toUpperCase()}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ApprovalsView({ onBack }) {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/manager/approvals');
      if (response.data.success) {
        setApprovals(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (statusId, action) => {
    try {
      const response = await axios.put(`/manager/status/${statusId}/approve`, {
        action: action
      });
      
      if (response.data.success) {
        alert(`✅ Status ${action}d successfully!`);
        fetchApprovals(); // Refresh the list
      }
    } catch (error) {
      alert('❌ Error: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Pending Approvals</h2>
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
          <i className="fas fa-arrow-left text-xl"></i>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading approvals...</p>
        </div>
      ) : approvals.length === 0 ? (
        <div className="text-center py-8">
          <i className="fas fa-check-circle text-4xl text-green-300 mb-4"></i>
          <p className="text-gray-500">No pending approvals</p>
        </div>
      ) : (
        <div className="space-y-4">
          {approvals.map((approval) => (
            <div key={approval.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                      <i className="fas fa-user text-white text-xs"></i>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{approval.employee.name}</h3>
                      <p className="text-sm text-gray-500">{approval.employee.employee_id} - {approval.employee.department}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Date:</span>
                      <p className="text-gray-600">{moment(approval.date).format('MMM DD, YYYY')}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Status:</span>
                      <p className="text-gray-600">{approval.status.replace('_', ' ').toUpperCase()}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Type:</span>
                      <p className="text-gray-600">{approval.type.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Location:</span>
                      <p className="text-gray-600">{approval.location || '-'}</p>
                    </div>
                  </div>
                  
                  {approval.comments && (
                    <div className="mt-3">
                      <span className="font-medium text-gray-700">Comments:</span>
                      <p className="text-gray-600 text-sm">{approval.comments}</p>
                    </div>
                  )}
                  
                  <div className="mt-3 text-xs text-gray-500">
                    Submitted: {moment(approval.submitted_at).format('MMM DD, YYYY HH:mm')}
                    {approval.is_late_submission && (
                      <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 rounded-full">Late</span>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => handleApproval(approval.id, 'approve')}
                    className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 text-sm font-medium"
                  >
                    <i className="fas fa-check mr-1"></i>
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproval(approval.id, 'reject')}
                    className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 text-sm font-medium"
                  >
                    <i className="fas fa-times mr-1"></i>
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Admin Components
function SystemStatsView({ onBack }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSystemStats();
  }, []);

  const fetchSystemStats = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/admin/stats');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching system stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">System Statistics</h2>
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
          <i className="fas fa-arrow-left text-xl"></i>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading statistics...</p>
        </div>
      ) : stats ? (
        <div className="space-y-6">
          {/* User Statistics */}
          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-4">User Statistics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <i className="fas fa-users text-2xl text-blue-600 mb-2"></i>
                <p className="text-2xl font-bold text-blue-800">{stats.users.total}</p>
                <p className="text-sm text-blue-600">Total Users</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <i className="fas fa-user-tie text-2xl text-green-600 mb-2"></i>
                <p className="text-2xl font-bold text-green-800">{stats.users.employees}</p>
                <p className="text-sm text-green-600">Employees</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                <i className="fas fa-users-cog text-2xl text-purple-600 mb-2"></i>
                <p className="text-2xl font-bold text-purple-800">{stats.users.managers}</p>
                <p className="text-sm text-purple-600">Managers</p>
              </div>
            </div>
          </div>

          {/* Attendance Statistics */}
          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-4">Attendance Statistics ({stats.attendance.current_month})</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                <i className="fas fa-calendar-check text-2xl text-orange-600 mb-2"></i>
                <p className="text-2xl font-bold text-orange-800">{stats.attendance.total_submissions}</p>
                <p className="text-sm text-orange-600">Total Submissions</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <i className="fas fa-check-circle text-2xl text-green-600 mb-2"></i>
                <p className="text-2xl font-bold text-green-800">{stats.attendance.approved}</p>
                <p className="text-sm text-green-600">Approved</p>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <i className="fas fa-clock text-2xl text-yellow-600 mb-2"></i>
                <p className="text-2xl font-bold text-yellow-800">{stats.attendance.pending}</p>
                <p className="text-sm text-yellow-600">Pending</p>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          {stats.recent_activity && stats.recent_activity.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-4">Recent Activity</h3>
              <div className="space-y-2">
                {stats.recent_activity.map((activity, index) => (
                  <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <i className="fas fa-user text-blue-600 text-xs"></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        {activity.user_name} ({activity.user_role}) - {activity.action}
                      </p>
                      <p className="text-xs text-gray-600">
                        {moment(activity.timestamp).format('MMM DD, YYYY HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <i className="fas fa-exclamation-triangle text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">Unable to load statistics</p>
        </div>
      )}
    </div>
  );
}

function DataUploadView({ onBack }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Data Upload</h2>
        <button onClick={onBack} className="text-gray-500 hover:text-gray-700">
          <i className="fas fa-arrow-left text-xl"></i>
        </button>
      </div>

      <div className="space-y-6">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <i className="fas fa-upload text-4xl text-gray-400 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-800 mb-2">Upload Attendance Data</h3>
          <p className="text-gray-600 mb-4">Upload Excel files with attendance swipe data or work from home approvals</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium">
              <i className="fas fa-file-excel mr-2"></i>
              Upload Attendance Swipe Data
            </button>
            <button className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium">
              <i className="fas fa-home mr-2"></i>
              Upload Work From Home Data
            </button>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">
            <i className="fas fa-info-circle mr-2"></i>
            File Upload Requirements
          </h4>
          <div className="text-sm text-blue-700 space-y-1">
            <p>• <strong>Attendance Swipe:</strong> 13 columns (Sr No, Employee Code, Name, Date, etc.)</p>
            <p>• <strong>Work From Home:</strong> 6 columns (Name, Department, Category, Start Date, End Date, Duration)</p>
            <p>• <strong>Supported formats:</strong> .xlsx, .xls, .csv</p>
            <p>• <strong>Maximum file size:</strong> 16MB</p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-medium text-yellow-800 mb-2">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            Coming Soon
          </h4>
          <p className="text-sm text-yellow-700">
            File upload functionality is ready in the backend API. The frontend upload component will be implemented in the next update.
          </p>
        </div>
      </div>
    </div>
  );
}

// Main Application Container
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const { user, loading } = React.useContext(AuthContext);
  const [activeView, setActiveView] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    if (!user) return;
    
    setDashboardLoading(true);
    try {
      if (user.role === 'admin') {
        const response = await axios.get('/admin/stats');
        setStats(response.data.data);
      } else if (user.role === 'manager') {
        const response = await axios.get('/manager/approvals?limit=5');
        setStats({ pendingApprovals: response.data.count });
      } else {
        const response = await axios.get('/employee/status');
        setStats(response.data.data.summary);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setDashboardLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  // Render different views based on activeView
  const renderContent = () => {
    // Employee Views
    if (user.role === 'employee') {
      switch (activeView) {
        case 'submit-status':
          return (
            <StatusSubmissionForm
              onBack={() => setActiveView('dashboard')}
              onSuccess={() => {
                setActiveView('dashboard');
                fetchStats();
              }}
            />
          );
        case 'history':
          return <StatusHistory onBack={() => setActiveView('dashboard')} />;
        case 'mismatch':
          return (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Mismatch Reports</h2>
                <button onClick={() => setActiveView('dashboard')} className="text-gray-500 hover:text-gray-700">
                  <i className="fas fa-arrow-left text-xl"></i>
                </button>
              </div>
              <div className="text-center py-8">
                <i className="fas fa-exclamation-triangle text-4xl text-orange-300 mb-4"></i>
                <p className="text-gray-500 mb-4">Mismatch reporting feature</p>
                <p className="text-sm text-gray-400">This feature will be implemented to handle attendance discrepancies between your reported status and swipe data.</p>
              </div>
            </div>
          );
        default:
          break;
      }
    }

    // Manager Views
    if (user.role === 'manager') {
      switch (activeView) {
        case 'team-status':
          return <TeamStatusView onBack={() => setActiveView('dashboard')} />;
        case 'approvals':
          return <ApprovalsView onBack={() => setActiveView('dashboard')} />;
        case 'team-reports':
          return (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Team Reports</h2>
                <button onClick={() => setActiveView('dashboard')} className="text-gray-500 hover:text-gray-700">
                  <i className="fas fa-arrow-left text-xl"></i>
                </button>
              </div>
              <div className="text-center py-8">
                <i className="fas fa-chart-bar text-4xl text-blue-300 mb-4"></i>
                <p className="text-gray-500 mb-4">Team reporting feature</p>
                <p className="text-sm text-gray-400">Generate comprehensive reports for your team's attendance and performance metrics.</p>
              </div>
            </div>
          );
        default:
          break;
      }
    }

    // Admin Views
    if (user.role === 'admin') {
      switch (activeView) {
        case 'user-management':
          return (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800">User Management</h2>
                <button onClick={() => setActiveView('dashboard')} className="text-gray-500 hover:text-gray-700">
                  <i className="fas fa-arrow-left text-xl"></i>
                </button>
              </div>
              <div className="text-center py-8">
                <i className="fas fa-user-cog text-4xl text-green-300 mb-4"></i>
                <p className="text-gray-500 mb-4">User management interface</p>
                <p className="text-sm text-gray-400">Create, edit, and manage system users and their permissions.</p>
              </div>
            </div>
          );
        case 'system-stats':
          return <SystemStatsView onBack={() => setActiveView('dashboard')} />;
        case 'data-upload':
          return <DataUploadView onBack={() => setActiveView('dashboard')} />;
        default:
          break;
      }
    }

    // Default Dashboard View
    return (
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600">
            Today is {moment().format('dddd, MMMM Do YYYY')}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {user.role === 'admin' && stats && (
            <>
              <StatCard 
                title="Total Users" 
                value={stats.users?.total || 0} 
                icon="fas fa-users" 
                color="blue" 
              />
              <StatCard 
                title="Employees" 
                value={stats.users?.employees || 0} 
                icon="fas fa-user-tie" 
                color="green" 
              />
              <StatCard 
                title="Managers" 
                value={stats.users?.managers || 0} 
                icon="fas fa-users-cog" 
                color="purple" 
              />
              <StatCard 
                title="This Month" 
                value={stats.attendance?.total_submissions || 0} 
                icon="fas fa-calendar-check" 
                color="orange" 
                subtitle="Submissions"
              />
            </>
          )}
          
          {user.role === 'manager' && (
            <>
              <StatCard 
                title="Pending Approvals" 
                value={stats?.pendingApprovals || 0} 
                icon="fas fa-clock" 
                color="yellow" 
              />
              <StatCard 
                title="Team Management" 
                value="Active" 
                icon="fas fa-users" 
                color="blue" 
              />
            </>
          )}
          
          {user.role === 'employee' && stats && (
            <>
              <StatCard 
                title="Total Entries" 
                value={stats.total_entries || 0} 
                icon="fas fa-calendar-check" 
                color="blue" 
              />
              <StatCard 
                title="Approved" 
                value={stats.approval_status?.approved || 0} 
                icon="fas fa-check-circle" 
                color="green" 
              />
              <StatCard 
                title="Pending" 
                value={stats.approval_status?.pending || 0} 
                icon="fas fa-clock" 
                color="yellow" 
              />
              <StatCard 
                title="In Office" 
                value={stats.work_status?.in_office || 0} 
                icon="fas fa-building" 
                color="purple" 
              />
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {user.role === 'employee' && (
              <>
                <ActionButton 
                  title="Submit Today's Status" 
                  icon="fas fa-plus-circle" 
                  color="blue" 
                  onClick={() => setActiveView('submit-status')}
                />
                <ActionButton 
                  title="View History" 
                  icon="fas fa-history" 
                  color="green" 
                  onClick={() => setActiveView('history')}
                />
                <ActionButton 
                  title="Report Mismatch" 
                  icon="fas fa-exclamation-triangle" 
                  color="orange" 
                  onClick={() => setActiveView('mismatch')}
                />
              </>
            )}
            
            {user.role === 'manager' && (
              <>
                <ActionButton 
                  title="Review Approvals" 
                  icon="fas fa-check-circle" 
                  color="blue" 
                  onClick={() => setActiveView('approvals')}
                />
                <ActionButton 
                  title="Team Status" 
                  icon="fas fa-users" 
                  color="green" 
                  onClick={() => setActiveView('team-status')}
                />
                <ActionButton 
                  title="Generate Reports" 
                  icon="fas fa-chart-bar" 
                  color="purple" 
                  onClick={() => setActiveView('team-reports')}
                />
              </>
            )}
            
            {user.role === 'admin' && (
              <>
                <ActionButton 
                  title="Manage Users" 
                  icon="fas fa-user-plus" 
                  color="blue" 
                  onClick={() => setActiveView('user-management')}
                />
                <ActionButton 
                  title="System Statistics" 
                  icon="fas fa-chart-line" 
                  color="green" 
                  onClick={() => setActiveView('system-stats')}
                />
                <ActionButton 
                  title="Upload Data" 
                  icon="fas fa-upload" 
                  color="orange" 
                  onClick={() => setActiveView('data-upload')}
                />
              </>
            )}
          </div>
        </div>

        {/* System Status */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">System Status</h2>
          <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <span className="text-green-800 font-medium">System Online</span>
            </div>
            <span className="text-green-600 text-sm">All services operational</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="app">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="main-content ml-64">
        <Header />
        {renderContent()}
      </div>
    </div>
  );
}

// Utility Components
function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-blue-600">{title}</h3>
          <p className="text-3xl font-bold text-blue-800">{value}</p>
          {subtitle && <p className="text-sm text-blue-500">{subtitle}</p>}
        </div>
        <i className={`${icon} text-3xl text-blue-400`}></i>
      </div>
    </div>
  );
}


function ActionButton({ title, icon, color, onClick }) {
  const colorClasses = {
    blue: 'bg-blue-600 hover:bg-blue-700',
    green: 'bg-green-600 hover:bg-green-700',
    purple: 'bg-purple-600 hover:bg-purple-700',
    orange: 'bg-orange-600 hover:bg-orange-700'
  };

  return (
    <button
      onClick={onClick}
      className={`${colorClasses[color]} text-white p-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2`}
    >
      <i className={icon}></i>
      <span className="font-medium">{title}</span>
    </button>
  );
}