const express = require('express');
const { encrypt, decrypt } = require('../utils/encryption');
const router = express.Router();
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../data/class_schedule.db');
const db = new Database(dbPath);

db.prepare(`
  CREATE TABLE IF NOT EXISTS user_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    data_type TEXT NOT NULL,
    encrypted_data TEXT NOT NULL,
    iv TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    sync_time TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, data_type)
  )
`).run();

router.post('/upload', (req, res) => {
  try {
    const { userId } = req.user;
    const { data_type, data, version = 0 } = req.body;

    if (!data_type || !data) {
      return res.status(400).json({ error: 'data_type and data are required' });
    }

    const existingRecord = db.prepare(
      'SELECT version FROM user_data WHERE user_id = ? AND data_type = ?'
    ).get(userId, data_type);

    let newVersion = 1;
    if (existingRecord) {
      newVersion = Math.max(existingRecord.version + 1, version + 1);
    }

    const encrypted = encrypt(data);

    db.prepare(`
      INSERT OR REPLACE INTO user_data (user_id, data_type, encrypted_data, iv, version, sync_time)
      VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(userId, data_type, encrypted.ciphertext, encrypted.iv, newVersion);

    res.status(200).json({
      message: 'Data uploaded successfully',
      sync_time: new Date().toISOString(),
      version: newVersion
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/download', (req, res) => {
  try {
    const { userId } = req.user;
    const { data_type } = req.query;

    if (!data_type) {
      return res.status(400).json({ error: 'data_type is required' });
    }

    const record = db.prepare(
      'SELECT encrypted_data, iv, version, sync_time FROM user_data WHERE user_id = ? AND data_type = ?'
    ).get(userId, data_type);

    if (!record) {
      return res.status(404).json({ error: 'Data not found' });
    }

    const decryptedData = decrypt({
      iv: record.iv,
      ciphertext: record.encrypted_data
    });

    if (!decryptedData) {
      return res.status(500).json({ error: 'Failed to decrypt data' });
    }

    res.status(200).json({
      data: decryptedData,
      sync_time: record.sync_time,
      version: record.version
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/backup', (req, res) => {
  try {
    const { userId } = req.user;
    const { data } = req.body;

    if (!data) {
      return res.status(400).json({ error: 'data is required' });
    }

    const encrypted = encrypt(data);

    db.prepare(`
      INSERT OR REPLACE INTO user_data (user_id, data_type, encrypted_data, iv, sync_time)
      VALUES (?, 'backup', ?, ?, CURRENT_TIMESTAMP)
    `).run(userId, encrypted.ciphertext, encrypted.iv);

    res.status(200).json({
      message: 'Backup successful',
      backup_time: new Date().toISOString()
    });
  } catch (error) {
    console.error('Backup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/restore', (req, res) => {
  try {
    const { userId } = req.user;

    const record = db.prepare(
      'SELECT encrypted_data, iv, sync_time FROM user_data WHERE user_id = ? AND data_type = ?'
    ).get(userId, 'backup');

    if (!record) {
      return res.status(404).json({ error: 'Backup not found' });
    }

    const decryptedData = decrypt({
      iv: record.iv,
      ciphertext: record.encrypted_data
    });

    if (!decryptedData) {
      return res.status(500).json({ error: 'Failed to decrypt backup' });
    }

    res.status(200).json({
      message: 'Restore successful',
      data: decryptedData,
      backup_time: record.sync_time
    });
  } catch (error) {
    console.error('Restore error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/status', (req, res) => {
  try {
    const { userId } = req.user;

    const records = db.prepare(
      'SELECT data_type, version, sync_time FROM user_data WHERE user_id = ?'
    ).all(userId);

    res.status(200).json({
      sync_status: records,
      total_count: records.length
    });
  } catch (error) {
    console.error('Status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;