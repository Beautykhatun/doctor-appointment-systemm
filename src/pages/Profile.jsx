import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Notice, Empty } from '../ui';

const MH = [['bloodGroup', 'Blood group'], ['allergies', 'Allergies'], ['conditions', 'Existing conditions'], ['medications', 'Current medications'], ['notes', 'Other notes']];

export default function Profile() {
  const { setUser } = useAuth();
  const [u, setU] = useState(null);
  const [n, setN] = useState(null);
  useEffect(() => { api.get('/auth/me').then((r) => setU({ ...r.data, dob: r.data.dob?.slice(0, 10) || '' })); }, []);
  if (!u) return <p className="muted">Loading profile…</p>;

  const set = (k) => (e) => setU({ ...u, [k]: e.target.value });
  const setMH = (k) => (e) => setU({ ...u, medicalHistory: { ...u.medicalHistory, [k]: e.target.value } });

  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/me', { name: u.name, phone: u.phone, gender: u.gender, dob: u.dob, address: u.address, medicalHistory: u.medicalHistory });
      setUser({ ...u, ...data, favourites: u.favourites });
      setN({ type: 'ok', text: 'Profile saved.' });
    } catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };

  const unfav = async (id) => {
    const { data } = await api.post(`/doctors/${id}/favourite`);
    setU({ ...u, favourites: u.favourites.filter((d) => data.favourites.includes(d._id)) });
    setUser((p) => ({ ...p, favourites: data.favourites }));
  };

  return (
    <>
      <h1>My profile</h1>
      <Notice n={n} />
      <form onSubmit={save} className="split">
        <div>
          <div className="panel">
            <h2>Personal details</h2>
            <div className="cols">
              <label>Full name<input required value={u.name} onChange={set('name')} /></label>
              <label>Email<input value={u.email} disabled /></label>
              <label>Phone<input value={u.phone || ''} onChange={set('phone')} /></label>
              <label>Gender
                <select value={u.gender || ''} onChange={set('gender')}>
                  <option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
                </select>
              </label>
              <label>Date of birth<input type="date" value={u.dob} onChange={set('dob')} /></label>
            </div>
            <label>Address<textarea value={u.address || ''} onChange={set('address')} /></label>
          </div>
          <div className="panel">
            <h2>Medical history</h2>
            <p className="muted">Doctors you book with can see this to prepare for your visit.</p>
            <div className="cols">
              {MH.map(([k, l]) => <label key={k}>{l}<input value={u.medicalHistory?.[k] || ''} onChange={setMH(k)} /></label>)}
            </div>
          </div>
          <button className="btn">Save changes</button>
        </div>
        <div className="panel">
          <h2>Favourite doctors</h2>
          {u.favourites.length === 0 ? <Empty>Tap the heart on a doctor to save them here.</Empty> : u.favourites.map((d) => (
            <div key={d._id} className="row" style={{ justifyContent: 'space-between' }}>
              <span><Link to={`/doctors/${d._id}`}><b>{d.name}</b></Link><br /><small className="muted">{d.specialization?.name}</small></span>
              <button type="button" className="btn ghost sm" onClick={() => unfav(d._id)}>Remove</button>
            </div>
          ))}
        </div>
      </form>
    </>
  );
}
