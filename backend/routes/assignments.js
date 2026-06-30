const express = require('express');
const router = express.Router();
const dataStore = require('../data/store');

router.get('/', (req, res) => {
  try {
    const assignments = dataStore.getAssignments();
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const assignment = req.body;
    const saved = dataStore.saveAssignment(assignment);
    res.json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const assignment = req.body;
    const updated = dataStore.updateAssignment(id, assignment);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    dataStore.deleteAssignment(id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;