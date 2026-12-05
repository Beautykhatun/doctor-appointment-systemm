import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Notice, Empty } from '../ui';

export default function AdminPatients() {
  const [list, setList] = useState(null);
  const [n, setN] = useState(null);
  const load = () => api.get('/admin/patients').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete ${p.name}? Their upcoming appointments will be cancelled.`)) return;
    try { await api.delete(`/admin/patients/${p._id}`); load(); } catch (e) { setN({ type: 'error', text: errMsg(e) }); }
  };

  if (!list) return <p className="muted">Loading patients…</p>;
  return (
    <>
      <h1>Patients</h1>
      <Notice n={n} />
      {list.length === 0 ? <Empty>No patients have registered yet.</Empty> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td><td>{p.email}</td><td>{p.phone}</td><td>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                  <td><button className="btn danger ghost sm" onClick={() => remove(p)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
