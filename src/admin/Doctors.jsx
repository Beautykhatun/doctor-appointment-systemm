import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Notice, DAYS, money } from '../ui';

const blank = {
  name: '', email: '', password: '', phone: '', specialization: '', qualifications: '', experience: 0, fee: 500, bio: '',
  clinic: { name: '', address: '', city: '', phone: '', email: '' },
  consultationTypes: ['in-person', 'online'], workingDays: [1, 2, 3, 4, 5], startTime: '10:00', endTime: '17:00', slotDuration: 30, status: 'active'
};

export default function AdminDoctors() {
  const [list, setList] = useState([]);
  const [specs, setSpecs] = useState([]);
  const [form, setForm] = useState(null);
  const [n, setN] = useState(null);
  const load = () => api.get('/admin/doctors').then((r) => setList(r.data));
  useEffect(() => { load(); api.get('/specializations').then((r) => setSpecs(r.data)); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setC = (k) => (e) => setForm({ ...form, clinic: { ...form.clinic, [k]: e.target.value } });
  const toggle = (k, v) => setForm({ ...form, [k]: form[k].includes(v) ? form[k].filter((x) => x !== v) : [...form[k], v] });

  const edit = (d) => setForm({ ...blank, ...d, email: d.user?.email || '', phone: d.user?.phone || '', password: '', specialization: d.specialization?._id, clinic: { ...blank.clinic, ...d.clinic } });

  const save = async (e) => {
    e.preventDefault();
    const { _id, user, createdAt, updatedAt, __v, rating, numReviews, ...body } = form;
    try {
      if (_id) await api.put(`/admin/doctors/${_id}`, body); else await api.post('/admin/doctors', body);
      setForm(null); setN({ type: 'ok', text: 'Doctor saved.' }); load();
    } catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete ${d.name}? Their upcoming appointments will be cancelled.`)) return;
    try { await api.delete(`/admin/doctors/${d._id}`); setN({ type: 'ok', text: 'Doctor deleted.' }); load(); }
    catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };

  if (form) return (
    <form onSubmit={save}>
      <h1>{form._id ? 'Edit doctor' : 'Add doctor'}</h1>
      <Notice n={n} />
      <div className="panel">
        <h2>Account and profile</h2>
        <div className="cols">
          <label>Name<input required value={form.name} onChange={set('name')} /></label>
          <label>Login email<input type="email" required value={form.email} onChange={set('email')} /></label>
          <label>{form._id ? 'New password (optional)' : 'Password'}<input type="password" minLength={6} required={!form._id} value={form.password} onChange={set('password')} /></label>
          <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
          <label>Specialization
            <select required value={form.specialization || ''} onChange={set('specialization')}>
              <option value="">Choose…</option>
              {specs.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </label>
          <label>Qualifications<input value={form.qualifications} onChange={set('qualifications')} /></label>
          <label>Experience (years)<input type="number" min="0" value={form.experience} onChange={set('experience')} /></label>
          <label>Consultation fee (₹)<input type="number" min="0" required value={form.fee} onChange={set('fee')} /></label>
        </div>
        <label>Bio<textarea value={form.bio || ''} onChange={set('bio')} /></label>
      </div>
      <div className="panel">
        <h2>Clinic</h2>
        <div className="cols">
          <label>Clinic or hospital<input value={form.clinic.name} onChange={setC('name')} /></label>
          <label>City<input value={form.clinic.city} onChange={setC('city')} /></label>
          <label>Address<input value={form.clinic.address} onChange={setC('address')} /></label>
          <label>Clinic phone<input value={form.clinic.phone} onChange={setC('phone')} /></label>
          <label>Clinic email<input type="email" value={form.clinic.email} onChange={setC('email')} /></label>
        </div>
      </div>
      <div className="panel">
        <h2>Availability</h2>
        <b>Working days</b>
        <div className="days">{DAYS.map((d, i) => <label key={d}><input type="checkbox" checked={form.workingDays.includes(i)} onChange={() => toggle('workingDays', i)} />{d}</label>)}</div>
        <b>Visit types</b>
        <div className="days">{['in-person', 'online'].map((t) => <label key={t}><input type="checkbox" checked={form.consultationTypes.includes(t)} onChange={() => toggle('consultationTypes', t)} />{t}</label>)}</div>
        <div className="cols">
          <label>Start time<input type="time" value={form.startTime} onChange={set('startTime')} /></label>
          <label>End time<input type="time" value={form.endTime} onChange={set('endTime')} /></label>
          <label>Slot length (minutes)<input type="number" min="10" step="5" value={form.slotDuration} onChange={(e) => setForm({ ...form, slotDuration: +e.target.value })} /></label>
          <label>Status
            <select value={form.status} onChange={set('status')}><option value="active">Active</option><option value="on_leave">On leave</option></select>
          </label>
        </div>
      </div>
      <div className="row"><button className="btn">Save doctor</button><button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button></div>
    </form>
  );

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}><h1>Doctors</h1><button className="btn" onClick={() => setForm(blank)}>Add doctor</button></div>
      <Notice n={n} />
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Specialization</th><th>Fee</th><th>Clinic</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map((d) => (
              <tr key={d._id}>
                <td>{d.name}<br /><small className="muted">{d.user?.email}</small></td>
                <td>{d.specialization?.name}</td><td>{money(d.fee)}</td><td>{d.clinic?.name}, {d.clinic?.city}</td>
                <td><Badge s={d.status} /></td>
                <td><div className="actions">
                  <button className="btn ghost sm" onClick={() => edit(d)}>Edit</button>
                  <button className="btn ghost sm" onClick={async () => { await api.put(`/admin/doctors/${d._id}`, { status: d.status === 'active' ? 'on_leave' : 'active' }); load(); }}>{d.status === 'active' ? 'Mark on leave' : 'Mark active'}</button>
                  <button className="btn danger ghost sm" onClick={() => remove(d)}>Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
