import { GraduationCap, LogOut } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function AppLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    void navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-header">
          <div className="brand-icon">
            <GraduationCap size={24} />
          </div>
          <div>
            <p className="app-kicker">Student Portal</p>
            <h1>Learning Dashboard</h1>
          </div>
        </div>
        <div className="user-area">
          {user ? (
            <div className="user-meta">
              <span className="user-name">{user.name}</span>
              <span className="user-role-badge">{user.role ?? 'STUDENT'}</span>
              <small>{user.email}</small>
            </div>
          ) : null}
          <button className="icon-button" type="button" onClick={handleLogout} aria-label="Log out">
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
