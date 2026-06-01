/**
 * TaskFilters — search bar + team/assignee/status filter dropdowns.
 */
export default function TaskFilters({ filters, onChange, teams, members }) {
  const handleChange = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 animate-fade-in" id="task-filters">
      {/* Search */}
      <div className="relative flex-1">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          id="task-search"
          value={filters.search || ''}
          onChange={(e) => handleChange('search', e.target.value)}
          className="input pl-10"
          placeholder="Search tasks..."
        />
      </div>

      {/* Team filter */}
      <select
        id="filter-team"
        value={filters.team_id || ''}
        onChange={(e) => handleChange('team_id', e.target.value)}
        className="input w-full sm:w-44"
      >
        <option value="">All Teams</option>
        {teams.map(team => (
          <option key={team.id} value={team.id}>{team.name}</option>
        ))}
      </select>

      {/* Assignee filter */}
      <select
        id="filter-assignee"
        value={filters.assigned_to || ''}
        onChange={(e) => handleChange('assigned_to', e.target.value)}
        className="input w-full sm:w-44"
      >
        <option value="">All Assignees</option>
        {members.map(member => (
          <option key={member.id} value={member.id}>{member.username}</option>
        ))}
      </select>

      {/* Status filter */}
      <select
        id="filter-status"
        value={filters.status || ''}
        onChange={(e) => handleChange('status', e.target.value)}
        className="input w-full sm:w-40"
      >
        <option value="">All Status</option>
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>

      {/* Priority filter */}
      <select
        id="filter-priority"
        value={filters.priority || ''}
        onChange={(e) => handleChange('priority', e.target.value)}
        className="input w-full sm:w-36"
      >
        <option value="">All Priority</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
    </div>
  );
}
