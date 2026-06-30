const Database = require('better-sqlite3');
const db = new Database('./data/app.db');

const result = db.prepare("SELECT SUM(amount) as total FROM bills WHERE type='expense' AND biz_date LIKE '2026-03-%'").get();

console.log("2026年3月总支出:", result.total);

db.close();