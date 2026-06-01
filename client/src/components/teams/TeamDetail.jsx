/**
 * TeamDetail — full team view with members list and management actions.
 */
export default function TeamDetail({ team, onAddMember, onRemoveMember, onDeleteTeam, onClose }) {
  if (!team) return null;

  const isOwner = team.user_role === 'owner';
  const isAdmin = team.user_role === 'admin' || isOwner;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-lg" onClick={e => e.stopPropagation()} id="team-detail-modal">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 gradient-accent rounded-xl flex items-center justify-center text-white font-bold text-lg">
              {team.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold font-[var(--font-display)] text-dark-100">
                {team.name}
              </h2>
              {team.description && (
                <p className="text-xs text-dark-300 mt-0.5">{team.description}</p>
              )}
              <span className={`badge badge-${team.user_role} mt-1`}>{team.user_role}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-dark-600 text-dark-300 hover:text-dark-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Members */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-dark-200 uppercase tracking-wider">
              Members ({team.members?.length || 0})
            </h3>
            {isAdmin && (
              <button
                onClick={onAddMember}
                className="btn btn-ghost text-xs text-accent-400 hover:text-accent-300 p-1.5"
                id="team-add-member-btn"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {team.members?.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-dark-700/50 hover:bg-dark-600/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full gradient-accent flex items-center justify-center text-white text-xs font-semibold">
                    {member.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-dark-100">{member.username}</p>
                    <p className="text-xs text-dark-400">{member.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`badge badge-${member.role}`}>{member.role}</span>
                  {isAdmin && member.role !== 'owner' && (
                    <button
                      onClick={() => onRemoveMember(member.id)}
                      className="p-1 rounded hover:bg-dark-600 text-dark-400 hover:text-rose-400 transition-colors"
                      title="Remove member"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-dark-600/50">
          {isOwner && (
            <button
              onClick={onDeleteTeam}
              className="btn btn-danger text-xs"
              id="delete-team-btn"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Team
            </button>
          )}
          <button onClick={onClose} className="btn btn-secondary ml-auto">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
