import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import NewIncidentForm from '../components/NewIncidentForm.jsx';
import IncidentCard from '../components/IncidentCard.jsx';

const FILTERS = ['', 'investigating', 'identified', 'monitoring', 'resolved'];

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  const fail = useCallback((err) => {
    if (err.status === 401) logout();
    else setError(err.message);
  }, [logout]);

  const load = useCallback(async () => {
    try {
      const [stats, services, incidents] = await Promise.all([
        api('/status/stats'),
        api('/services'),
        api(`/incidents${filter ? `?status=${filter}` : ''}`),
      ]);
      setData({ stats, services, incidents });
    } catch (err) {
      fail(err);
    }
  }, [filter, fail]);

  useEffect(() => { if (token) load(); }, [token, load]);

  if (!token) return <Navigate to="/login" replace />;

  // Runs a change, reloads the data and reports success to the form
  async function run(path, options) {
    setError('');
    try {
      await api(path, options);
      await load();
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  }

  async function addService(e) {
    e.preventDefault();
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    if (await run('/services', { method: 'POST', body })) form.reset();
  }

  const stats = data?.stats;
  const average = stats?.averageResolutionMinutes;

  return (
    <>
      <div className="hero">
        <h1>Dashboard</h1>
        <p>Signed in as {user.name} ({user.role}). <button className="plain" onClick={logout}>Log out</button></p>
      </div>
      {error && <p className="error toast" role="alert">{error}</p>}
      {!data ? <p>Loading…</p> : (
        <>
          <div className="stats">
            <div className="stat" style={{ '--i': 0 }}><b>{stats.openCount}</b><span>open incidents</span></div>
            <div className="stat critical" style={{ '--i': 1 }}><b>{stats.openBySeverity.critical}</b><span>critical</span></div>
            <div className="stat major" style={{ '--i': 2 }}><b>{stats.openBySeverity.major}</b><span>major</span></div>
            <div className="stat minor" style={{ '--i': 3 }}><b>{stats.openBySeverity.minor}</b><span>minor</span></div>
            <div className="stat" style={{ '--i': 4 }}><b>{average == null ? '–' : average.toFixed(1)}</b><span>avg minutes to resolve</span></div>
          </div>

          <div className="dash">
            <aside>
              <section className="panel">
                <h2>Services</h2>
                {data.services.length === 0 && <p className="empty">No services yet.</p>}
                <ul className="list">
                  {data.services.map((s) => (
                    <li key={s._id} className="row">
                      <span>{s.name}</span>
                      {isAdmin && (
                        <button className="plain" onClick={() => run(`/services/${s._id}`, { method: 'DELETE' })}>Delete</button>
                      )}
                    </li>
                  ))}
                </ul>
                {isAdmin && (
                  <form onSubmit={addService}>
                    <label>New service<input name="name" required maxLength={60} placeholder="e.g. Search API" /></label>
                    <button>Add service</button>
                  </form>
                )}
              </section>
              <section className="panel">
                <h2>Open an incident</h2>
                <NewIncidentForm services={data.services} onCreate={(body) => run('/incidents', { method: 'POST', body })} />
              </section>
            </aside>

            <section>
              <h2>Incidents <span className="updated">({data.incidents.length})</span></h2>
              <div className="tabs" role="tablist">
                {FILTERS.map((f) => (
                  <button key={f} role="tab" aria-selected={filter === f}
                    className={`tab ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>
                    {f || 'all'}
                  </button>
                ))}
              </div>
              {data.incidents.length === 0 && <p className="empty">No incidents match this filter.</p>}
              <div className="incidents">
                {data.incidents.map((incident, i) => (
                  <IncidentCard key={incident._id} incident={incident} index={i}
                    onUpdate={(id, body) => run(`/incidents/${id}/updates`, { method: 'POST', body })} />
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
