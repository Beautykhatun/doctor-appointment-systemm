import { Routes, Route, Navigate, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from './AuthContext';
import Doctors from './pages/Doctors';
import DoctorDetail from './pages/DoctorDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import MyAppointments from './pages/MyAppointments';
import Payments from './pages/Payments';
import Profile from './pages/Profile';
import AdminDashboard from './admin/Dashboard';
import AdminDoctors from './admin/Doctors';
import AdminAppointments from './admin/Appointments';
import AdminPatients from './admin/Patients';
import AdminSpecializations from './admin/Specializations';
import DoctorDashboard from './doctor/Dashboard';
import DoctorSchedule from './doctor/Schedule';
import DoctorEarnings from './doctor/Earnings';

const LINKS = {
  guest: [['/', 'Find doctors']],
  patient: [['/', 'Find doctors'], ['/appointments', 'My appointments'], ['/payments', 'Payments'], ['/profile', 'My profile']],
  doctor: [['/doctor', 'Appointments'], ['/doctor/schedule', 'Schedule'], ['/doctor/earnings', 'Earnings']],
  admin: [['/admin', 'Overview'], ['/admin/doctors', 'Doctors'], ['/admin/appointments', 'Appointments'], ['/admin/patients', 'Patients'], ['/admin/specializations', 'Specializations']]
};

function Nav() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const links = LINKS[user?.role || 'guest'];
  return (
    <header className="nav">
      <Link to={user ? homeFor(user.role) : '/'} className="brand">CareSlot</Link>
      <nav aria-label="Main">
        {links.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
      </nav>
      <div className="who">
        {user ? (
          <>
            <span>{user.name}</span>
            <button className="btn ghost" onClick={async () => { await logout(); nav('/'); }}>Sign out</button>
          </>
        ) : (
          <>
            <Link className="btn ghost" to="/login">Sign in</Link>
            <Link className="btn" to="/register">Create account</Link>
          </>
        )}
      </div>
    </header>
  );
}

function Guard({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted pad">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

export default function App() {
  const P = (el) => <Guard roles={['patient']}>{el}</Guard>;
  const D = (el) => <Guard roles={['doctor']}>{el}</Guard>;
  const A = (el) => <Guard roles={['admin']}>{el}</Guard>;
  return (
    <>
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Doctors />} />
          <Route path="/doctors/:id" element={<DoctorDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/appointments" element={P(<MyAppointments />)} />
          <Route path="/payments" element={P(<Payments />)} />
          <Route path="/profile" element={P(<Profile />)} />
          <Route path="/doctor" element={D(<DoctorDashboard />)} />
          <Route path="/doctor/schedule" element={D(<DoctorSchedule />)} />
          <Route path="/doctor/earnings" element={D(<DoctorEarnings />)} />
          <Route path="/admin" element={A(<AdminDashboard />)} />
          <Route path="/admin/doctors" element={A(<AdminDoctors />)} />
          <Route path="/admin/appointments" element={A(<AdminAppointments />)} />
          <Route path="/admin/patients" element={A(<AdminPatients />)} />
          <Route path="/admin/specializations" element={A(<AdminSpecializations />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
