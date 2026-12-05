const r = require('express').Router();
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, authorize } = require('../middleware/auth');

const POP = [
  { path: 'appointment', select: 'date slot type status' },
  { path: 'doctor', select: 'name' }
];

// Pay online (simulated gateway: swap in Razorpay/Stripe here) or choose pay at clinic
r.post('/', protect, authorize('patient'), async (req, res) => {
  const { appointmentId, method } = req.body;
  if (!['online', 'clinic'].includes(method)) return res.status(400).json({ message: 'Choose online or clinic payment' });
  const a = await Appointment.findById(appointmentId);
  if (!a || String(a.patient) !== String(req.user._id)) return res.status(404).json({ message: 'Appointment not found' });
  if (a.status === 'cancelled') return res.status(400).json({ message: 'This appointment is cancelled' });

  let p = await Payment.findOne({ appointment: a._id });
  if (p?.status === 'paid') return res.status(400).json({ message: 'Already paid' });
  if (!p) p = new Payment({
    appointment: a._id, patient: a.patient, doctor: a.doctor, amount: a.fee,
    invoiceNo: 'INV-' + Date.now().toString(36).toUpperCase()
  });
  p.method = method;
  if (method === 'online') { p.status = 'paid'; p.transactionId = 'TXN' + Date.now(); p.paidAt = new Date(); }
  else p.status = 'pending';
  await p.save();
  a.payment = p._id;
  await a.save();
  res.status(201).json(p);
});

r.get('/mine', protect, authorize('patient'), async (req, res) =>
  res.json(await Payment.find({ patient: req.user._id }).populate(POP).sort('-createdAt')));

// Admin: all payments
r.get('/', protect, authorize('admin'), async (req, res) =>
  res.json(await Payment.find().populate(POP).populate('patient', 'name').sort('-createdAt')));

// Invoice / receipt data
r.get('/:id/invoice', protect, async (req, res) => {
  const p = await Payment.findById(req.params.id)
    .populate('appointment', 'date slot type reason')
    .populate('patient', 'name email phone')
    .populate({ path: 'doctor', select: 'name clinic user' });
  if (!p) return res.status(404).json({ message: 'Payment not found' });
  let ok = req.user.role === 'admin' || String(p.patient._id) === String(req.user._id);
  if (!ok && req.user.role === 'doctor') ok = String(p.doctor.user) === String(req.user._id);
  if (!ok) return res.status(403).json({ message: 'Not allowed' });
  res.json(p);
});

module.exports = r;
