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

module.exports = router;