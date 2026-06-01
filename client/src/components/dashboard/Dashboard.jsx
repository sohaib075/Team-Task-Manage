import { useState, useEffect, useCallback } from 'react';
import { teamsAPI, tasksAPI } from '../../api/client';
import Navbar from '../layout/Navbar';
import Sidebar from '../layout/Sidebar';
import TaskCard from '../tasks/TaskCard';
import TaskFilters from '../tasks/TaskFilters';
import TaskFormModal from '../tasks/TaskFormModal';
import CreateTeamModal from '../teams/CreateTeamModal';
import InviteMemberModal from '../teams/InviteMemberModal';
import TeamDetail from '../teams/TeamDetail';
import DueDateReminders from './DueDateReminders';

/**
 * Dashboard — main application view with team sidebar, task grid, and all modals.
 */
export default function Dashboard() {
  // ─── State ───────────────────────────────────────
  const [teams, setTeams] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);

  // Modals
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showTeamDetail, setShowTeamDetail] = useState(false);
  const [showInviteMember, setShowInviteMember] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // ─── Data Loading ────────────────────────────────
  const loadTeams = useCallback(async () => {
    try {
      const data = await teamsAPI.list();
      setTeams(data.teams || []);
    } catch (err) {
      console.error('Failed to load teams:', err);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      const params = { ...filters };
      if (selectedTeamId) params.team_id = selectedTeamId;
      const data = await tasksAPI.list(params);
      setTasks(data.tasks || []);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    }
  }, [selectedTeamId, filters]);

  const loadTeamDetail = useCallback(async (teamId) => {
    try {
      const data = await teamsAPI.get(teamId);
      setSelectedTeam(data.team);
    } catch (err) {
      console.error('Failed to load team:', err);
    }
  }, []);

  const loadAllMembers = useCallback(async () => {
    try {
      // Get members from all teams for the filter dropdown
      const allMembers = [];
      const seen = new Set();
      for (const team of teams) {
        try {
          const data = await teamsAPI.get(team.id);
          if (data.team?.members) {
            data.team.members.forEach(m => {
              if (!seen.has(m.id)) {
                seen.add(m.id);
                allMembers.push(m);
              }
              // Also store with team_id for task form
              allMembers.push({ ...m, team_id: team.id });
            });
          }
        } catch {} // Skip teams that fail
      }
      // Dedupe for filter dropdown (without team_id)
      const uniqueMembers = [];
      const uniqueSeen = new Set();
      allMembers.forEach(m => {
        const key = `${m.id}-${m.team_id || 'global'}`;
        if (!uniqueSeen.has(key)) {
          uniqueSeen.add(key);
          uniqueMembers.push(m);
        }
      });
      setMembers(uniqueMembers);
    } catch (err) {
      console.error('Failed to load members:', err);
    }
  }, [teams]);

  // Initial load
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadTeams();
      setLoading(false);
    };
    init();
  }, [loadTeams]);

  // Load tasks when filters or selected team changes
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Load members when teams change
  useEffect(() => {
    if (teams.length > 0) {
      loadAllMembers();
    }
  }, [teams, loadAllMembers]);

  // ─── Handlers ────────────────────────────────────
  const handleCreateTeam = async (data) => {
    const result = await teamsAPI.create(data);
    setTeams(prev => [result.team, ...prev]);
  };

  const handleCreateTask = async (data, taskId) => {
    if (taskId) {
      const result = await tasksAPI.update(taskId, data);
      setTasks(prev => prev.map(t => t.id === taskId ? result.task : t));
    } else {
      const result = await tasksAPI.create(data);
      setTasks(prev => [result.task, ...prev]);
      // Refresh team counts
      loadTeams();
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await tasksAPI.delete(taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      loadTeams(); // Refresh counts
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleSelectTeam = (teamId) => {
    setSelectedTeamId(teamId);
    setFilters(prev => ({ ...prev, team_id: teamId || '' }));
  };

  const handleViewTeamDetail = async (teamId) => {
    await loadTeamDetail(teamId);
    setShowTeamDetail(true);
  };

  const handleAddMember = async (data) => {
    const result = await teamsAPI.addMember(selectedTeam.id, data);
    // Refresh team detail
    await loadTeamDetail(selectedTeam.id);
    await loadTeams();
    await loadAllMembers();
    return result;
  };

  const handleInviteMember = async (data) => {
    return await teamsAPI.invite(selectedTeam.id, data);
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member from the team?')) return;
    try {
      await teamsAPI.removeMember(selectedTeam.id, userId);
      await loadTeamDetail(selectedTeam.id);
      await loadTeams();
    } catch (err) {
      console.error('Failed to remove member:', err);
    }
  };

  const handleDeleteTeam = async () => {
    if (!window.confirm('Are you sure you want to delete this team? This will also delete all tasks in this team.')) return;
    try {
      await teamsAPI.delete(selectedTeam.id);
      setShowTeamDetail(false);
      setSelectedTeam(null);
      if (selectedTeamId === selectedTeam.id) {
        setSelectedTeamId(null);
      }
      await loadTeams();
      await loadTasks();
    } catch (err) {
      console.error('Failed to delete team:', err);
    }
  };

  // ─── Derived ─────────────────────────────────────
  // Unique members for filter dropdown
  const uniqueFilterMembers = [];
  const filterSeen = new Set();
  members.forEach(m => {
    if (!filterSeen.has(m.id)) {
      filterSeen.add(m.id);
      uniqueFilterMembers.push(m);
    }
  });

  // Stats
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;

  // ─── Render ──────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex flex-1">
        <Sidebar
          teams={teams}
          selectedTeamId={selectedTeamId}
          onSelectTeam={handleSelectTeam}
          onCreateTeam={() => setShowCreateTeam(true)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6 min-w-0 overflow-y-auto">
          {/* Due Date Reminders */}
          <DueDateReminders />

          {/* Header with stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold font-[var(--font-display)] text-dark-100">
                {selectedTeamId
                  ? teams.find(t => t.id === selectedTeamId)?.name || 'Team'
                  : 'All Tasks'}
              </h1>
              <div className="flex items-center gap-4 mt-1">
                <span className="text-xs text-dark-300">{totalTasks} total</span>
                <span className="text-xs text-accent-400">{inProgressTasks} in progress</span>
                <span className="text-xs text-emerald-400">{doneTasks} done</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedTeamId && (
                <button
                  onClick={() => handleViewTeamDetail(selectedTeamId)}
                  className="btn btn-secondary text-sm"
                  id="view-team-detail-btn"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Team
                </button>
              )}
              <button
                onClick={() => { setEditingTask(null); setShowTaskForm(true); }}
                className="btn btn-primary text-sm"
                id="create-task-btn"
                disabled={teams.length === 0}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Task
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="mb-6">
            <TaskFilters
              filters={filters}
              onChange={setFilters}
              teams={teams}
              members={uniqueFilterMembers}
            />
          </div>

          {/* Task Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-3 border-accent-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
              <div className="w-20 h-20 rounded-2xl bg-dark-700 flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-dark-200 mb-1">No tasks found</h3>
              <p className="text-sm text-dark-400 mb-4">
                {teams.length === 0
                  ? 'Create a team first, then add tasks.'
                  : 'Get started by creating your first task.'
                }
              </p>
              {teams.length > 0 && (
                <button
                  onClick={() => { setEditingTask(null); setShowTaskForm(true); }}
                  className="btn btn-primary"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Task
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {tasks.map((task, index) => (
                <div
                  key={task.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <TaskCard
                    task={task}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                  />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ─── Modals ───────────────────────────────────── */}
      <CreateTeamModal
        isOpen={showCreateTeam}
        onClose={() => setShowCreateTeam(false)}
        onSubmit={handleCreateTeam}
      />

      <TaskFormModal
        isOpen={showTaskForm}
        onClose={() => { setShowTaskForm(false); setEditingTask(null); }}
        onSubmit={handleCreateTask}
        task={editingTask}
        teams={selectedTeamId ? teams.filter(t => t.id === selectedTeamId) : teams}
        members={members}
      />

      {showTeamDetail && selectedTeam && (
        <TeamDetail
          team={selectedTeam}
          onAddMember={() => { setShowTeamDetail(false); setShowInviteMember(true); }}
          onRemoveMember={handleRemoveMember}
          onDeleteTeam={handleDeleteTeam}
          onClose={() => { setShowTeamDetail(false); setSelectedTeam(null); }}
        />
      )}

      <InviteMemberModal
        isOpen={showInviteMember}
        onClose={() => setShowInviteMember(false)}
        onAddMember={handleAddMember}
        onInvite={handleInviteMember}
        teamName={selectedTeam?.name}
      />
    </div>
  );
}
