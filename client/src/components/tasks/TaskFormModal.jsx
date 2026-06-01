import { useState, useEffect } from 'react';

/**
 * TaskFormModal — create or edit a task within a team.
 */
export default function TaskFormModal({ isOpen, onClose, onSubmit, task, teams, members }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    due_date: '',
    team_id: '',
    assigned_to: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const isEditing = !!task;

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        due_date: task.due_date ? new Date(task.due_date).toISOString().slice(0, 16) : '',
        team_id: task.team_id || '',
        assigned_to: task.assigned_to || '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        due_date: '',
        team_id: teams.length === 1 ? teams[0].id : '',
        assigned_to: '',
      });
    }
    setErrors({});
  }, [task, isOpen, teams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const submitData = { ...formData };
      
      // Convert empty strings to null for optional fields
      if (!submitData.due_date) submitData.due_date = null;
      if (!submitData.assigned_to) submitData.assigned_to = null;
      if (!submitData.description) submitData.description = null;

      // Convert IDs to numbers
      if (submitData.team_id) submitData.team_id = Number(submitData.team_id);
      if (submitData.assigned_to) submitData.assigned_to = Number(submitData.assigned_to);

      await onSubmit(submitData, task?.id);
      onClose();
    } catch (err) {
      if (err.details) {
        const fieldErrors = {};
        err.details.forEach(d => { fieldErrors[d.field] = d.message; });
        setErrors(fieldErrors);
      } else {
        setErrors({ general: err.message || 'Failed to save task.' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Get members for the selected team
  const selectedTeamId = formData.team_id ? Number(formData.team_id) : null;
  const filteredMembers = selectedTeamId
    ? members.filter(m => m.team_id === selectedTeamId)
    : members;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} id="task-form-modal">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold font-[var(--font-display)] gradient-text">
            {isEditing ? 'Edit Task' : 'Create Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-dark-600 text-dark-300 hover:text-dark-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {errors.general && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {errors.general}
            </div>
          )}

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label htmlFor="task-title" className="block text-sm font-medium text-dark-100 mb-1.5">
                Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                id="task-title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`input ${errors.title ? 'input-error' : ''}`}
                placeholder="What needs to be done?"
                required
              />
              {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="task-description" className="block text-sm font-medium text-dark-100 mb-1.5">
                Description
              </label>
              <textarea
                id="task-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input min-h-[80px] resize-y"
                placeholder="Add more details..."
                rows={3}
              />
            </div>

            {/* Team (only for new tasks) */}
            {!isEditing && (
              <div>
                <label htmlFor="task-team" className="block text-sm font-medium text-dark-100 mb-1.5">
                  Team <span className="text-rose-400">*</span>
                </label>
                <select
                  id="task-team"
                  name="team_id"
                  value={formData.team_id}
                  onChange={handleChange}
                  className={`input ${errors.team_id ? 'input-error' : ''}`}
                  required
                >
                  <option value="">Select a team</option>
                  {teams.map(team => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
                {errors.team_id && <p className="mt-1 text-xs text-rose-400">{errors.team_id}</p>}
              </div>
            )}

            {/* Row: Status + Priority */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="task-status" className="block text-sm font-medium text-dark-100 mb-1.5">
                  Status
                </label>
                <select
                  id="task-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div>
                <label htmlFor="task-priority" className="block text-sm font-medium text-dark-100 mb-1.5">
                  Priority
                </label>
                <select
                  id="task-priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            {/* Row: Assignee + Due Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="task-assignee" className="block text-sm font-medium text-dark-100 mb-1.5">
                  Assign to
                </label>
                <select
                  id="task-assignee"
                  name="assigned_to"
                  value={formData.assigned_to}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="">Unassigned</option>
                  {filteredMembers.map(member => (
                    <option key={member.id} value={member.id}>{member.username}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="task-due-date" className="block text-sm font-medium text-dark-100 mb-1.5">
                  Due Date
                </label>
                <input
                  type="datetime-local"
                  id="task-due-date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleChange}
                  className="input"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-dark-600/50">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary" id="task-form-submit">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : isEditing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
