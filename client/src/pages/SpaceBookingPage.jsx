import { useState } from 'react';

const SPACES = ['Study Room A', 'Study Room B', 'Quiet Zone', 'Computer Lab', 'Meeting Room'];
const EMPTY = { space: '', date: '', startTime: '', endTime: '' };

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    if (form.endTime <= form.startTime) return setError('End time must be after start time.');
    setError('');
    setMessage(`Booked ${form.space} on ${form.date}, ${form.startTime} to ${form.endTime}.`);
    setForm(EMPTY);
  }

  return (
    <section className="form-card">
      <h1>Book a space</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Space
          <select value={form.space} onChange={set('space')} required>
            <option value="">Choose a space...</option>
            {SPACES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" value={form.date} onChange={set('date')} required />
        </label>
        <label>
          Start time
          <input type="time" value={form.startTime} onChange={set('startTime')} required />
        </label>
        <label>
          End time
          <input type="time" value={form.endTime} onChange={set('endTime')} required />
        </label>
        {error && <p className="state error">{error}</p>}
        {message && <p className="state ok">{message}</p>}
        <button type="submit" className="btn">Submit booking</button>
      </form>
    </section>
  );
}
