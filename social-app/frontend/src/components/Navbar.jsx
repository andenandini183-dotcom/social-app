import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun, User as UserIcon, Home, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatDate';
import { resolveMediaUrl } from '../services/api';

export default function Navbar({ darkMode, onToggleDark, userStats }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const points = userStats?.points ?? 50;

  return (
    <header className="tp-header">
      <div className="tp-header-inner">
        <div className="tp-header-left">
          <Link to="/" className="tp-brand">
            <span className="tp-brand-title">Social</span>
          </Link>
          <nav className="tp-desktop-nav" aria-label="Primary">
            <Link
              to="/"
              className={`tp-nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              <Home size={16} />
              <span>Feed</span>
            </Link>
            {user && (
              <Link
                to="/profile"
                className={`tp-nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
              >
                <UserIcon size={16} />
                <span>Profile</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="tp-header-right">
          {user ? (
            <>
              <div className="tp-stat-pill tp-points-pill" title="Social Activity Points">
                <span>{points}</span>
                <span className="tp-coin-dot">
                  <Sparkles size={11} />
                </span>
              </div>

              <button
                type="button"
                className="tp-icon-btn"
                onClick={onToggleDark}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                title={darkMode ? 'Light mode' : 'Dark mode'}
              >
                {darkMode ? <Sun size={19} /> : <Moon size={19} />}
              </button>

              <Link to="/profile" className="tp-header-avatar-wrap" title={`@${user.username}`}>
                {user.profileImageUrl ? (
                  <img
                    src={resolveMediaUrl(user.profileImageUrl)}
                    alt={user.username}
                    className="tp-header-avatar-img"
                  />
                ) : (
                  <div className="tp-header-avatar-fallback">{getInitials(user.username)}</div>
                )}
              </Link>

              <button
                type="button"
                className="tp-logout-btn"
                onClick={handleLogout}
                title="Log out"
              >
                <LogOut size={16} />
                <span className="tp-hide-sm">Logout</span>
              </button>
            </>
          ) : (
            <div className="tp-auth-actions">
              <Link to="/login" className="tp-btn tp-btn-ghost">
                Login
              </Link>
              <Link to="/signup" className="tp-btn tp-btn-primary">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
