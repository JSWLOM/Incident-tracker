import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import StatusPage from './pages/StatusPage.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import './styles.css';

function Nav() {
  useLocation(); // re-renders on navigation so the login state stays current
  const loggedIn = Boolean(localStorage.getItem('token'));
  return (
    <nav>
      <Link to="/" className="brand">Incident Tracker</Link>
      <Link to="/">Status</Link>
      {loggedIn ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Log in</Link>}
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
