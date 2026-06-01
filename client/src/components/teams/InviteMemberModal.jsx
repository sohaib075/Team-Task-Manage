import { useState } from 'react';

/**
 * InviteMemberModal — add existing member by email or send stubbed invite.
 */
export default function InviteMemberModal({ isOpen, onClose, onAddMember, onInvite, teamName }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await onAddMember({ email, role });
      setSuccess(result.message);
      setEmail('');
    } catch (err) {
      // If user not found, offer to send invite
      if (err.status === 404) {
        setError('User not found. You can send an email invitation instead.');
      } else {
        setError(err.message || 'Failed to add member.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendInvite = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await onInvite({ email });
      setSuccess(result.message + (result.note ? ` (${result.note})` : ''));
    } catch (err) {
      setError(err.message || 'Failed to send invite.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setRole('member');
    setError('');
    setSuccess('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} id="invite-member-modal">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold font-[var(--font-display)] gradient-text">
              Add Member
            </h2>
            {teamName && (
              <p className="text-xs text-dark-300 mt-1">to {teamName}</p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-dark-600 text-dark-300 hover:text-dark-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleAddMember}>
          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm animate-fade-in">
              <p>{error}</p>
              {error.includes('email invitation') && (
                <button
                  type="button"
                  onClick={handleSendInvite}
                  className="mt-2 text-accent-400 hover:text-accent-300 text-xs font-medium underline"
                >
                  Send email invitation →
                </button>
              )}
            </div>
          )}

          {success && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-fade-in">
              {success}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="member-email" className="block text-sm font-medium text-dark-100 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                id="member-email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); setSuccess(''); }}
                className="input"
                placeholder="colleague@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="member-role" className="block text-sm font-medium text-dark-100 mb-1.5">
                Role
              </label>
              <select
                id="member-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="input"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-dark-600/50">
            <button type="button" onClick={handleClose} className="btn btn-secondary">
              Close
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary" id="add-member-submit">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Adding...
                </>
              ) : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
