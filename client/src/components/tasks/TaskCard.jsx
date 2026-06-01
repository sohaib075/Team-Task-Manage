/**
 * TaskCard — displays a single task with status, priority, assignee, and due date.
 */
export default function TaskCard({ task, onEdit, onDelete }) {
  const statusLabels = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
  const statusClasses = { todo: 'badge-todo', in_progress: 'badge-in-progress', done: 'badge-done' };
  const priorityClasses = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high' };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';
  const isDueSoon = task.due_date && !isOverdue &&
    new Date(task.due_date) < new Date(Date.now() + 48 * 60 * 60 * 1000) && task.status !== 'done';

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="glass-card rounded-xl p-4 group" id={`task-${task.id}`}>
      {/* Header: Title + Actions */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-dark-100 leading-snug flex-1 line-clamp-2">
          {task.title}
        </h3>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg hover:bg-dark-600 text-dark-300 hover:text-accent-400 transition-colors"
            title="Edit task"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg hover:bg-dark-600 text-dark-300 hover:text-rose-400 transition-colors"
            title="Delete task"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-dark-300 mb-3 line-clamp-2">{task.description}</p>
      )}

      {/* Badges: Status + Priority */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className={`badge ${statusClasses[task.status]}`}>
          {statusLabels[task.status]}
        </span>
        <span className={`badge ${priorityClasses[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      {/* Footer: Assignee + Due date + Team */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          {task.assigned_to_username ? (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full gradient-accent flex items-center justify-center text-[10px] text-white font-semibold">
                {task.assigned_to_username.charAt(0).toUpperCase()}
              </div>
              <span className="text-dark-200">{task.assigned_to_username}</span>
            </div>
          ) : (
            <span className="text-dark-400 italic">Unassigned</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {task.due_date && (
            <span className={`flex items-center gap-1 ${
              isOverdue ? 'text-rose-400' : isDueSoon ? 'text-amber-400' : 'text-dark-300'
            }`}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {formatDate(task.due_date)}
            </span>
          )}
        </div>
      </div>

      {/* Team name */}
      {task.team_name && (
        <div className="mt-2 pt-2 border-t border-dark-600/50">
          <span className="text-xs text-dark-400">{task.team_name}</span>
        </div>
      )}
    </div>
  );
}
