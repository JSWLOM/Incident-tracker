import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import NewIncidentForm from '../components/NewIncidentForm.jsx';
import IncidentCard from '../components/IncidentCard.jsx';

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    localStorage.clear();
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

  const average = data?.stats.averageResolutionMinutes;

  return (
    <>
      <h1>Dashboard</h1>
      <p>Signed in as {user.name} ({user.role}). <button className="plain" onClick={logout}>Log out</button></p>
      {error && <p className="error toast" role="alert">{error}</p>}
      {!data ? <p>Loading…</p> : (
        <>
          <p>
            <strong>{data.stats.openCount}</strong> open
            ({data.stats.openBySeverity.critical} critical, {data.stats.openBySeverity.major} major,{' '}
            {data.stats.openBySeverity.minor} minor). Average time to resolve:{' '}
            <strong>{average == null ? 'no data yet' : `${average.toFixed(1)} min`}</strong>
          </p>

          <h2>Services</h2>
          <ul className="list">
            {data.services.map((s) => (
              <li key={s._id} className="row">
                <span>{s.name}</span>
                {isAdmin && (
                  <button className="plain" onClick={() => run(`/services/${s._id}`, { method: 'DELETE' })}>
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
          {isAdmin && (
            <form onSubmit={addService}>
              <label>Service name<input name="name" required maxLength={60} /></label>
              <button>Add service</button>
            </form>
          )}

          <h2>Open an incident</h2>
          <NewIncidentForm services={data.services} onCreate={(body) => run('/incidents', { method: 'POST', body })} />

          <h2>Incidents</h2>
          <label>Show
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">all</option>
              <option>investigating</option>
              <option>identified</option>
              <option>monitoring</option>
              <option>resolved</option>
            </select>
          </label>
          {data.incidents.length === 0 && <p>No incidents match.</p>}
          {data.incidents.map((incident) => (
            <IncidentCard key={incident._id} incident={incident}
              onUpdate={(id, body) => run(`/incidents/${id}/updates`, { method: 'POST', body })} />
          ))}
        </>
      )}
    </>
  );
}
