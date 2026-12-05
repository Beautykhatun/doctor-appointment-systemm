import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Notice } from '../ui';

export default function Specializations() {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ name: '', description: '' });
  const [editing, setEditing] = useState(null);
  const [n, setN] = useState(null);
  const load = () => api.get('/specializations').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/specializations/${editing}`, f); else await api.post('/specializations', f);
      setF({ name: '', description: '' }); setEditing(null); setN(null); load();
    } catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };
  const remove = async (id) => {
    try { await api.delete(`/specializations/${id}`); setN(null); load(); } catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };

  return (
    <>
      <h1>Specializations</h1>
      <div className="split">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Description</th><th></th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td><td>{s.description}</td>
                  <td><div className="actions">
                    <button className="btn ghost sm" onClick={() => { setEditing(s._id); setF({ name: s.name, description: s.description || '' }); }}>Edit</button>
                    <button className="btn danger ghost sm" onClick={() => remove(s._id)}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form className="panel" onSubmit={save}>
          <h2>{editing ? 'Edit specialization' : 'Add specialization'}</h2>
          <Notice n={n} />
          <label>Name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>Description<input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
          <div className="row">
            <button className="btn">{editing ? 'Save changes' : 'Add specialization'}</button>
            {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setF({ name: '', description: '' }); }}>Cancel</button>}
          </div>
        </form>
      </div>
    </>
  );
}
