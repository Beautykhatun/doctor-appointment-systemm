const r = require('express').Router();
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { notify } = require('../utils/notify');

r.use(protect, authorize('doctor'));

// Attach the logged-in doctor's profile to the request
r.use(async (req, res, next) => {
  req.doctor = await Doctor.findOne({ user: req.user._id }).populate('specialization', 'name');
  if (!req.doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  next();
});

r.get('/me', (req, res) => res.json(req.doctor));

const list = (f) => Appointment.find(f).populate('patient', 'name phone email').sort('date slot');

r.get('/today', async (req, res) =>
  res.json(await list({ doctor: req.doctor._id, date: new Date().toLocaleDateString('en-CA'), status: { $ne: 'cancelled' } })));

r.get('/appointments', async (req, res) => {
  const f = { doctor: req.doctor._id };
  if (req.query.status) f.status = req.query.status;
  res.json(await list(f));
});

// Patient details (only patients who booked with this doctor)
r.get('/patients/:id', async (req, res) => {
  if (!(await Appointment.exists({ doctor: req.doctor._id, patient: req.params.id })))
    return res.status(403).json({ message: 'This patient has no appointment with you' });
  res.json(await User.findById(req.params.id).select('name email phone gender dob address medicalHistory'));
});

// Consultation notes + prescription
r.put('/appointments/:id/consult', async (req, res) => {
  const a = await Appointment.findOne({ _id: req.params.id, doctor: req.doctor._id });
  if (!a) return res.status(404).json({ message: 'Appointment not found' });
  if (a.status === 'cancelled') return res.status(400).json({ message: 'This appointment is cancelled' });
  a.consultationNotes = req.body.consultationNotes;
  a.prescription = (req.body.prescription || []).filter((p) => p.medicine);
  await a.save();
  res.json(a);
});

// Own schedule
r.put('/schedule', async (req, res) => {
  const { workingDays, startTime, endTime, slotDuration, unavailableDates, status } = req.body;
  Object.assign(req.doctor, { workingDays, startTime, endTime, slotDuration, unavailableDates, status });
  await req.doctor.save();
  res.json(req.doctor);
});

r.get('/earnings', async (req, res) => {
  const byMonth = await Payment.aggregate([
    { $match: { doctor: req.doctor._id, status: 'paid' } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$paidAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { _id: -1 } }
  ]);
  const pending = await Payment.aggregate([
    { $match: { doctor: req.doctor._id, status: 'pending' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  res.json({
    total: byMonth.reduce((s, m) => s + m.total, 0),
    pending: pending[0]?.total || 0,
    completedVisits: await Appointment.countDocuments({ doctor: req.doctor._id, status: 'completed' }),
    byMonth
  });
});

module.exports = r;
