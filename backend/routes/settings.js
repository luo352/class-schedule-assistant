const express = require('express');
const router = express.Router();
const dataStore = require('../data/store');

router.get('/', (req, res) => {
  try {
    const settings = dataStore.getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const settings = req.body;
    const saved = dataStore.saveSettings(settings);
    res.json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;