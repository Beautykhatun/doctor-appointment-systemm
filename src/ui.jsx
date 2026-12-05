import { useEffect, useState } from 'react';
import api, { errMsg } from './api';

export const Stars = ({ value = 0, n }) => (
  <span className="stars" title={`${value} out of 5`}>
    {'★'.repeat(Math.round(value))}{'☆'.repeat(5 - Math.round(value))}
    {n !== undefined && <small className="muted"> {value ? value.toFixed(1) : 'No ratings'}{n ? ` (${n})` : ''}</small>}
  </span>
);

export const Badge = ({ s }) => <span className={'badge ' + s}>{s.replace('_', ' ')}</span>;
export const Notice = ({ n }) => (n ? <p className={'notice ' + n.type} role="status">{n.text}</p> : null);
export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const todayStr = () => new Date().toLocaleDateString('en-CA');
export const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Date + slot picker used for booking and rescheduling
export function SlotPicker({ doctorId, exclude, onPick, value }) {
  const [date, setDate] = useState(value?.date || '');
  const [slots, setSlots] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!date) return;
    setSlots(null); setErr('');
    api.get(`/doctors/${doctorId}/slots`, { params: { date, exclude } })
      .then((r) => setSlots(r.data))
      .catch((e) => setErr(errMsg(e)));
    onPick({ date, slot: '' });
  }, [date]); // eslint-disable-line

  return (
    <div>
      <label>Date
        <input type="date" min={todayStr()} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      {err && <p className="notice error">{err}</p>}
      {date && slots && slots.length === 0 && <p className="muted">No free slots on this day. Try another date.</p>}
      {slots && slots.length > 0 && (
        <div className="slots" role="radiogroup" aria-label="Available time slots">
          {slots.map((s) => (
            <button type="button" key={s} role="radio" aria-checked={value?.slot === s}
              className={'slot' + (value?.slot === s ? ' on' : '')} onClick={() => onPick({ date, slot: s })}>{s}</button>
          ))}
        </div>
      )}
    </div>
  );
}

// Inline reschedule form for an appointment
export function Reschedule({ a, onDone, onCancel }) {
  const [pick, setPick] = useState({});
  const [err, setErr] = useState('');
  const save = async () => {
    try { await api.put(`/appointments/${a._id}/reschedule`, pick); onDone(); }
    catch (e) { setErr(errMsg(e)); }
  };
  return (
    <div className="panel inset">
      <SlotPicker doctorId={a.doctor._id} exclude={a._id} value={pick} onPick={setPick} />
      {err && <p className="notice error">{err}</p>}
      <div className="row">
        <button className="btn" disabled={!pick.slot} onClick={save}>Save new time</button>
        <button className="btn ghost" onClick={onCancel}>Keep current time</button>
      </div>
    </div>
  );
}

export function Empty({ children }) {
  return <p className="empty">{children}</p>;
}
