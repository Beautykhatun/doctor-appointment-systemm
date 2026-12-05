import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Notice, Empty, fmtDate, todayStr } from '../ui';

function Consult({ a, onDone }) {
  const [notes, setNotes] = useState(a.consultationNotes || '');
  const [rx, setRx] = useState(a.prescription?.length ? a.prescription : [{ medicine: '', dosage: '', duration: '' }]);
  const [err, setErr] = useState(null);
  const setRow = (i, k) => (e) => setRx(rx.map((r, j) => (j === i ? { ...r, [k]: e.target.value } : r)));
  const save = async () => {
    try { await api.put(`/doctor/appointments/${a._id}/consult`, { consultationNotes: notes, prescription: rx }); onDone(); }
    catch (e) { setErr({ type: 'error', text: errMsg(e) }); }
  };
  return (
    <div className="panel inset">
      <label>Consultation notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      <b>Prescription</b>
      {rx.map((r, i) => (
        <div className="cols" key={i}>
          <label>Medicine<input value={r.medicine} onChange={setRow(i, 'medicine')} /></label>
          <label>Dosage<input value={r.dosage} onChange={setRow(i, 'dosage')} placeholder="1 tablet twice daily" /></label>
          <label>Duration<input value={r.duration} onChange={setRow(i, 'duration')} placeholder="5 days" /></label>
        </div>
      ))}
      <Notice n={err} />
      <div className="row">
        <button className="btn ghost sm" onClick={() => setRx([...rx, { medicine: '', dosage: '', duration: '' }])}>Add medicine</button>
        <button className="btn" onClick={save}>Save notes and prescription</button>
      </div>
    </div>
  );
}

function PatientInfo({ id }) {
  const [p, setP] = useState(null);
  useEffect(() => { api.get(`/doctor/patients/${id}`).then((r) => setP(r.data)); }, [id]);
  if (!p) return <p className="muted">Loading patient…</p>;
  const m = p.medicalHistory || {};
  return (
    <div className="panel inset">
      <p><b>{p.name}</b> · {p.gender || 'gender not given'}{p.dob && ` · born ${new Date(p.dob).toLocaleDateString('en-IN')}`}<br />{p.phone} · {p.email}</p>
      <p><b>Blood group:</b> {m.bloodGroup || '-'} · <b>Allergies:</b> {m.allergies || '-'}<br />
        <b>Conditions:</b> {m.conditions || '-'}<br /><b>Medications:</b> {m.medications || '-'}<br /><b>Notes:</b> {m.notes || '-'}</p>
    </div>
  );
}

export default function DoctorDashboard() {
  const [tab, setTab] = useState('today');
  const [list, setList] = useState(null);
  const [open, setOpen] = useState({}); // id -> 'consult' | 'patient'
  const [n, setN] = useState(null);

  const load = () => api.get('/doctor/appointments').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try { await api.put(`/appointments/${id}/status`, { status }); load(); }
    catch (e) { setN({ type: 'error', text: errMsg(e) }); }
  };
  const toggle = (id, k) => setOpen({ ...open, [id]: open[id] === k ? '' : k });

  if (!list) return <p className="muted">Loading appointments…</p>;
  const t = todayStr();
  const shown = list.filter((a) => (tab === 'today' ? a.date === t && a.status !== 'cancelled' : tab === 'upcoming' ? a.date >= t && ['pending', 'confirmed'].includes(a.status) : true));

  return (
    <>
      <h1>Appointments</h1>
      <div className="tabs">
        {[['today', "Today's"], ['upcoming', 'Upcoming'], ['all', 'All']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <Notice n={n} />
      {shown.length === 0 ? <Empty>{tab === 'today' ? 'No appointments today.' : 'No appointments to show.'}</Empty> : shown.map((a) => (
        <article key={a._id} className="panel appt">
          <div className="head">
            <h3>{a.slot} · {a.patient?.name || 'Deleted patient'}</h3><Badge s={a.status} />
          </div>
          <div>{fmtDate(a.date)} · {a.type} · {a.patient?.phone}</div>
          <div><b>Reason:</b> {a.reason || 'Not provided'}</div>
          <div className="actions">
            {a.status === 'pending' && <button className="btn sm" onClick={() => setStatus(a._id, 'confirmed')}>Confirm</button>}
            {['pending', 'confirmed'].includes(a.status) && <button className="btn ghost sm" onClick={() => setStatus(a._id, 'completed')}>Mark completed</button>}
            {a.status !== 'cancelled' && <button className="btn ghost sm" onClick={() => toggle(a._id, 'consult')}>Notes and prescription</button>}
            {a.patient && <button className="btn ghost sm" onClick={() => toggle(a._id, 'patient')}>Patient details</button>}
            {['pending', 'confirmed'].includes(a.status) && <button className="btn danger ghost sm" onClick={() => window.confirm('Cancel this appointment?') && setStatus(a._id, 'cancelled')}>Cancel</button>}
          </div>
          {open[a._id] === 'consult' && <Consult a={a} onDone={() => { setOpen({ ...open, [a._id]: '' }); load(); }} />}
          {open[a._id] === 'patient' && a.patient && <PatientInfo id={a.patient._id} />}
        </article>
      ))}
    </>
  );
}
