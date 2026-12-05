import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Notice, Reschedule, Empty, fmtDate, money } from '../ui';

export default function AdminAppointments() {
  const [list, setList] = useState(null);
  const [f, setF] = useState({ status: '', date: '' });
  const [resch, setResch] = useState(null);
  const [n, setN] = useState(null);

  const load = () => api.get('/appointments', { params: Object.fromEntries(Object.entries(f).filter(([, v]) => v)) }).then((r) => setList(r.data));
  useEffect(() => { load(); }, [f]); // eslint-disable-line

  const setStatus = async (id, status) => {
    try { await api.put(`/appointments/${id}/status`, { status }); load(); }
    catch (e) { setN({ type: 'error', text: errMsg(e) }); }
  };

  return (
    <>
      <h1>Appointments</h1>
      <div className="filters" style={{ maxWidth: 480 }}>
        <label>Status
          <select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
            <option value="">All</option><option>pending</option><option>confirmed</option><option>completed</option><option>cancelled</option>
          </select>
        </label>
        <label>Date<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
      </div>
      <Notice n={n} />
      {!list ? <p className="muted">Loading…</p> : list.length === 0 ? <Empty>No appointments match these filters.</Empty> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>When</th><th>Patient</th><th>Doctor</th><th>Type</th><th>Fee</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a._id}>
                  <td>{fmtDate(a.date)}<br /><b>{a.slot}</b></td>
                  <td>{a.patient?.name || 'Deleted patient'}<br /><small className="muted">{a.patient?.phone}</small></td>
                  <td>{a.doctor?.name}</td><td>{a.type}</td>
                  <td>{money(a.fee)} {a.payment && <Badge s={a.payment.status} />}</td>
                  <td><Badge s={a.status} /></td>
                  <td>
                    <div className="actions">
                      {a.status === 'pending' && <button className="btn sm" onClick={() => setStatus(a._id, 'confirmed')}>Confirm</button>}
                      {['pending', 'confirmed'].includes(a.status) && <>
                        <button className="btn ghost sm" onClick={() => setResch(resch === a._id ? null : a._id)}>Reschedule</button>
                        <button className="btn ghost sm" onClick={() => setStatus(a._id, 'completed')}>Mark completed</button>
                        <button className="btn danger ghost sm" onClick={() => setStatus(a._id, 'cancelled')}>Cancel</button>
                      </>}
                    </div>
                    {resch === a._id && <Reschedule a={a} onDone={() => { setResch(null); load(); }} onCancel={() => setResch(null)} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
