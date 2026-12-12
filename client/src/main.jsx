import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import StatusPage from './pages/StatusPage.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Icon from './components/Icon.jsx';
import './styles.css';

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')];
}

function Nav() {
  const [theme, toggleTheme] = useTheme();
  const { pathname } = useLocation(); // re-renders on navigation so the login state stays current
  const navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem('token'));
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }

  return (
    <nav>
      <Link to="/" className="brand">Incident Tracker</Link>
      <Link to="/">Status</Link>
      {loggedIn && <Link to="/dashboard">Dashboard</Link>}
      <button className="theme" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
      </button>
      {loggedIn && user ? (
        <details className="profile" key={pathname}>
          <summary aria-label="Account menu"><span className="avatar">{user.name?.[0]?.toUpperCase() || '?'}</span></summary>
          <div className="menu">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className={`sev ${user.role === 'admin' ? 'major' : 'minor'}`}>{user.role}</span>
            <button onClick={logout}>Log out</button>
          </div>
        </details>
      ) : (
        <Link to="/login" className="signin"><span className="avatar guest"><Icon name="user" size={18} /></span> Log in</Link>
      )}
    </nav>
  );
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Nav />
    <main>
      <Routes>
        <Route path="/" element={<StatusPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  </BrowserRouter>
);
