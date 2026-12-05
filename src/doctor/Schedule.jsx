import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Notice, DAYS } from '../ui';

export default function Schedule() {
  const [f, setF] = useState(null);
  const [n, setN] = useState(null);
  useEffect(() => {
    api.get('/doctor/me').then((r) => setF({ ...r.data, off: (r.data.unavailableDates || []).join(', ') }));
  }, []);
  if (!f) return <p className="muted">Loading schedule…</p>;

  const toggle = (i) => setF({ ...f, workingDays: f.workingDays.includes(i) ? f.workingDays.filter((x) => x !== i) : [...f.workingDays, i] });
  const save = async (e) => {
    e.preventDefault();
    const unavailableDates = f.off.split(/[\s,]+/).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
    try {
      await api.put('/doctor/schedule', { workingDays: f.workingDays, startTime: f.startTime, endTime: f.endTime, slotDuration: f.slotDuration, unavailableDates, status: f.status });
      setN({ type: 'ok', text: 'Schedule saved. New bookings follow it right away.' });
    } catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };

  return (
    <form className="panel" style={{ maxWidth: 640 }} onSubmit={save}>
      <h1>My schedule</h1>
      <Notice n={n} />
      <b>Working days</b>
      <div className="days">{DAYS.map((d, i) => <label key={d}><input type="checkbox" checked={f.workingDays.includes(i)} onChange={() => toggle(i)} />{d}</label>)}</div>
      <div className="cols">
        <label>Start time<input type="time" value={f.startTime} onChange={(e) => setF({ ...f, startTime: e.target.value })} /></label>
        <label>End time<input type="time" value={f.endTime} onChange={(e) => setF({ ...f, endTime: e.target.value })} /></label>
        <label>Slot length (minutes)<input type="number" min="10" step="5" value={f.slotDuration} onChange={(e) => setF({ ...f, slotDuration: +e.target.value })} /></label>
        <label>Status
          <select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="active">Active</option><option value="on_leave">On leave</option></select>
        </label>
      </div>
      <label>Days off (YYYY-MM-DD, separated by commas)<textarea value={f.off} onChange={(e) => setF({ ...f, off: e.target.value })} placeholder="2026-12-25, 2027-01-01" /></label>
      <button className="btn">Save schedule</button>
    </form>
  );
}
