const mongoose = require('mongoose');
const { Schema } = mongoose;
const schema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  rating: { type: Number, required: [true, 'Rating is required'], min: 1, max: 5 },
  comment: String
}, { timestamps: true });
schema.index({ patient: 1, doctor: 1 }, { unique: true });
module.exports = mongoose.model('Review', schema);
