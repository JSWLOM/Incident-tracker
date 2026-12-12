const STEPS = ['investigating', 'identified', 'monitoring', 'resolved'];

export default function Pipeline({ status }) {
  const current = STEPS.indexOf(status);
  return (
    <ol className="pipeline" aria-label={`Incident progress: ${status}`}>
      {STEPS.map((step, i) => {
        const state = status === 'resolved' || i < current ? 'done' : i === current ? 'active' : 'todo';
        return (
          <li key={`${step}-${state}`} className={state}>
            <span className="dot">{state === 'done' ? '✓' : i + 1}</span>
            <span className="label">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
