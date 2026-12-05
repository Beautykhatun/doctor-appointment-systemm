import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Empty, Notice, money, fmtDate } from '../ui';

export default function Payments() {
  const [list, setList] = useState(null);
  const [inv, setInv] = useState(null);
  const [n, setN] = useState(null);
  useEffect(() => { api.get('/payments/mine').then((r) => setList(r.data)); }, []);

  const open = async (id) => {
    try { setInv((await api.get(`/payments/${id}/invoice`)).data); }
    catch (e) { setN({ type: 'error', text: errMsg(e) }); }
  };

  if (!list) return <p className="muted">Loading payments…</p>;
  return (
    <>
      <h1 className="no-print">Payment history</h1>
      <Notice n={n} />
      {inv && (
        <section className="panel invoice">
          <h2>{inv.status === 'paid' ? 'Receipt' : 'Invoice'} {inv.invoiceNo}</h2>
          <dl>
            <dt>Patient</dt><dd>{inv.patient.name}</dd>
            <dt>Doctor</dt><dd>{inv.doctor.name}, {inv.doctor.clinic?.name}</dd>
            <dt>Visit</dt><dd>{fmtDate(inv.appointment.date)} at {inv.appointment.slot} ({inv.appointment.type})</dd>
            <dt>Method</dt><dd>{inv.method === 'online' ? 'Online' : 'At clinic'}</dd>
            <dt>Status</dt><dd><Badge s={inv.status} /></dd>
            {inv.transactionId && <><dt>Transaction</dt><dd>{inv.transactionId}</dd></>}
            <dt>Amount</dt><dd><b>{money(inv.amount)}</b></dd>
          </dl>
          <div className="row no-print">
            <button className="btn" onClick={() => window.print()}>Print or save as PDF</button>
            <button className="btn ghost" onClick={() => setInv(null)}>Close</button>
          </div>
        </section>
      )}
      <div className="no-print">
        {list.length === 0 ? <Empty>No payments yet. Pay for an appointment from My appointments.</Empty> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Invoice</th><th>Doctor</th><th>Visit</th><th>Method</th><th>Amount</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p._id}>
                    <td>{p.invoiceNo}</td><td>{p.doctor?.name}</td>
                    <td>{p.appointment && `${fmtDate(p.appointment.date)} ${p.appointment.slot}`}</td>
                    <td>{p.method}</td><td>{money(p.amount)}</td><td><Badge s={p.status} /></td>
                    <td><button className="btn ghost sm" onClick={() => open(p._id)}>{p.status === 'paid' ? 'Receipt' : 'Invoice'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
