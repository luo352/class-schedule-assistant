const Database = require('better-sqlite3');
const db = new Database('./data/app.db');

const count = db.prepare('SELECT COUNT(*) as total FROM bills').get();
const expenseTotal = db.prepare("SELECT SUM(amount) as total FROM bills WHERE type = 'expense'").get();
const incomeTotal = db.prepare("SELECT SUM(amount) as total FROM bills WHERE type = 'income'").get();
const sample = db.prepare('SELECT * FROM bills LIMIT 5').all();

console.log('=== 数据库验证结果 ===');
console.log('记录总数:', count.total);
console.log('总支出:', expenseTotal.total);
console.log('总收入:', incomeTotal.total);
console.log('结余:', incomeTotal.total - expenseTotal.total);
console.log('\n前5条记录:');
console.log(JSON.stringify(sample, null, 2));

db.close();