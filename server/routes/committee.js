const express = require('express');
const Committee = require('../models/Committee');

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
module.exports = router;