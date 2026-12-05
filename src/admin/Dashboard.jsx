import { useEffect, useState } from 'react';
import api from '../api';
import { money } from '../ui';

function Bars({ rows, label = (r) => r._id, value = (r) => r.count, fmt = (v) => v }) {
  const max = Math.max(1, ...rows.map(value));
  if (!rows.length) return <p className="muted">No data yet.</p>;
  return rows.map((r) => (
    <div key={r._id} style={{ marginBottom: '.5rem' }}>
      <div className="row" style={{ justifyContent: 'space-between', margin: 0 }}><span>{label(r)}</span><b>{fmt(value(r))}</b></div>
      <div className="bar" style={{ width: `${(value(r) / max) * 100}%` }} />
    </div>
  ));
}

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [rep, setRep] = useState(null);
  useEffect(() => {
    api.get('/admin/stats').then((r) => setS(r.data));
    api.get('/admin/reports').then((r) => setRep(r.data));
  }, []);
  if (!s || !rep) return <p className="muted">Loading overview…</p>;

  const cards = [['Doctors', s.doctors], ['Patients', s.patients], ['All appointments', s.appointments], ['Pending approval', s.pending], ['Today', s.today], ['Revenue collected', money(s.revenue)]];
  return (
    <>
      <h1>Overview</h1>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
        {cards.map(([l, v]) => <div key={l} className="panel stat"><b>{v}</b>{l}</div>)}
      </div>
      <h2>Reports</h2>
      <div className="grid">
        <div className="panel"><h3>Appointments by status</h3><Bars rows={rep.byStatus} /></div>
        <div className="panel"><h3>Appointments by specialization</h3><Bars rows={rep.bySpecialization} /></div>
        <div className="panel"><h3>Revenue by month</h3><Bars rows={rep.revenueByMonth} value={(r) => r.total} fmt={money} /></div>
      </div>
    </>
  );
}
