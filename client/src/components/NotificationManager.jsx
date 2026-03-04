import { useEffect, useRef } from 'react';

function NotificationManager({ tasks }) {
  const notifiedTasks = useRef(new Set());
  const checkIntervalRef = useRef(null);

  useEffect(() => {
    // Request notification permission immediately
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then((permission) => {
          if (permission === 'granted') {
            console.log('Notification permission granted');
          } else {
            console.log('Notification permission denied');
          }
        });
      } else if (Notification.permission === 'granted') {
        console.log('Notification permission already granted');
      }
    } else {
      console.log('Browser does not support notifications');
    }

    const checkNotifications = () => {
      const now = new Date().getTime();

      tasks.forEach((task) => {
        // Skip completed tasks or already notified tasks
        if (task.status === 'completed' || notifiedTasks.current.has(task.id)) {
          return;
        }

        const deadline = new Date(task.deadline).getTime();
        const created = new Date(task.created_at).getTime();
        const remainingTime = deadline - now;

        // Skip if deadline has passed
        if (remainingTime <= 0) {
          return;
        }

        // Calculate total time allocated for the task
        const totalTime = deadline - created;

        // Skip if total time is invalid or too small (less than 5 minutes)
        if (totalTime <= 0 || totalTime < 300000) {
          return;
        }

        // Calculate percentage of time remaining
        const percentageRemaining = (remainingTime / totalTime) * 100;

        // Check if 40% or less time remains (with 2% tolerance to catch it reliably)
        // This ensures we notify when time is between 38% and 42% remaining
        if (percentageRemaining <= 42 && percentageRemaining >= 38) {
          // Only notify if we haven't already notified for this task
          if (!notifiedTasks.current.has(task.id)) {
            showNotification(task, remainingTime);
            notifiedTasks.current.add(task.id);
            console.log(`Notification sent for task: ${task.title} - ${percentageRemaining.toFixed(1)}% time remaining`);
          }
        }
      });
    };

    // Check immediately
    checkNotifications();

    // Check every 5 seconds for more accurate notifications
    // This ensures we catch the 40% threshold reliably
    checkIntervalRef.current = setInterval(checkNotifications, 5000);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [tasks]);

  const showNotification = (task, remainingTimeMs) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const hoursLeft = Math.floor(remainingTimeMs / (1000 * 60 * 60));
      const minutesLeft = Math.floor((remainingTimeMs % (1000 * 60 * 60)) / (1000 * 60));
      const daysLeft = Math.floor(hoursLeft / 24);
      const remainingHours = hoursLeft % 24;
      
      let timeText = '';
      if (daysLeft > 0) {
        timeText = `${daysLeft}d ${remainingHours}h`;
      } else if (hoursLeft > 0) {
        timeText = `${hoursLeft}h ${minutesLeft}m`;
      } else {
        timeText = `${minutesLeft}m`;
      }

      try {
        const notification = new Notification(`⏰ Task Alert: ${task.title}`, {
          body: `Only 40% of time remaining! ${timeText} left until deadline.`,
          icon: '/vite.svg',
          tag: `task-${task.id}`,
          requireInteraction: false,
          badge: '/vite.svg',
          silent: false,
        });

        // Auto-close notification after 8 seconds
        setTimeout(() => {
          notification.close();
        }, 8000);

        // Handle notification click
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      } catch (error) {
        console.error('Error showing notification:', error);
      }
    } else if (Notification.permission === 'denied') {
      console.warn('Notification permission denied. Please enable notifications in browser settings.');
    } else {
      console.log('Notification permission not granted. Current status:', Notification.permission);
    }
  };

  // Reset notified tasks when tasks change significantly
  useEffect(() => {
    const currentTaskIds = new Set(tasks.map((t) => t.id));
    notifiedTasks.current = new Set(
      Array.from(notifiedTasks.current).filter((id) =>
        currentTaskIds.has(id)
      )
    );
  }, [tasks.length]);

  return null;
}

export default NotificationManager;

