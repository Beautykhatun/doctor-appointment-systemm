const mongoose = require('mongoose');
const { Schema } = mongoose;

module.exports = mongoose.model('Doctor', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true, trim: true },
  specialization: { type: Schema.Types.ObjectId, ref: 'Specialization', required: [true, 'Specialization is required'] },
  qualifications: { type: String, default: '' },
  experience: { type: Number, default: 0 },
  fee: { type: Number, required: [true, 'Consultation fee is required'], min: 0 },
  bio: String,
  clinic: { name: String, address: String, city: String, phone: String, email: String },
  consultationTypes: { type: [String], default: ['in-person', 'online'] },
  workingDays: { type: [Number], default: [1, 2, 3, 4, 5] }, // 0 = Sunday
  startTime: { type: String, default: '10:00' },
  endTime: { type: String, default: '17:00' },
  slotDuration: { type: Number, default: 30 },
  unavailableDates: { type: [String], default: [] }, // YYYY-MM-DD
  status: { type: String, enum: ['active', 'on_leave'], default: 'active' },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 }
}, { timestamps: true }));
