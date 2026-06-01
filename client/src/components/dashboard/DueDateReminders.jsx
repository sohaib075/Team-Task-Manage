import { useState, useEffect } from 'react';
import { tasksAPI } from '../../api/client';

/**
 * DueDateReminders — banner showing tasks due within 48 hours.
 */
export default function DueDateReminders() {
  const [reminders, setReminders] = useState([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    try {
      const data = await tasksAPI.reminders();
      setReminders(data.reminders || []);
    } catch (err) {
      // Silently fail — reminders are a bonus feature
      console.warn('Failed to load reminders:', err);
    }
  };

  if (dismissed || reminders.length === 0) return null;

  const formatDueDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = Math.round((date - now) / (1000 * 60 * 60));

    if (diffHours < 1) return 'Due now!';
    if (diffHours < 24) return `Due in ${diffHours}h`;
    return `Due in ${Math.round(diffHours / 24)}d`;
  };

  return (
    <div className="mb-6 animate-fade-in" id="due-date-reminders">
      <div className="glass rounded-xl p-4 border-l-4 border-amber-500">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-sm font-semibold text-amber-400">
              Upcoming Deadlines ({reminders.length})
            </h3>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded hover:bg-dark-600 text-dark-400 hover:text-dark-200 transition-colors"
            title="Dismiss"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {reminders.slice(0, 5).map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-700/50 text-xs"
            >
              <span className="text-dark-100 font-medium truncate max-w-40">{task.title}</span>
              <span className="text-amber-400 font-semibold whitespace-nowrap">
                {formatDueDate(task.due_date)}
              </span>
            </div>
          ))}
          {reminders.length > 5 && (
            <span className="text-xs text-dark-300 self-center">
              +{reminders.length - 5} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
