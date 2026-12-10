const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  committee: { type: mongoose.Schema.Types.ObjectId, ref: 'Committee', required: true },
  name: { type: String, required: true },
  phone: { type: String },
  turnNumber: { type: Number, required: true },
});

module.exports = mongoose.model('Member', memberSchema);