import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Notice, Reschedule, Empty, money, fmtDate } from '../ui';

function Card({ a, reload }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(''); // '', 'resched', 'pay', 'review'
  const [method, setMethod] = useState('online');
  const [rev, setRev] = useState({ rating: 5, comment: '' });
  const [n, setN] = useState(null);
  const upcoming = ['pending', 'confirmed'].includes(a.status);
  const pay = a.payment?.status;

  const run = async (fn, msg) => {
    try { await fn(); setMode(''); setN(msg ? { type: 'ok', text: msg } : null); reload(); }
    catch (e) { setN({ type: 'error', text: errMsg(e) }); }
  };

  return (
    <article className="panel appt">
      <div className="head">
        <h3>{a.doctor.name} <small className="muted">{a.doctor.specialization?.name}</small></h3>
        <Badge s={a.status} />
      </div>
      <div><b>{fmtDate(a.date)}</b> at <b>{a.slot}</b> · {a.type} · {a.doctor.clinic?.name}</div>
      <div>
        Fee {money(a.fee)} {pay ? <Badge s={pay} /> : upcoming && <small className="muted">Payment not chosen yet</small>}
      </div>
      <Notice n={n} />
      <div className="actions">
        <button className="btn ghost sm" onClick={() => setOpen(!open)}>{open ? 'Hide details' : 'View details'}</button>
        {upcoming && <button className="btn ghost sm" onClick={() => setMode(mode === 'resched' ? '' : 'resched')}>Reschedule</button>}
        {upcoming && pay !== 'paid' && <button className="btn ghost sm" onClick={() => setMode(mode === 'pay' ? '' : 'pay')}>Pay</button>}
        {upcoming && <button className="btn danger ghost sm" onClick={() => window.confirm('Cancel this appointment?') && run(() => api.put(`/appointments/${a._id}/cancel`), 'Appointment cancelled.')}>Cancel</button>}
        {a.status === 'completed' && <button className="btn ghost sm" onClick={() => setMode(mode === 'review' ? '' : 'review')}>Rate this visit</button>}
      </div>

      {open && (
        <div className="panel inset">
          <p><b>Reason:</b> {a.reason || 'Not provided'}</p>
          {a.consultationNotes && <p><b>Doctor's notes:</b> {a.consultationNotes}</p>}
          {a.prescription?.length > 0 && (
            <>
              <b>Prescription</b>
              <ul className="rx">{a.prescription.map((p, i) => <li key={i}>{p.medicine} {p.dosage && `· ${p.dosage}`} {p.duration && `· ${p.duration}`}</li>)}</ul>
            </>
          )}
          <p className="muted">Clinic: {a.doctor.clinic?.address}, {a.doctor.clinic?.city} · {a.doctor.clinic?.phone}</p>
        </div>
      )}
      {mode === 'resched' && <Reschedule a={a} onDone={() => { setMode(''); reload(); }} onCancel={() => setMode('')} />}
      {mode === 'pay' && (
        <div className="panel inset">
          <label>Payment method
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="online">Pay online now</option>
              <option value="clinic">Pay at the clinic</option>
            </select>
          </label>
          <button className="btn" onClick={() => run(() => api.post('/payments', { appointmentId: a._id, method }), method === 'online' ? 'Payment received.' : 'You will pay at the clinic.')}>
            {method === 'online' ? `Pay ${money(a.fee)}` : 'Confirm pay at clinic'}
          </button>
        </div>
      )}
      {mode === 'review' && (
        <div className="panel inset">
          <label>Rating
            <select value={rev.rating} onChange={(e) => setRev({ ...rev, rating: +e.target.value })}>
              {[5, 4, 3, 2, 1].map((x) => <option key={x} value={x}>{x} star{x > 1 && 's'}</option>)}
            </select>
          </label>
          <label>Comment<textarea value={rev.comment} onChange={(e) => setRev({ ...rev, comment: e.target.value })} /></label>
          <button className="btn" onClick={() => run(() => api.post(`/doctors/${a.doctor._id}/reviews`, rev), 'Thanks for your review.')}>Save review</button>
        </div>
      )}
    </article>
  );
}

export default function MyAppointments() {
  const [list, setList] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const load = () => api.get('/appointments/mine').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  if (!list) return <p className="muted">Loading appointments…</p>;
  const shown = list.filter((a) => (tab === 'upcoming' ? ['pending', 'confirmed'].includes(a.status) : tab === 'history' ? !['pending', 'confirmed'].includes(a.status) : true));
  return (
    <>
      <h1>My appointments</h1>
      <div className="tabs">
        {[['upcoming', 'Upcoming'], ['history', 'History'], ['all', 'All']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {shown.length === 0 ? <Empty>Nothing here yet. Find a doctor and book your first visit.</Empty> : shown.map((a) => <Card key={a._id} a={a} reload={load} />)}
    </>
  );
}
