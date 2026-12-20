import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, UserPlus, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Sign up failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="tp-auth-wrapper">
      <div className="tp-card tp-auth-card">
        <div className="tp-auth-header">
          <div className="tp-auth-badge">TaskPlanet Social</div>
          <h1>Create your account</h1>
          <p>Join the community and start sharing your moments today.</p>
        </div>

        <form className="tp-auth-form" onSubmit={handleSubmit}>
          <div className="tp-field">
            <label htmlFor="signup-username">Username</label>
            <div className="tp-input-icon-wrap">
              <User size={17} className="tp-input-icon" />
              <input
                id="signup-username"
                type="text"
                placeholder="e.g. Aadil Mogal"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
                maxLength={30}
                autoComplete="username"
              />
            </div>
          </div>

          <div className="tp-field">
            <label htmlFor="signup-email">Email Address</label>
            <div className="tp-input-icon-wrap">
              <Mail size={17} className="tp-input-icon" />
              <input
                id="signup-email"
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
            <label htmlFor="signup-password">Password</label>
            <div className="tp-input-icon-wrap">
              <Lock size={17} className="tp-input-icon" />
              <input
                id="signup-password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
          </div>

          {error && <div className="tp-alert tp-alert-error">{error}</div>}

          <button type="submit" className="tp-btn tp-btn-primary tp-btn-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 size={17} className="tp-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <UserPlus size={17} />
                <span>Sign Up</span>
              </>
            )}
          </button>
        </form>

        <p className="tp-auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}
