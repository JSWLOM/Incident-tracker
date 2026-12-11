import { useEffect, useState } from 'react';
import { api } from '../api.js';

const RANK = ['operational', 'degraded', 'partial outage', 'major outage'];
const slug = (health) => health.replace(' ', '-');

export default function StatusPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () =>
      api('/status')
        .then((result) => { setData(result); setError(''); })
        .catch((err) => setError(err.message));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  if (!data) return <p role="status">{error || 'Loading status…'}</p>;

  const worst = data.services.reduce(
    (max, s) => Math.max(max, RANK.indexOf(s.health)), 0);

  return (
    <>
      {error && <p className="error">{error} Showing the last loaded status.</p>}
      <header className={`banner ${slug(RANK[worst])}`}>
        <h1>{worst === 0 ? 'All systems operational' : `Active ${RANK[worst]}`}</h1>
      </header>

      <h2>Services</h2>
      {data.services.length === 0 && <p>No services added yet.</p>}
      <ul className="list">
        {data.services.map((s) => (
          <li key={s.name} className="row">
            <span>{s.name}</span>
            <span className={`pill ${slug(s.health)}`}>{s.health}</span>
          </li>
        ))}
      </ul>

      <h2>Open incidents</h2>
      {data.incidents.length === 0 && <p>No open incidents.</p>}
      {data.incidents.map((incident, i) => (
        <article key={i}>
          <h3>{incident.title}</h3>
          <p>{incident.severity} severity, {incident.status}</p>
          <ol className="timeline">
            {[...incident.updates].reverse().map((u) => (
              <li key={u.createdAt}>
                <time>{new Date(u.createdAt).toLocaleString()}</time>
                <div>{u.message}</div>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </>
  );
}
