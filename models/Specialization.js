const mongoose = require('mongoose');
module.exports = mongoose.model('Specialization', new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], unique: true, trim: true },
  description: String
}, { timestamps: true }));
