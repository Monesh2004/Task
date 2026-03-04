import { useState, useEffect, useRef } from 'react';
import Calendar from 'react-calendar';
import { Calendar as CalendarIcon, Clock, X } from 'lucide-react';
import 'react-calendar/dist/Calendar.css';

function TaskForm({ onSubmit, onCancel, initialData = null }) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    deadline: initialData?.deadline
      ? new Date(initialData.deadline).toISOString().slice(0, 16)
      : '',
    status: initialData?.status || 'todo',
  });

  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    initialData?.deadline ? new Date(initialData.deadline) : new Date()
  );
  const [selectedTime, setSelectedTime] = useState(
    initialData?.deadline 
      ? new Date(initialData.deadline).toTimeString().slice(0, 5)
      : new Date().toTimeString().slice(0, 5)
  );
  const calendarRef = useRef(null);

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setShowCalendar(false);
      }
    };

    if (showCalendar) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCalendar]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    // Update deadline when date is selected
    const dateStr = date.toISOString().slice(0, 10);
    const timeStr = selectedTime || '12:00';
    const newDeadline = `${dateStr}T${timeStr}`;
    setFormData({
      ...formData,
      deadline: newDeadline,
    });
  };

  const handleTimeChange = (e) => {
    const time = e.target.value;
    setSelectedTime(time);
    const dateStr = selectedDate.toISOString().slice(0, 10);
    const newDeadline = `${dateStr}T${time}`;
    setFormData({
      ...formData,
      deadline: newDeadline,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.deadline) {
      alert('Title and deadline are required');
      return;
    }
    onSubmit(formData);
    if (!initialData) {
      setFormData({
        title: '',
        description: '',
        deadline: '',
        status: 'todo',
      });
      setSelectedDate(new Date());
      setSelectedTime(new Date().toTimeString().slice(0, 5));
    }
  };

  return (
    <div className="mb-6 p-4 bg-[#111111] border border-[#2a2a2a] rounded-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 className="text-lg font-semibold text-white mb-4">
          {initialData ? 'Edit Task' : 'Add New Task'}
        </h3>
        
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-[#2a2a2a] bg-[#0a0a0a] text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition"
            placeholder="Enter task title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="w-full px-3 py-2 border border-[#2a2a2a] bg-[#0a0a0a] text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition resize-none"
            placeholder="Enter task description"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Deadline *
            </label>
            <div className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  value={formData.deadline ? new Date(formData.deadline).toLocaleString() : ''}
                  onClick={() => setShowCalendar(!showCalendar)}
                  className="w-full px-3 py-2 pr-10 border border-[#2a2a2a] bg-[#0a0a0a] text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition cursor-pointer"
                  placeholder="Select date and time"
                />
                <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
              
              {showCalendar && (
                <div ref={calendarRef} className="absolute z-50 mt-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg shadow-2xl p-4 w-full md:w-auto">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-medium text-white flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4" />
                      Select Date & Time
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCalendar(false)}
                      className="text-gray-400 hover:text-white transition p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <Calendar
                    onChange={handleDateChange}
                    value={selectedDate}
                    minDate={new Date()}
                    className="mb-3"
                  />
                  <div className="mt-3 pt-3 border-t border-[#2a2a2a]">
                    <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Select Time
                    </label>
                    <input
                      type="time"
                      value={selectedTime}
                      onChange={handleTimeChange}
                      className="w-full px-3 py-2 border border-[#2a2a2a] bg-[#0a0a0a] text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition"
                    />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => setShowCalendar(false)}
                      className="flex-1 px-4 py-2 text-sm font-medium text-black bg-white rounded-lg hover:bg-gray-100 transition"
                    >
                      Done
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        setSelectedDate(now);
                        setSelectedTime(now.toTimeString().slice(0, 5));
                        const dateStr = now.toISOString().slice(0, 10);
                        const timeStr = now.toTimeString().slice(0, 5);
                        setFormData({
                          ...formData,
                          deadline: `${dateStr}T${timeStr}`,
                        });
                      }}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#2a2a2a] rounded-lg hover:bg-[#3a3a3a] transition"
                    >
                      Now
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[#2a2a2a] bg-[#0a0a0a] text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-white bg-gray-700 rounded-lg hover:bg-gray-600 transition"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-black bg-white rounded-lg hover:bg-gray-100 transition"
          >
            {initialData ? 'Update Task' : 'Add Task'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
