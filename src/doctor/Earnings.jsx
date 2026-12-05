import { useEffect, useState } from 'react';
import api from '../api';
import { money } from '../ui';

export default function Earnings() {
  const [e, setE] = useState(null);
  useEffect(() => { api.get('/doctor/earnings').then((r) => setE(r.data)); }, []);
  if (!e) return <p className="muted">Loading earnings…</p>;
  return (
    <>
      <h1>Earnings</h1>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
        <div className="panel stat"><b>{money(e.total)}</b>Collected</div>
        <div className="panel stat"><b>{money(e.pending)}</b>To collect at clinic</div>
        <div className="panel stat"><b>{e.completedVisits}</b>Completed visits</div>
      </div>
      <h2>By month</h2>
      {e.byMonth.length === 0 ? <p className="empty">Earnings appear here after patients pay.</p> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Month</th><th>Payments</th><th>Amount</th></tr></thead>
          <tbody>{e.byMonth.map((m) => <tr key={m._id}><td>{m._id}</td><td>{m.count}</td><td>{money(m.total)}</td></tr>)}</tbody>
        </table></div>
      )}
    </>
  );
}
