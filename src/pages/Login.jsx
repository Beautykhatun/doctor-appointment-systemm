import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../AuthContext';
import { errMsg } from '../api';
import { Notice } from '../ui';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [n, setN] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    try { const u = await login(f.email, f.password); nav(homeFor(u.role)); }
    catch (err) { setN({ type: 'error', text: errMsg(err) }); }
  };

  return (
    <form className="panel auth" onSubmit={submit}>
      <h1>Sign in</h1>
      <p className="muted">Patients, doctors and admins all sign in here.</p>
      <Notice n={n} />
      <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password<input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      <button className="btn">Sign in</button>
      <p className="muted">New patient? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
