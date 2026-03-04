import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import NotificationManager from '../components/NotificationManager';
import { CheckSquare2, Bell, AlertTriangle, ClipboardList, Zap, CheckCircle2, Clock, Plus, Loader2, User, LogOut, BarChart3, ChevronDown } from 'lucide-react';

function Home() {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState('default');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    fetchTasks();

    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await taskAPI.getAll();
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (taskData) => {
    try {
      const response = await taskAPI.create(taskData);
      setTasks([response.data, ...tasks]);
      setShowForm(false);
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Failed to create task');
    }
  };

  const handleUpdateTask = async (id, taskData) => {
    try {
      const response = await taskAPI.update(id, taskData);
      setTasks(tasks.map((task) => (task.id === id ? response.data : task)));
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
    try {
      await taskAPI.delete(id);
      setTasks(tasks.filter((task) => task.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Failed to delete task');
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  // Calculate statistics
  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    overdue: tasks.filter(t => {
      if (t.status === 'completed') return false;
      return new Date(t.deadline) < new Date();
    }).length,
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <NotificationManager tasks={tasks} />

      {/* Header */}
      <header className="bg-[#111111] border-b border-[#2a2a2a] sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-white to-gray-400 rounded-lg flex items-center justify-center">
                <CheckSquare2 className="w-6 h-6 text-black" />
              </div>
              <h1 className="text-2xl font-bold text-white">Task Manager</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400 hidden sm:block">Welcome back, <span className="text-white font-medium">{user?.username}</span></span>
              <button
                onClick={() => navigate('/analytics')}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg hover:bg-[#222222] transition flex items-center gap-2"
                title="View Analytics"
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-[#222222] transition border border-transparent hover:border-[#2a2a2a]"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-lg">
                    {user?.username ? user.username.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-[#2a2a2a]">
                      <p className="text-sm font-medium text-white truncate">{user?.username}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => navigate('/profile')}
                      className="w-full px-4 py-3 text-left text-sm text-gray-300 hover:bg-[#222222] hover:text-white transition flex items-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </button>
                    <button
                      onClick={() => { logout(); navigate('/login'); }}
                      className="w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-[#222222] hover:text-red-300 transition flex items-center gap-2 border-t border-[#2a2a2a]"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Notification Banner */}
        {notificationPermission === 'default' && (
          <div className="mb-6 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/30 rounded-xl p-4 flex items-center justify-between backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-gray-300">Enable notifications to get alerts when 40% of task time remains</span>
            </div>
            <button
              onClick={requestNotificationPermission}
              className="px-4 py-2 text-sm font-medium text-black bg-white rounded-lg hover:bg-gray-100 transition whitespace-nowrap"
            >
              Enable
            </button>
          </div>
        )}
        {notificationPermission === 'denied' && (
          <div className="mb-6 bg-red-900/20 border border-red-800 rounded-xl p-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span className="text-sm text-red-400">Notifications are blocked. Please enable them in your browser settings.</span>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#3a3a3a] transition">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Total Tasks</span>
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-5 h-5 text-blue-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white">{stats.total}</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#3a3a3a] transition">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">In Progress</span>
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-yellow-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white">{stats.inProgress}</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#3a3a3a] transition">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Completed</span>
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white">{stats.completed}</div>
          </div>

          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#3a3a3a] transition">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Overdue</span>
              <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white">{stats.overdue}</div>
          </div>
        </div>

        {/* Progress Bar */}
        {stats.total > 0 && (
          <div className="mb-8 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">Overall Progress</h3>
              <span className="text-2xl font-bold text-white">{completionRate}%</span>
            </div>
            <div className="w-full bg-[#0a0a0a] rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Tasks Section */}
        <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl shadow-2xl p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-[#2a2a2a]">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Your Tasks</h2>
              <p className="text-sm text-gray-400">Manage and track your tasks efficiently</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-6 py-3 text-sm font-semibold text-black bg-white rounded-lg hover:bg-gray-100 transition flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              {showForm ? 'Cancel' : 'Add New Task'}
            </button>
          </div>

          {showForm && (
            <div className="mb-6">
              <TaskForm
                onSubmit={handleAddTask}
                onCancel={() => setShowForm(false)}
              />
            </div>
          )}

          {loading ? (
            <div className="text-center py-16">
              <Loader2 className="w-12 h-12 text-white animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading tasks...</p>
            </div>
          ) : (
            <TaskList
              tasks={tasks}
              onUpdate={handleUpdateTask}
              onDelete={handleDeleteTask}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default Home;
