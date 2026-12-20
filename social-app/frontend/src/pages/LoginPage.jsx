import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="tp-auth-wrapper">
      <div className="tp-card tp-auth-card">
        <div className="tp-auth-header">
          <div className="tp-auth-badge">TaskPlanet Social</div>
          <h1>Welcome back</h1>
          <p>Log in to share posts, like updates, and join the conversation.</p>
        </div>

        <form className="tp-auth-form" onSubmit={handleSubmit}>
          <div className="tp-field">
            <label htmlFor="login-email">Email Address</label>
            <div className="tp-input-icon-wrap">
              <Mail size={17} className="tp-input-icon" />
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="tp-field">
            <label htmlFor="login-password">Password</label>
            <div className="tp-input-icon-wrap">
              <Lock size={17} className="tp-input-icon" />
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && <div className="tp-alert tp-alert-error">{error}</div>}

          <button type="submit" className="tp-btn tp-btn-primary tp-btn-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 size={17} className="tp-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <LogIn size={17} />
                <span>Log In</span>
              </>
            )}
          </button>
        </form>

        <p className="tp-auth-footer">
          Don&apos;t have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </main>
  );
}
