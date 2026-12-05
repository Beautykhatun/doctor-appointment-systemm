const r = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { protect } = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const clean = (u) => { const o = u.toObject(); delete o.password; return o; };

// Patient registration
r.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'This email is already registered' });
  const user = await User.create({ name, email, password, phone, role: 'patient' });
  res.status(201).json({ token: sign(user), user: clean(user) });
});

// Login for patient, doctor and admin
r.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matches(password || ''))) return res.status(401).json({ message: 'Incorrect email or password' });
  res.json({ token: sign(user), user: clean(user) });
});

// Tokens are stateless; the client deletes its token. Endpoint kept for symmetry/auditing.
r.post('/logout', protect, (req, res) => res.json({ message: 'Signed out' }));

r.get('/me', protect, async (req, res) => {
  const user = await req.user.populate({ path: 'favourites', populate: { path: 'specialization', select: 'name' } });
  const out = clean(user);
  if (user.role === 'doctor') out.doctorId = (await Doctor.findOne({ user: user._id }))?._id;
  res.json(out);
});

// Update profile and medical history
r.put('/me', protect, async (req, res) => {
  const { name, phone, gender, dob, address, medicalHistory, password } = req.body;
  Object.assign(req.user, { name, phone, gender, dob: dob || undefined, address });
  if (medicalHistory) req.user.medicalHistory = { ...req.user.medicalHistory?.toObject?.(), ...medicalHistory };
  if (password) req.user.password = password;
  await req.user.save();
  res.json(clean(req.user));
});

module.exports = r;
