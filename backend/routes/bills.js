const express = require('express');
const router = express.Router();
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, '../data', 'app.db');
const db = new Database(DB_PATH);

const statsCache = new Map();
const CACHE_TTL = 60000;

function getCacheKey(query, params) {
  return JSON.stringify({ query, params });
}

router.get('/', (req, res) => {
  try {
    let query = 'SELECT * FROM bills ORDER BY biz_date DESC, created_at DESC';
    const params = [];

    if (req.query.type) {
      query += ' AND type = ?';
      params.push(req.query.type);
    }
    if (req.query.category) {
      query += ' AND category = ?';
      params.push(req.query.category);
    }
    if (req.query.startDate) {
      query += ' AND biz_date >= ?';
      params.push(req.query.startDate);
    }
    if (req.query.endDate) {
      query += ' AND biz_date <= ?';
      params.push(req.query.endDate);
    }

    const bills = db.prepare(query).all(...params);
    res.json(bills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/statistics', (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const month = req.query.month || (new Date().getMonth() + 1).toString().padStart(2, '0');
    
    const cacheKey = getCacheKey('statistics', { year, month });
    const cached = statsCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      res.json(cached.data);
      return;
    }
    
    const datePattern = `${year}-${month}`;
    
    const totalIncome = db.prepare(
      "SELECT SUM(amount) as total FROM bills WHERE type = 'income' AND biz_date LIKE ?"
    ).get(`${datePattern}-%`);
    
    const totalExpense = db.prepare(
      "SELECT SUM(amount) as total FROM bills WHERE type = 'expense' AND biz_date LIKE ?"
    ).get(`${datePattern}-%`);
    
    const categoryStats = db.prepare(
      "SELECT category, type, SUM(amount) as total FROM bills WHERE biz_date LIKE ? GROUP BY category, type"
    ).all(`${datePattern}-%`);
    
    const monthlyTrend = db.prepare(
      "SELECT strftime('%Y-%m', biz_date) as month, type, SUM(amount) as total FROM bills GROUP BY month, type ORDER BY month"
    ).all();

    const result = {
      year,
      month,
      totalIncome: totalIncome.total || 0,
      totalExpense: totalExpense.total || 0,
      balance: (totalIncome.total || 0) - (totalExpense.total || 0),
      categoryStats,
      monthlyTrend
    };
    
    statsCache.set(cacheKey, { data: result, timestamp: Date.now() });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { amount, category, biz_date, type, note } = req.body;
    
    if (!amount || !category || !biz_date || !type) {
      return res.status(400).json({ error: '缺少必要参数' });
    }
    
    const validTypes = ['income', 'expense'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: '无效的类型值' });
    }
    
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: '金额必须为正数' });
    }
    
    const insertStmt = db.prepare(
      'INSERT INTO bills (amount, category, biz_date, type, note, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    
    const result = insertStmt.run(amount, category, biz_date, type, note || '', new Date().toISOString());
    
    statsCache.clear();
    
    const newBill = db.prepare('SELECT * FROM bills WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newBill);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { amount, category, biz_date, type, note } = req.body;
    
    if (!amount || !category || !biz_date || !type) {
      return res.status(400).json({ error: '缺少必要参数' });
    }
    
    const validTypes = ['income', 'expense'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: '无效的类型值' });
    }
    
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: '金额必须为正数' });
    }
    
    const updateStmt = db.prepare(
      'UPDATE bills SET amount = ?, category = ?, biz_date = ?, type = ?, note = ? WHERE id = ?'
    );
    
    const result = updateStmt.run(amount, category, biz_date, type, note || '', id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }
    
    statsCache.clear();
    
    const updatedBill = db.prepare('SELECT * FROM bills WHERE id = ?').get(id);
    res.json(updatedBill);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const deleteStmt = db.prepare('DELETE FROM bills WHERE id = ?');
    const result = deleteStmt.run(id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }
    
    statsCache.clear();
    
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;