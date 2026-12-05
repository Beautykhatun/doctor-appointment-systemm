const mongoose = require('mongoose');
const { Schema } = mongoose;
module.exports = mongoose.model('Payment', new Schema({
  appointment: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['online', 'clinic'], default: 'clinic' },
  status: { type: String, enum: ['pending', 'paid', 'refunded', 'cancelled'], default: 'pending' },
  transactionId: String,
  invoiceNo: String,
  paidAt: Date,
  refundedAt: Date
}, { timestamps: true }));
