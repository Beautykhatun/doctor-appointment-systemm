const r = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Payment = require('../models/Payment');
const { protect, authorize } = require('../middleware/auth');
const { getSlots } = require('../utils/slots');
const { notify } = require('../utils/notify');

const POP = [
  { path: 'doctor', select: 'name fee clinic specialization', populate: { path: 'specialization', select: 'name' } },
  { path: 'patient', select: 'name email phone' },
  { path: 'payment' }
];
const load = (id) => Appointment.findById(id).populate(POP);
const idOf = (x) => String(x._id || x);

async function allowed(user, a) {
  if (user.role === 'admin') return true;
  if (user.role === 'patient') return idOf(a.patient) === String(user._id);
  const d = await Doctor.findOne({ user: user._id });
  return !!d && idOf(a.doctor) === String(d._id);
}

async function cancel(a, role) {
  a.status = 'cancelled';
  a.cancelledBy = role;
  await a.save();
  const p = await Payment.findOne({ appointment: a._id });
  if (p?.status === 'paid') { p.status = 'refunded'; p.refundedAt = new Date(); await p.save(); }
  else if (p?.status === 'pending') { p.status = 'cancelled'; await p.save(); }
  notify(a.patient, 'Appointment cancelled',
    `Your appointment with ${a.doctor.name} on ${a.date} at ${a.slot} was cancelled.` + (p?.status === 'refunded' ? ' Your payment will be refunded.' : ''));
}

// Book
r.post('/', protect, authorize('patient'), async (req, res) => {
  const { doctorId, date, slot, type = 'in-person', reason } = req.body;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || doctor.status !== 'active') return res.status(400).json({ message: 'This doctor is not available right now' });
  if (!doctor.consultationTypes.includes(type)) return res.status(400).json({ message: `This doctor does not offer ${type} visits` });
  if (!(await getSlots(doctor, date)).includes(slot)) return res.status(409).json({ message: 'That time slot is no longer available' });
  try {
    const a = await Appointment.create({ patient: req.user._id, doctor: doctor._id, date, slot, type, reason, fee: doctor.fee });
    notify(req.user, 'Appointment requested', `Your appointment with ${doctor.name} on ${date} at ${slot} is awaiting confirmation.`);
    res.status(201).json(await load(a._id));
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'That slot was just booked. Pick another.' });
    throw e;
  }
});

// Patient's own history
r.get('/mine', protect, authorize('patient'), async (req, res) =>
  res.json(await Appointment.find({ patient: req.user._id }).populate(POP).sort('-date -slot')));

// Admin: all appointments
r.get('/', protect, authorize('admin'), async (req, res) => {
  const f = {};
  if (req.query.status) f.status = req.query.status;
  if (req.query.date) f.date = req.query.date;
  res.json(await Appointment.find(f).populate(POP).sort('-date -slot'));
});

r.get('/:id', protect, async (req, res) => {
  const a = await load(req.params.id);
  if (!a) return res.status(404).json({ message: 'Appointment not found' });
  if (!(await allowed(req.user, a))) return res.status(403).json({ message: 'Not allowed' });
  res.json(a);
});

r.put('/:id/reschedule', protect, authorize('patient', 'admin'), async (req, res) => {
  const a = await load(req.params.id);
  if (!a) return res.status(404).json({ message: 'Appointment not found' });
  if (!(await allowed(req.user, a))) return res.status(403).json({ message: 'Not allowed' });
  if (!['pending', 'confirmed'].includes(a.status)) return res.status(400).json({ message: 'Only upcoming appointments can be rescheduled' });
  const { date, slot } = req.body;
  const doctor = await Doctor.findById(a.doctor._id);
  if (!(await getSlots(doctor, date, a._id)).includes(slot)) return res.status(409).json({ message: 'That time slot is not available' });
  a.date = date; a.slot = slot;
  if (req.user.role === 'patient') a.status = 'pending';
  try { await a.save(); } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'That slot was just booked. Pick another.' });
    throw e;
  }
  notify(a.patient, 'Appointment rescheduled', `Your appointment with ${a.doctor.name} is now on ${date} at ${slot}.`);
  res.json(await load(a._id));
});

r.put('/:id/cancel', protect, async (req, res) => {
  const a = await load(req.params.id);
  if (!a) return res.status(404).json({ message: 'Appointment not found' });
  if (!(await allowed(req.user, a))) return res.status(403).json({ message: 'Not allowed' });
  if (['completed', 'cancelled'].includes(a.status)) return res.status(400).json({ message: `This appointment is already ${a.status}` });
  await cancel(a, req.user.role);
  res.json(await load(a._id));
});

// Admin / doctor: confirm, complete or cancel
r.put('/:id/status', protect, authorize('admin', 'doctor'), async (req, res) => {
  const { status } = req.body;
  if (!['confirmed', 'completed', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const a = await load(req.params.id);
  if (!a) return res.status(404).json({ message: 'Appointment not found' });
  if (!(await allowed(req.user, a))) return res.status(403).json({ message: 'Not allowed' });
  if (['completed', 'cancelled'].includes(a.status)) return res.status(400).json({ message: `This appointment is already ${a.status}` });

  if (status === 'cancelled') await cancel(a, req.user.role);
  else {
    if (status === 'confirmed' && a.status !== 'pending') return res.status(400).json({ message: 'Only pending appointments can be confirmed' });
    a.status = status;
    await a.save();
    if (status === 'completed')
      await Payment.updateOne({ appointment: a._id, status: 'pending' }, { status: 'paid', paidAt: new Date(), transactionId: 'CLINIC-' + Date.now() });
    if (status === 'confirmed')
      notify(a.patient, 'Appointment confirmed', `${a.doctor.name} confirmed your appointment on ${a.date} at ${a.slot}.`);
  }
  res.json(await load(a._id));
});

module.exports = r;
