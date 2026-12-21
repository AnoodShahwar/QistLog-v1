const express = require('express');
const Committee = require('../models/Committee');
const Member = require('../models/Member');
const Payment = require('../models/Payment');

const router = express.Router();

function cycleStart(committee, n) {
  const d = new Date(committee.startDate);
  if (committee.cycleType === 'weekly') d.setDate(d.getDate() + (n - 1) * 7);
  else d.setMonth(d.getMonth() + (n - 1));
  return d;
}

router.post('/', async (req, res) => {
  try {
    const { name, amount, memberCount } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!(Number(amount) > 0)) {
      return res.status(400).json({ error: 'Amount must be more than 0' });
    }
    if (!Number.isInteger(Number(memberCount)) || Number(memberCount) < 2) {
      return res.status(400).json({ error: 'A committee needs at least 2 members' });
    }
    const committee = await Committee.create(req.body);
    res.status(201).json(committee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const committees = await Committee.find({ deletedAt: null });
    res.json(committees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/deleted', async (req, res) => {
  try {
    const committees = await Committee.find({ deletedAt: { $ne: null } });
    res.json(committees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    res.json(committee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/trash', async (req, res) => {
  try {
    const committee = await Committee.findByIdAndUpdate(
      req.params.id,
      { deletedAt: new Date() },
      { new: true }
    );
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    res.json(committee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/restore', async (req, res) => {
  try {
    const committee = await Committee.findByIdAndUpdate(
      req.params.id,
      { deletedAt: null },
      { new: true }
    );
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    res.json(committee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    if (!committee.deletedAt) {
      return res.status(400).json({ error: 'Move this committee to the danger zone first' });
    }
    await Payment.deleteMany({ committee: committee._id });
    await Member.deleteMany({ committee: committee._id });
    await committee.deleteOne();
    res.json({ message: 'Committee deleted permanently' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/members', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    const turn = Number(req.body.turnNumber);
    if (!Number.isInteger(turn) || turn < 1 || turn > committee.memberCount) {
      return res.status(400).json({ error: `Turn must be between 1 and ${committee.memberCount}` });
    }
    const memberTotal = await Member.countDocuments({ committee: req.params.id });
    if (memberTotal >= committee.memberCount) {
      return res.status(400).json({ error: `This committee already has ${committee.memberCount} members` });
    }
    const turnTaken = await Member.findOne({ committee: req.params.id, turnNumber: turn });
    if (turnTaken) {
      return res.status(400).json({ error: `Turn ${turn} is already taken by ${turnTaken.name}` });
    }
    const member = await Member.create({ ...req.body, committee: req.params.id });
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/payments', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    const member = await Member.findOne({ _id: req.body.member, committee: req.params.id });
    if (!member) {
      return res.status(404).json({ error: 'Member not found in this committee' });
    }
    const cycleNumber = Number(req.body.cycleNumber);
    if (!Number.isInteger(cycleNumber) || cycleNumber < 1 || cycleNumber > committee.memberCount) {
      return res.status(400).json({ error: `Cycle must be between 1 and ${committee.memberCount}` });
    }
    const opensOn = cycleStart(committee, cycleNumber);
    if (new Date() < opensOn) {
      return res.status(400).json({ error: `Cycle ${cycleNumber} opens on ${opensOn.toDateString()}` });
    }
    if (!(Number(req.body.amount) > 0)) {
      return res.status(400).json({ error: 'Amount must be more than 0' });
    }
    const existing = await Payment.find({ committee: req.params.id, member: member._id, cycleNumber });
    const alreadyPaid = existing.reduce((sum, p) => sum + p.amount, 0);
    const owed = committee.amount - alreadyPaid;
    if (owed <= 0) {
      return res.status(400).json({ error: `${member.name} has already paid in full for cycle ${cycleNumber}` });
    }
    if (Number(req.body.amount) > owed) {
      return res.status(400).json({ error: `${member.name} only owes PKR ${owed} for cycle ${cycleNumber}` });
    }
    const payment = await Payment.create({ ...req.body, committee: req.params.id });
    res.status(201).json(payment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id/dashboard', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }

    const cycle = Number(req.query.cycle) || 1;
    const members = await Member.find({ committee: committee._id }).sort('turnNumber');
    const payments = await Payment.find({ committee: committee._id, cycleNumber: cycle });

    const rows = members.map((m) => {
      const paid = payments
        .filter((p) => String(p.member) === String(m._id))
        .reduce((sum, p) => sum + p.amount, 0);
      const status = paid >= committee.amount ? 'paid' : paid > 0 ? 'partial' : 'unpaid';
      return {
        member: m.name,
        turnNumber: m.turnNumber,
        paid,
        owed: Math.max(committee.amount - paid, 0),
        status,
      };
    });

    const payoutMember = members.find((m) => m.turnNumber === cycle);

    res.json({
      committee: committee.name,
      cycle,
      amountPerMember: committee.amount,
      payoutTo: payoutMember ? payoutMember.name : null,
      totalCollected: rows.reduce((sum, r) => sum + r.paid, 0),
      members: rows,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id/members', async (req, res) => {
  try {
    const members = await Member.find({ committee: req.params.id }).sort('turnNumber');
    res.json(members);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id/members/:memberId', async (req, res) => {
  try {
    const member = await Member.findOne({ _id: req.params.memberId, committee: req.params.id });
    if (!member) {
      return res.status(404).json({ error: 'Member not found in this committee' });
    }
    const paymentCount = await Payment.countDocuments({ member: member._id });
    if (paymentCount > 0) {
      return res.status(400).json({ error: `${member.name} has payments recorded, so they can't be removed` });
    }
    await member.deleteOne();
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id/cycles', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    const payments = await Payment.find({ committee: committee._id });
    const target = committee.amount * committee.memberCount;
    const cycles = [];
    for (let n = 1; n <= committee.memberCount; n++) {
      const collected = payments
        .filter((p) => p.cycleNumber === n)
        .reduce((sum, p) => sum + p.amount, 0);
      const start = cycleStart(committee, n);
      cycles.push({ cycle: n, complete: collected >= target, start, started: start <= new Date() });
    }
    res.json(cycles);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/members/:memberId', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
    }
    const member = await Member.findOne({ _id: req.params.memberId, committee: req.params.id });
    if (!member) {
      return res.status(404).json({ error: 'Member not found in this committee' });
    }
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const newTurn = Number(req.body.turnNumber);
    if (!Number.isInteger(newTurn) || newTurn < 1 || newTurn > committee.memberCount) {
      return res.status(400).json({ error: `Turn must be between 1 and ${committee.memberCount}` });
    }

    const oldTurn = member.turnNumber;
    if (newTurn !== oldTurn) {
      const now = new Date();
      if (cycleStart(committee, oldTurn) <= now || cycleStart(committee, newTurn) <= now) {
        return res.status(400).json({ error: "Turns for cycles that have already started can't be changed" });
      }
      const other = await Member.findOne({ committee: req.params.id, turnNumber: newTurn });
      if (other) {
        other.turnNumber = oldTurn;
        await other.save();
      }
      member.turnNumber = newTurn;
    }

    member.name = name;
    member.phone = String(req.body.phone || '').trim();
    await member.save();
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
module.exports = router;