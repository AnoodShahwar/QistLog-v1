const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  committee: { type: mongoose.Schema.Types.ObjectId, ref: 'Committee', required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  cycleNumber: { type: Number, required: true },
  amount: {type: Number, required: true},
  paidOn: {type: Date, default: Date.now}
});

module.exports = mongoose.model('Payment', paymentSchema);
