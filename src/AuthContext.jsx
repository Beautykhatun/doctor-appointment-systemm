import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'doctor' ? '/doctor' : '/');

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api.get('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const start = ({ token, user }) => { localStorage.setItem('token', token); setUser(user); return user; };
  const login = async (email, password) => start((await api.post('/auth/login', { email, password })).data);
  const register = async (form) => start((await api.post('/auth/register', form)).data);
  const logout = async () => {
    try { await api.post('/auth/logout'); } catch { /* token may already be invalid */ }
    localStorage.removeItem('token');
    setUser(null);
  };

  return <Ctx.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</Ctx.Provider>;
}
