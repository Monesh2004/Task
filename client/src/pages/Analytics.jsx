import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowLeft, TrendingUp, Calendar, Activity } from 'lucide-react';

function Analytics() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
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

  // Calculate statistics
  const getStatusData = () => {
    const statusCounts = {
      'To Do': tasks.filter(t => t.status === 'todo').length,
      'In Progress': tasks.filter(t => t.status === 'in-progress').length,
      'Completed': tasks.filter(t => t.status === 'completed').length,
    };
    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  };

  const getWeeklyData = () => {
    const last7Days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayTasks = tasks.filter(task => {
        const taskDate = new Date(task.created_at).toISOString().split('T')[0];
        return taskDate === dateStr;
      });

      last7Days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        created: dayTasks.length,
        completed: dayTasks.filter(t => t.status === 'completed').length,
      });
    }
    
    return last7Days;
  };

  const getMonthlyData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const monthlyData = months.map(month => ({ month, created: 0, completed: 0 }));

    tasks.forEach(task => {
      const taskDate = new Date(task.created_at);
      if (taskDate.getFullYear() === currentYear) {
        const monthIndex = taskDate.getMonth();
        monthlyData[monthIndex].created++;
        if (task.status === 'completed') {
          monthlyData[monthIndex].completed++;
        }
      }
    });

    return monthlyData;
  };

  const getCompletionRate = () => {
    if (tasks.length === 0) return 0;
    return Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100);
  };

  const statusData = getStatusData();
  const weeklyData = getWeeklyData();
  const monthlyData = getMonthlyData();
  const completionRate = getCompletionRate();

  const COLORS = ['#6b7280', '#eab308', '#22c55e'];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium mb-1">{payload[0].payload.date || payload[0].payload.month}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-gray-400">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="bg-[#111111] border-b border-[#2a2a2a] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/home')}
                className="p-2 text-gray-400 hover:text-white transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Activity className="w-6 h-6" />
                Analytics
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400 hidden sm:block">Welcome, <span className="text-white font-medium">{user?.username}</span></span>
              <button
                onClick={() => navigate('/profile')}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg hover:bg-[#222222] transition"
              >
                Profile
              </button>
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Total Tasks</span>
              <Calendar className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-white">{tasks.length}</div>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Completion Rate</span>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white">{completionRate}%</div>
          </div>
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Completed Tasks</span>
              <Activity className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white">
              {tasks.filter(t => t.status === 'completed').length}
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="space-y-6">
          {/* Status Distribution Pie Chart */}
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-6">Task Status Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Weekly Activity Line Chart */}
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-6">Last 7 Days Activity</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="created" stroke="#3b82f6" strokeWidth={2} name="Created" />
                <Line type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={2} name="Completed" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Activity Bar Chart */}
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#111111] border border-[#2a2a2a] rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-6">Monthly Activity (This Year)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="created" fill="#3b82f6" name="Created" />
                <Bar dataKey="completed" fill="#22c55e" name="Completed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Analytics;

