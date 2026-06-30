const express = require('express');
const router = express.Router();
const dataStore = require('../data/store');

router.get('/', (req, res) => {
  try {
    const exams = dataStore.getExams();
    res.json(exams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const exam = req.body;
    const saved = dataStore.saveExam(exam);
    res.json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const exam = req.body;
    const updated = dataStore.updateExam(id, exam);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    dataStore.deleteExam(id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;