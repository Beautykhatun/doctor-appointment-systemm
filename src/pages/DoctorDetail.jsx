import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { Stars, Badge, Notice, SlotPicker, money, fmtDate, DAYS } from '../ui';

export default function DoctorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [pick, setPick] = useState({});
  const [type, setType] = useState('in-person');
  const [reason, setReason] = useState('');
  const [n, setN] = useState(null);

  useEffect(() => {
    api.get(`/doctors/${id}`).then((r) => setD(r.data)).catch((e) => setN({ type: 'error', text: errMsg(e) }));
    api.get(`/doctors/${id}/reviews`).then((r) => setReviews(r.data));
  }, [id]);

  if (!d) return n ? <Notice n={n} /> : <p className="muted">Loading…</p>;

  const book = async () => {
    try {
      await api.post('/appointments', { doctorId: d._id, ...pick, type, reason });
      nav('/appointments');
    } catch (e) { setN({ type: 'error', text: errMsg(e) }); }
  };

  return (
    <div className="split">
      <section>
        <h1>{d.name}</h1>
        <p>{d.specialization?.name} {d.status === 'on_leave' && <Badge s="on_leave" />}</p>
        <Stars value={d.rating} n={d.numReviews} />
        <div className="panel" style={{ marginTop: '1rem' }}>
          <h2>About</h2>
          <p>{d.bio}</p>
          <div className="cols">
            <p><b>Qualifications</b><br />{d.qualifications}</p>
            <p><b>Experience</b><br />{d.experience} years</p>
            <p><b>Consultation fee</b><br />{money(d.fee)}</p>
            <p><b>Visit types</b><br />{d.consultationTypes.join(', ')}</p>
          </div>
          <p><b>Works</b> {d.workingDays.map((x) => DAYS[x]).join(', ')}, {d.startTime} to {d.endTime}</p>
        </div>
        <div className="panel">
          <h2>Clinic</h2>
          <p><b>{d.clinic?.name}</b><br />{d.clinic?.address}, {d.clinic?.city}</p>
          <p>Phone {d.clinic?.phone}{d.clinic?.email && <> · <a href={`mailto:${d.clinic.email}`}>{d.clinic.email}</a></>}</p>
        </div>
        <div className="panel">
          <h2>Patient reviews</h2>
          {reviews.length === 0 && <p className="muted">No reviews yet. Patients can review after a completed visit.</p>}
          {reviews.map((r) => (
            <div key={r._id} style={{ marginBottom: '.8rem' }}>
              <Stars value={r.rating} /> <b>{r.patient?.name}</b> <small className="muted">{new Date(r.createdAt).toLocaleDateString('en-IN')}</small>
              <p style={{ margin: '.2rem 0' }}>{r.comment}</p>
            </div>
          ))}
        </div>
      </section>

      <aside className="panel ticket">
        <h2>Book an appointment</h2>
        {d.status !== 'active' ? <p className="notice error">This doctor is on leave. Check back later or pick another doctor.</p>
          : !user ? <p>Sign in as a patient to book. <Link to="/login">Sign in</Link> or <Link to="/register">create an account</Link>.</p>
          : user.role !== 'patient' ? <p className="muted">Only patient accounts can book appointments.</p>
          : (
            <>
              <SlotPicker doctorId={d._id} value={pick} onPick={setPick} />
              <label>Visit type
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  {d.consultationTypes.map((t) => <option key={t} value={t}>{t === 'online' ? 'Online video call' : 'In-person at clinic'}</option>)}
                </select>
              </label>
              <label>Reason for visit<textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe your symptoms or purpose" /></label>
              <Notice n={n} />
              {pick.slot && <p><b>{fmtDate(pick.date)}</b> at <b>{pick.slot}</b> · {money(d.fee)}</p>}
              <button className="btn" disabled={!pick.slot} onClick={book}>Confirm appointment</button>
            </>
          )}
      </aside>
    </div>
  );
}
