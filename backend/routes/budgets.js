const express = require('express');
const router = express.Router();
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, '../data', 'app.db');
const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    month TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

router.get('/', (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const budgets = db.prepare(
      'SELECT * FROM budgets WHERE month = ? ORDER BY category'
    ).all(month);
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/statistics', (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    
    const budgets = db.prepare(
      'SELECT * FROM budgets WHERE month = ?'
    ).all(month);
    
    const expenseStats = db.prepare(
      "SELECT category, SUM(amount) as spent FROM bills WHERE type = 'expense' AND biz_date LIKE ? GROUP BY category"
    ).all(`${month}-%`);
    
    const stats = budgets.map(budget => {
      const expense = expenseStats.find(e => e.category === budget.category);
      return {
        ...budget,
        spent: expense ? expense.spent : 0,
        remaining: budget.amount - (expense ? expense.spent : 0),
        percentage: budget.amount > 0 ? ((expense ? expense.spent : 0) / budget.amount) * 100 : 0
      };
    });
    
    res.json({ month, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { category, amount, month } = req.body;
    
    if (!category || !amount || !month) {
      return res.status(400).json({ error: '缺少必要参数' });
    }
    
    const existing = db.prepare(
      'SELECT * FROM budgets WHERE category = ? AND month = ?'
    ).get(category, month);
    
    if (existing) {
      const updateStmt = db.prepare(
        'UPDATE budgets SET amount = ? WHERE id = ?'
      );
      updateStmt.run(amount, existing.id);
      const updated = db.prepare('SELECT * FROM budgets WHERE id = ?').get(existing.id);
      return res.json(updated);
    }
    
    const insertStmt = db.prepare(
      'INSERT INTO budgets (category, amount, month, created_at) VALUES (?, ?, ?, ?)'
    );
    
    const result = insertStmt.run(category, amount, month, new Date().toISOString());
    const newBudget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newBudget);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { category, amount, month } = req.body;
    
    const updateStmt = db.prepare(
      'UPDATE budgets SET category = ?, amount = ?, month = ? WHERE id = ?'
    );
    
    const result = updateStmt.run(category, amount, month, id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: '预算不存在' });
    }
    
    const updatedBudget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(id);
    res.json(updatedBudget);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const deleteStmt = db.prepare('DELETE FROM budgets WHERE id = ?');
    const result = deleteStmt.run(id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: '预算不存在' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;