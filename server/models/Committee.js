const mongoose = require('mongoose');

const committeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  amount: { type: Number, required: true },
  cycleType: { type: String, required: true, enum: ['weekly', 'monthly'] },
  startDate: { type: Date, required: true },
  memberCount: {type: Number, required: true},
    deletedAt: { type: Date, default: null },
});

module.exports = mongoose.model('Committee', committeeSchema);
