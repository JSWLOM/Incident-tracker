import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Pipeline from '../components/Pipeline.jsx';

const RANK = ['operational', 'degraded', 'partial outage', 'major outage'];
const slug = (health) => health.replace(' ', '-');

export default function StatusPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(null);

  useEffect(() => {
    const load = () =>
      api('/status')
        .then((result) => { setData(result); setError(''); setUpdated(new Date()); })
        .catch((err) => setError(err.message));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  if (!data) return <p role="status">{error || 'Loading status…'}</p>;

  const worst = data.services.reduce((max, s) => Math.max(max, RANK.indexOf(s.health)), 0);
  const operational = data.services.filter((s) => s.health === 'operational').length;

  return (
    <>
      {error && <p className="error">{error} Showing the last loaded status.</p>}
      <section className="hero">
        <h1>Incident <span className="accent">Tracker</span></h1>
        <p>Live service status and incident updates{updated && <span className="updated"> · checked {updated.toLocaleTimeString()}</span>}</p>
      </section>
      <div className={`banner ${slug(RANK[worst])}`}>
        <h2>{worst === 0 ? 'All systems operational' : `Active ${RANK[worst]}`}</h2>
      </div>

      <div className="stats">
        <div className="stat" style={{ '--i': 1 }}><b>{operational}/{data.services.length}</b><span>services operational</span></div>
        <div className="stat" style={{ '--i': 2 }}><b>{data.incidents.length}</b><span>open incidents</span></div>
        <div className="stat" style={{ '--i': 3 }}><b>{data.incidents.filter((i) => i.severity === 'critical').length}</b><span>critical</span></div>
      </div>

      <div className="split">
        <section>
          <h2>Services</h2>
          {data.services.length === 0 && <p className="empty">No services added yet.</p>}
          <ul className="list">
            {data.services.map((s, i) => (
              <li key={s.name} className="row" style={{ '--i': i }}>
                <span>{s.name}</span>
                <span className={`pill ${slug(s.health)}`}>{s.health}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Open incidents</h2>
          {data.incidents.length === 0 && <p className="empty">✓ No open incidents right now.</p>}
          <div className="incidents">
            {data.incidents.map((incident, i) => (
              <article key={i} style={{ '--i': i }}>
                <h3>{incident.title}</h3>
                <span className={`sev ${incident.severity}`}>{incident.severity}</span>
                <Pipeline status={incident.status} />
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
          </div>
        </section>
      </div>
    </>
  );
}
