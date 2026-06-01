import { useState } from 'react';

/**
 * CreateTeamModal — modal for creating a new team.
 */
export default function CreateTeamModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await onSubmit(formData);
      setFormData({ name: '', description: '' });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create team.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} id="create-team-modal">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold font-[var(--font-display)] gradient-text">
            Create New Team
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
          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm animate-fade-in">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="team-name" className="block text-sm font-medium text-dark-100 mb-1.5">
                Team Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                id="team-name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input"
                placeholder="e.g., Engineering, Design, Marketing"
                required
              />
            </div>

            <div>
              <label htmlFor="team-description" className="block text-sm font-medium text-dark-100 mb-1.5">
                Description
              </label>
              <textarea
                id="team-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input min-h-[80px] resize-y"
                placeholder="What does this team work on?"
                rows={3}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-dark-600/50">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary" id="create-team-submit">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : 'Create Team'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
