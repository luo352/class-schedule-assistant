const express = require('express');
const router = express.Router();
const dataStore = require('../data/store');

router.get('/', (req, res) => {
  try {
    const courses = dataStore.getCourses();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const course = req.body;
    const saved = dataStore.saveCourse(course);
    res.json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const course = req.body;
    const updated = dataStore.updateCourse(id, course);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    dataStore.deleteCourse(id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;