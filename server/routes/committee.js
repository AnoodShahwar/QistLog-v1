const express = require('express');
const Committee = require('../models/Committee');
const Member = require('../models/Member');
const Payment = require('../models/Payment');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const committee = await Committee.create(req.body);
    res.status(201).json(committee);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
router.get('/', async (req, res) => {
  try {
    const committees = await Committee.find();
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
router.post('/:id/members', async (req, res) => {
  try {
    const committee = await Committee.findById(req.params.id);
    if (!committee) {
      return res.status(404).json({ error: 'Committee not found' });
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
module.exports = router;