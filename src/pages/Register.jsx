import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';
import { Notice } from '../ui';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [n, setN] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try { await register(f); nav('/'); }
    catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };

  return (
    <form className="panel auth" onSubmit={submit}>
      <h1>Create your patient account</h1>
      <Notice n={n} />
      <label>Full name<input required value={f.name} onChange={set('name')} /></label>
      <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
      <label>Phone<input type="tel" value={f.phone} onChange={set('phone')} /></label>
      <label>Password (6+ characters)<input type="password" minLength={6} required value={f.password} onChange={set('password')} /></label>
      <button className="btn">Create account</button>
      <p className="muted">Already registered? <Link to="/login">Sign in</Link></p>
    </form>
  );
}
