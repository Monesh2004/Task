import { useState } from 'react';
import TaskItem from './TaskItem';
import { Filter, ListTodo, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

function TaskList({ tasks, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('deadline'); // deadline, created, status

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'deadline') {
      return new Date(a.deadline) - new Date(b.deadline);
    } else if (sortBy === 'created') {
      return new Date(b.created_at) - new Date(a.created_at);
    } else if (sortBy === 'status') {
      const statusOrder = { 'todo': 1, 'in-progress': 2, 'completed': 3 };
      return statusOrder[a.status] - statusOrder[b.status];
    }
    return 0;
  });

  const handleEdit = (id) => {
    setEditingId(id);
  };

  const handleSave = async (id, taskData) => {
    await onUpdate(id, taskData);
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleQuickStatusChange = async (taskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      await onUpdate(taskId, { ...task, status: newStatus });
    }
  };

  const getStatusCounts = () => {
    return {
      all: tasks.length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
      completed: tasks.filter((t) => t.status === 'completed').length,
    };
  };

  const counts = getStatusCounts();

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-[#111111] rounded-full mb-4">
          <ListTodo className="w-10 h-10 text-gray-500" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">No tasks yet</h3>
        <p className="text-gray-400 mb-6">Get started by creating your first task</p>
      </div>
    );
  }

  return (
    <div>
      {/* Filter and Sort Controls */}
      <div className="mb-6 space-y-4">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400 mr-2" />
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${
              filter === 'all'
                ? 'bg-white text-black shadow-lg'
                : 'bg-[#111111] text-gray-400 border border-[#2a2a2a] hover:border-white/50 hover:text-white'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            All
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              filter === 'all' ? 'bg-black/10' : 'bg-[#1a1a1a]'
            }`}>
              {counts.all}
            </span>
          </button>
          <button
            onClick={() => setFilter('todo')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${
              filter === 'todo'
                ? 'bg-white text-black shadow-lg'
                : 'bg-[#111111] text-gray-400 border border-[#2a2a2a] hover:border-white/50 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            To Do
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              filter === 'todo' ? 'bg-black/10' : 'bg-[#1a1a1a]'
            }`}>
              {counts.todo}
            </span>
          </button>
          <button
            onClick={() => setFilter('in-progress')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${
              filter === 'in-progress'
                ? 'bg-white text-black shadow-lg'
                : 'bg-[#111111] text-gray-400 border border-[#2a2a2a] hover:border-white/50 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            In Progress
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              filter === 'in-progress' ? 'bg-black/10' : 'bg-[#1a1a1a]'
            }`}>
              {counts['in-progress']}
            </span>
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${
              filter === 'completed'
                ? 'bg-white text-black shadow-lg'
                : 'bg-[#111111] text-gray-400 border border-[#2a2a2a] hover:border-white/50 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Completed
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              filter === 'completed' ? 'bg-black/10' : 'bg-[#1a1a1a]'
            }`}>
              {counts.completed}
            </span>
          </button>
        </div>

        {/* Sort Options */}
        {filteredTasks.length > 1 && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 bg-[#111111] border border-[#2a2a2a] rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
            >
              <option value="deadline">Deadline</option>
              <option value="created">Recently Created</option>
              <option value="status">Status</option>
            </select>
          </div>
        )}
      </div>

      {/* Tasks Grid/List */}
      <div className="space-y-3">
        {sortedTasks.length === 0 ? (
          <div className="text-center py-12 bg-[#111111] border border-[#2a2a2a] rounded-xl">
            <AlertCircle className="w-12 h-12 text-gray-500 mx-auto mb-3" />
            <p className="text-gray-400">No tasks found in this category.</p>
            <p className="text-sm text-gray-500 mt-1">Try selecting a different filter.</p>
          </div>
        ) : (
          sortedTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isEditing={editingId === task.id}
              onEdit={() => handleEdit(task.id)}
              onSave={(taskData) => handleSave(task.id, taskData)}
              onCancel={handleCancel}
              onDelete={() => onDelete(task.id)}
              onQuickStatusChange={(newStatus) => handleQuickStatusChange(task.id, newStatus)}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default TaskList;
