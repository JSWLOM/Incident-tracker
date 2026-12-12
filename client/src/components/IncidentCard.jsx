import Pipeline from './Pipeline.jsx';

// Mirrors the server rules. The server remains the authority.
const NEXT = {
  investigating: ['investigating', 'identified', 'monitoring', 'resolved'],
  identified: ['identified', 'monitoring', 'resolved'],
  monitoring: ['monitoring', 'identified', 'resolved'],
};

export default function IncidentCard({ incident, onUpdate, index = 0 }) {
  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (await onUpdate(incident._id, Object.fromEntries(new FormData(form)))) form.reset();
  }

  return (
    <article style={{ '--i': index }}>
      <h3>{incident.title}</h3>
      <p>
        <span className={`sev ${incident.severity}`}>{incident.severity}</span>{' '}
        Affects {incident.services.map((s) => s.name).join(', ')}
      </p>
      <Pipeline status={incident.status} />
      <ol className="timeline">
        {[...incident.updates].reverse().map((u) => (
          <li key={u._id}>
            <time>{new Date(u.createdAt).toLocaleString()} by {u.author?.name || 'a team member'}</time>
            <div>{u.message}</div>
          </li>
        ))}
      </ol>
      {NEXT[incident.status] && (
        <form onSubmit={handleSubmit} key={incident.status}>
          <label>Status
            <select name="status">
              {NEXT[incident.status].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Update<input name="message" required maxLength={1000} /></label>
          <button>Post update</button>
        </form>
      )}
    </article>
  );
}
