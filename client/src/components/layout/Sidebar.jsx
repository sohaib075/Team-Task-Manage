/**
 * Sidebar — collapsible team navigation.
 */
export default function Sidebar({
  teams,
  selectedTeamId,
  onSelectTeam,
  onCreateTeam,
  isOpen,
  onClose,
}) {
  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-72 glass-light
          flex flex-col transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-dark-500/50">
          <h2 className="text-sm font-semibold text-dark-100 uppercase tracking-wider">
            Your Teams
          </h2>
          <button
            id="create-team-btn"
            onClick={onCreateTeam}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-dark-600 text-accent-400 transition-colors"
            title="Create new team"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* Team List */}
        <div className="flex-1 overflow-y-auto p-2">
          {/* All Tasks option */}
          <button
            id="all-tasks-btn"
            onClick={() => { onSelectTeam(null); onClose(); }}
            className={`w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-all duration-200 flex items-center gap-3
              ${!selectedTeamId
                ? 'bg-accent-500/15 text-accent-400 border border-accent-500/20'
                : 'text-dark-200 hover:bg-dark-600/50 border border-transparent'
              }`}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            <span className="text-sm font-medium">All Tasks</span>
          </button>

          {teams.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-dark-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-dark-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="text-dark-300 text-sm">No teams yet</p>
              <p className="text-dark-400 text-xs mt-1">Create one to get started</p>
            </div>
          ) : (
            teams.map((team, index) => (
              <button
                key={team.id}
                id={`team-${team.id}`}
                onClick={() => { onSelectTeam(team.id); onClose(); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-all duration-200 animate-fade-in
                  ${selectedTeamId === team.id
                    ? 'bg-accent-500/15 text-accent-400 border border-accent-500/20'
                    : 'text-dark-200 hover:bg-dark-600/50 border border-transparent'
                  }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0
                    ${selectedTeamId === team.id
                      ? 'gradient-accent text-white'
                      : 'bg-dark-600 text-dark-200'
                    }`}>
                    {team.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{team.name}</p>
                    <p className="text-xs text-dark-400">
                      {team.member_count} member{team.member_count !== 1 ? 's' : ''} · {team.task_count} task{team.task_count !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
