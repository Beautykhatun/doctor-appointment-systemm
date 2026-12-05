const r = require('express').Router();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Review = require('../models/Review');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');
const { getSlots } = require('../utils/slots');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Search & filter doctors
r.get('/', async (req, res) => {
  const { q, specialization, location, minFee, maxFee, date } = req.query;
  const f = {};
  if (q) f.name = new RegExp(esc(q), 'i');
  if (specialization) f.specialization = specialization;
  if (location) {
    const re = new RegExp(esc(location), 'i');
    f.$or = [{ 'clinic.name': re }, { 'clinic.city': re }, { 'clinic.address': re }];
  }
  if (minFee || maxFee) f.fee = { ...(minFee && { $gte: +minFee }), ...(maxFee && { $lte: +maxFee }) };
  let docs = await Doctor.find(f).populate('specialization', 'name').sort('status -rating -experience');
  if (date) {
    const wd = new Date(date + 'T00:00:00').getDay();
    docs = docs.filter((d) => d.status === 'active' && d.workingDays.includes(wd) && !d.unavailableDates.includes(date));
  }
  res.json(docs);
});

r.get('/:id', async (req, res) => {
  const d = await Doctor.findById(req.params.id).populate('specialization', 'name description');
  if (!d) return res.status(404).json({ message: 'Doctor not found' });
  res.json(d);
});

// Available time slots for a date
r.get('/:id/slots', async (req, res) => {
  const d = await Doctor.findById(req.params.id);
  if (!d) return res.status(404).json({ message: 'Doctor not found' });
  res.json(await getSlots(d, req.query.date, req.query.exclude));
});

r.get('/:id/reviews', async (req, res) =>
  res.json(await Review.find({ doctor: req.params.id }).populate('patient', 'name').sort('-createdAt')));

// Add or update a review (only after a completed visit)
r.post('/:id/reviews', protect, authorize('patient'), async (req, res) => {
  const { rating, comment } = req.body;
  const visited = await Appointment.exists({ patient: req.user._id, doctor: req.params.id, status: 'completed' });
  if (!visited) return res.status(403).json({ message: 'You can review a doctor after a completed visit' });
  await Review.findOneAndUpdate({ patient: req.user._id, doctor: req.params.id }, { rating, comment },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
  const [s] = await Review.aggregate([
    { $match: { doctor: new mongoose.Types.ObjectId(req.params.id) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } }
  ]);
  await Doctor.findByIdAndUpdate(req.params.id, { rating: Math.round(s.avg * 10) / 10, numReviews: s.n });
  res.status(201).json({ message: 'Review saved' });
});

// Toggle favourite doctor
r.post('/:id/favourite', protect, authorize('patient'), async (req, res) => {
  const u = await User.findById(req.user._id);
  const i = u.favourites.findIndex((x) => String(x) === req.params.id);
  if (i >= 0) u.favourites.splice(i, 1); else u.favourites.push(req.params.id);
  await u.save();
  res.json({ favourites: u.favourites });
});

module.exports = r;
