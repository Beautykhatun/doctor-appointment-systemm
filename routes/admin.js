const r = require('express').Router();
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const { protect, authorize } = require('../middleware/auth');

r.use(protect, authorize('admin'));

r.get('/stats', async (req, res) => {
  const [doctors, patients, appointments, pending, today, revenue] = await Promise.all([
    Doctor.countDocuments(),
    User.countDocuments({ role: 'patient' }),
    Appointment.countDocuments(),
    Appointment.countDocuments({ status: 'pending' }),
    Appointment.countDocuments({ date: new Date().toLocaleDateString('en-CA'), status: { $ne: 'cancelled' } }),
    Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }])
  ]);
  res.json({ doctors, patients, appointments, pending, today, revenue: revenue[0]?.total || 0 });
});

r.get('/reports', async (req, res) => {
  const byStatus = await Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const bySpecialization = await Appointment.aggregate([
    { $lookup: { from: 'doctors', localField: 'doctor', foreignField: '_id', as: 'd' } }, { $unwind: '$d' },
    { $lookup: { from: 'specializations', localField: 'd.specialization', foreignField: '_id', as: 's' } }, { $unwind: '$s' },
    { $group: { _id: '$s.name', count: { $sum: 1 } } }, { $sort: { count: -1 } }
  ]);
  const revenueByMonth = await Payment.aggregate([
    { $match: { status: 'paid' } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$paidAt' } }, total: { $sum: '$amount' } } },
    { $sort: { _id: 1 } }
  ]);
  res.json({ byStatus, bySpecialization, revenueByMonth });
});

// ----- patients -----
r.get('/patients', async (req, res) => res.json(await User.find({ role: 'patient' }).sort('-createdAt')));

r.delete('/patients/:id', async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: 'patient' });
  if (!u) return res.status(404).json({ message: 'Patient not found' });
  await Appointment.updateMany({ patient: u._id, status: { $in: ['pending', 'confirmed'] } }, { status: 'cancelled', cancelledBy: 'admin' });
  await u.deleteOne();
  res.json({ message: 'Patient deleted' });
});

// ----- doctors -----
r.get('/doctors', async (req, res) => res.json(await Doctor.find().populate('specialization', 'name').populate('user', 'email phone').sort('name')));

r.post('/doctors', async (req, res) => {
  const { email, password, phone, ...rest } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required for the doctor login' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'This email is already registered' });
  const user = await User.create({ name: rest.name, email, password, phone, role: 'doctor' });
  try {
    const doc = await Doctor.create({ ...rest, user: user._id });
    res.status(201).json(doc);
  } catch (e) { await user.deleteOne(); throw e; }
});

r.put('/doctors/:id', async (req, res) => {
  const { email, password, phone, ...rest } = req.body;
  const doc = await Doctor.findById(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Doctor not found' });
  Object.assign(doc, rest);
  await doc.save();
  const u = await User.findById(doc.user);
  if (u) {
    u.name = doc.name;
    if (phone !== undefined) u.phone = phone;
    if (email) u.email = email;
    if (password) u.password = password;
    await u.save();
  }
  res.json(doc);
});

r.delete('/doctors/:id', async (req, res) => {
  const doc = await Doctor.findById(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Doctor not found' });
  await Appointment.updateMany({ doctor: doc._id, status: { $in: ['pending', 'confirmed'] } }, { status: 'cancelled', cancelledBy: 'admin' });
  await User.findByIdAndDelete(doc.user);
  await doc.deleteOne();
  res.json({ message: 'Doctor deleted' });
});

module.exports = r;
