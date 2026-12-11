export default function NewIncidentForm({ services, onCreate }) {
  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const body = { ...Object.fromEntries(data), services: data.getAll('services') };
    if (await onCreate(body)) form.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Title<input name="title" required maxLength={120} /></label>
      <label>Severity
        <select name="severity">
          <option>minor</option>
          <option>major</option>
          <option>critical</option>
        </select>
      </label>
      <fieldset>
        <legend>Affected services</legend>
        {services.length === 0 && <p>Add a service first.</p>}
        {services.map((s) => (
          <label key={s._id} className="check">
            <input type="checkbox" name="services" value={s._id} /> {s.name}
          </label>
        ))}
      </fieldset>
      <label>First update<input name="message" required maxLength={1000} /></label>
      <button disabled={services.length === 0}>Open incident</button>
    </form>
  );
}
