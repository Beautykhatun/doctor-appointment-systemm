import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import { Stars, Badge, money, todayStr, Empty } from '../ui';

export default function Doctors() {
  const { user, setUser } = useAuth();
  const [specs, setSpecs] = useState([]);
  const [docs, setDocs] = useState(null);
  const [f, setF] = useState({ q: '', specialization: '', location: '', minFee: '', maxFee: '', date: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { api.get('/specializations').then((r) => setSpecs(r.data)); }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
      api.get('/doctors', { params }).then((r) => setDocs(r.data));
    }, 250);
    return () => clearTimeout(t);
  }, [f]);

  const isFav = (id) => user?.favourites?.some((x) => (x._id || x) === id);
  const toggleFav = async (id) => {
    const { data } = await api.post(`/doctors/${id}/favourite`);
    setUser({ ...user, favourites: data.favourites });
  };

  return (
    <>
      <section className="hero">
        <h1>Book a doctor in a few taps</h1>
        <p>Search by name, specialty, area or fee, pick a day, and choose a time that is actually free.</p>
      </section>

      <div className="filters">
        <label>Doctor name<input placeholder="e.g. Sen" value={f.q} onChange={set('q')} /></label>
        <label>Specialization
          <select value={f.specialization} onChange={set('specialization')}>
            <option value="">All</option>
            {specs.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </label>
        <label>City or hospital<input placeholder="e.g. Kolkata" value={f.location} onChange={set('location')} /></label>
        <label>Min fee (₹)<input type="number" min="0" value={f.minFee} onChange={set('minFee')} /></label>
        <label>Max fee (₹)<input type="number" min="0" value={f.maxFee} onChange={set('maxFee')} /></label>
        <label>Available on<input type="date" min={todayStr()} value={f.date} onChange={set('date')} /></label>
      </div>

      {docs === null ? <p className="muted">Loading doctors…</p> : docs.length === 0 ? (
        <Empty>No doctors match these filters. Clear a filter to see more.</Empty>
      ) : (
        <div className="grid">
          {docs.map((d) => (
            <article key={d._id} className="panel doc">
              <div className="top">
                <h3><Link to={`/doctors/${d._id}`}>{d.name}</Link></h3>
                {user?.role === 'patient' && (
                  <button className="fav" aria-label={isFav(d._id) ? 'Remove from favourites' : 'Add to favourites'} onClick={() => toggleFav(d._id)}>
                    {isFav(d._id) ? '♥' : '♡'}
                  </button>
                )}
              </div>
              <div>{d.specialization?.name} {d.status === 'on_leave' && <Badge s="on_leave" />}</div>
              <small className="muted">{d.qualifications} · {d.experience} yrs experience</small>
              <Stars value={d.rating} n={d.numReviews} />
              <small>{d.clinic?.name}, {d.clinic?.city}</small>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="fee">{money(d.fee)}</span>
                <Link className="btn sm" to={`/doctors/${d._id}`}>View and book</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
