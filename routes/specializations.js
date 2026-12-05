const r = require('express').Router();
const Specialization = require('../models/Specialization');
const Doctor = require('../models/Doctor');
const { protect, authorize } = require('../middleware/auth');

r.get('/', async (req, res) => res.json(await Specialization.find().sort('name')));

r.post('/', protect, authorize('admin'), async (req, res) => res.status(201).json(await Specialization.create(req.body)));

r.put('/:id', protect, authorize('admin'), async (req, res) => {
  const s = await Specialization.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!s) return res.status(404).json({ message: 'Not found' });
  res.json(s);
});

r.delete('/:id', protect, authorize('admin'), async (req, res) => {
  if (await Doctor.exists({ specialization: req.params.id }))
    return res.status(400).json({ message: 'Doctors are still assigned to this specialization' });
  await Specialization.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = r;
