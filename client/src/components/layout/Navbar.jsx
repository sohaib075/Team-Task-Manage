import { useAuth } from '../../context/AuthContext';

/**
 * Navbar — top navigation bar with user info and logout.
 */
export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <nav className="glass sticky top-0 z-40 px-4 lg:px-6 h-16 flex items-center justify-between">
      {/* Left: Menu toggle + Brand */}
      <div className="flex items-center gap-3">
        <button
          id="sidebar-toggle"
          onClick={onToggleSidebar}
          className="btn-ghost p-2 rounded-lg lg:hidden"
          aria-label="Toggle sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 gradient-accent rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold font-[var(--font-display)] hidden sm:block">
            <span className="gradient-text">TaskFlow</span>
          </h1>
        </div>
      </div>

      {/* Right: User menu */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:block text-right">
          <p className="text-sm font-medium text-dark-100">{user?.username}</p>
          <p className="text-xs text-dark-300">{user?.email}</p>
        </div>
        <div className="w-9 h-9 gradient-accent rounded-full flex items-center justify-center text-white font-semibold text-sm">
          {user?.username?.charAt(0).toUpperCase()}
        </div>
        <button
          id="logout-btn"
          onClick={handleLogout}
          className="btn btn-ghost text-dark-300 hover:text-rose-400 p-2"
          title="Logout"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
