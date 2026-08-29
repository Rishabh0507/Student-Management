import { GraduationCap } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../types/api';

type LocationState = {
  from?: {
    pathname?: string;
  };
};

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('maya.patel@example.com');
  const [password, setPassword] = useState('DashboardPassword123!');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      const state = location.state as LocationState | null;
      void navigate(state?.from?.pathname ?? '/dashboard', { replace: true });
    } catch (loginError) {
      setError(
        loginError instanceof ApiError ? loginError.message : 'Unable to log in. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleQuickFill(sampleEmail: string) {
    setEmail(sampleEmail);
    setPassword('DashboardPassword123!');
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-title">
        <div className="login-heading">
          <div className="login-icon">
            <GraduationCap size={32} />
          </div>
          <p className="app-kicker">Student Portal</p>
          <h1 id="login-title">Sign in to Dashboard</h1>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="login-form">
          <label>
            <span>Email Address</span>
            <input
              autoComplete="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="e.g. maya.patel@example.com"
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              autoComplete="current-password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="primary-button" type="submit" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-accounts">
          <p className="demo-accounts-title">Quick Demo Login:</p>
          <div className="demo-buttons">
            <button
              type="button"
              className="demo-btn"
              onClick={() => handleQuickFill('maya.patel@example.com')}
            >
              Maya (Student)
            </button>
            <button
              type="button"
              className="demo-btn"
              onClick={() => handleQuickFill('mentor@example.com')}
            >
              Jordan (Mentor)
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
