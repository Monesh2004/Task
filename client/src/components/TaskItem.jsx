import { useState } from 'react';
import TaskForm from './TaskForm';
import { Check, Calendar, Edit, Trash2, ChevronDown, ChevronUp, Clock, MoreVertical, Circle, CheckCircle2, ArrowRight, Download } from 'lucide-react';
import { exportToCalendar } from '../utils/calendarExport';

function TaskItem({ task, isEditing, onEdit, onSave, onCancel, onDelete, onQuickStatusChange }) {
  const [showDetails, setShowDetails] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'todo':
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
      case 'in-progress':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'completed':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'todo':
        return 'To Do';
      case 'in-progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeRemaining = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate - now;

    if (diff < 0) {
      return { text: 'Overdue', color: 'text-red-400', bg: 'bg-red-500/10', icon: Clock };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return { text: `${days}d ${hours}h left`, color: 'text-green-400', bg: 'bg-green-500/10', icon: CheckCircle2 };
    } else if (hours > 0) {
      return { text: `${hours}h ${minutes}m left`, color: 'text-yellow-400', bg: 'bg-yellow-500/10', icon: Clock };
    } else {
      return { text: `${minutes}m left`, color: 'text-red-400', bg: 'bg-red-500/10', icon: Clock };
    }
  };

  const timeInfo = getTimeRemaining(task.deadline);
  const TimeIcon = timeInfo.icon;

  const handleStatusToggle = () => {
    if (task.status === 'completed') {
      onQuickStatusChange('todo');
    } else if (task.status === 'todo') {
      onQuickStatusChange('in-progress');
    } else {
      onQuickStatusChange('completed');
    }
  };

  if (isEditing) {
    return (
      <div className="bg-[#111111] border-2 border-white/20 rounded-xl p-4 shadow-lg">
        <TaskForm
          initialData={task}
          onSubmit={onSave}
          onCancel={onCancel}
        />
      </div>
    );
  }

  return (
    <div className="group bg-gradient-to-br from-[#111111] to-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-4 hover:border-[#3a3a3a] transition-all duration-300 shadow-md hover:shadow-xl">
      <div className="flex items-start gap-4">
        {/* Checkbox/Status Toggle */}
        <button
          onClick={handleStatusToggle}
          className="mt-1 flex-shrink-0"
          title={`Mark as ${task.status === 'completed' ? 'incomplete' : 'complete'}`}
        >
          {task.status === 'completed' ? (
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 transition">
              <Check className="w-4 h-4 text-white" strokeWidth={3} />
            </div>
          ) : (
            <div className="w-6 h-6 border-2 border-gray-500 rounded-full hover:border-white transition flex items-center justify-center">
              <Circle className="w-4 h-4 text-transparent" />
            </div>
          )}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <h3 className={`text-base font-semibold mb-1 ${
                task.status === 'completed' 
                  ? 'text-gray-500 line-through' 
                  : 'text-white group-hover:text-white'
              }`}>
                {task.title}
              </h3>
              {task.description && (
                <p className="text-sm text-gray-400 line-clamp-2 mb-2">{task.description}</p>
              )}
            </div>

            {/* Status Badge */}
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border flex-shrink-0 ${getStatusColor(task.status)}`}>
              {getStatusLabel(task.status)}
            </span>
          </div>

          {/* Quick Info Bar */}
          <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-[#2a2a2a]">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(task.deadline)}</span>
            </div>
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${timeInfo.bg} ${timeInfo.color}`}>
              <TimeIcon className="w-3.5 h-3.5" />
              <span>{timeInfo.text}</span>
            </div>
          </div>

          {/* Action Buttons - Always Visible but Subtle */}
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#2a2a2a]">
            <button
              onClick={onEdit}
              className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white bg-[#1a1a1a] hover:bg-[#222222] border border-[#2a2a2a] rounded-lg transition flex items-center gap-1.5"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              onClick={() => exportToCalendar(task)}
              className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white bg-[#1a1a1a] hover:bg-[#222222] border border-[#2a2a2a] rounded-lg transition flex items-center gap-1.5"
              title="Add to Calendar"
            >
              <Download className="w-3.5 h-3.5" />
              Calendar
            </button>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white bg-[#1a1a1a] hover:bg-[#222222] border border-[#2a2a2a] rounded-lg transition flex items-center gap-1.5"
            >
              {showDetails ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Details
                </>
              )}
            </button>
            <button
              onClick={onDelete}
              className="px-3 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 bg-red-600/10 hover:bg-red-600/20 border border-red-600/30 rounded-lg transition flex items-center gap-1.5 ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>

          {/* Expandable Details */}
          {showDetails && (
            <div className="mt-3 pt-3 border-t border-[#2a2a2a] space-y-2">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-gray-500 block mb-1">Created</span>
                  <span className="text-gray-300">{formatDate(task.created_at)}</span>
                </div>
                {task.updated_at && task.updated_at !== task.created_at && (
                  <div>
                    <span className="text-gray-500 block mb-1">Last Updated</span>
                    <span className="text-gray-300">{formatDate(task.updated_at)}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskItem;
