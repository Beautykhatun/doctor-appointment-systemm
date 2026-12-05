const mongoose = require('mongoose');
const { Schema } = mongoose;

const schema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  slot: { type: String, required: true }, // HH:mm
  type: { type: String, enum: ['in-person', 'online'], default: 'in-person' },
  reason: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
  fee: { type: Number, default: 0 },
  cancelledBy: String,
  consultationNotes: String,
  prescription: [{ medicine: String, dosage: String, duration: String }],
  payment: { type: Schema.Types.ObjectId, ref: 'Payment' }
}, { timestamps: true });

// Prevents double booking of the same doctor/date/slot (cancelled bookings free the slot)
schema.index({ doctor: 1, date: 1, slot: 1 }, {
  unique: true,
  partialFilterExpression: { status: { $in: ['pending', 'confirmed', 'completed'] } }
});

module.exports = mongoose.model('Appointment', schema);
