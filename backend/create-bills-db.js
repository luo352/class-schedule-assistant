const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'data', 'app.db');

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    biz_date TEXT NOT NULL,
    type TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL
  );
`);

const billsData = [
  [1, 45.5, '餐饮', '2026-03-01', 'expense', '公司楼下快餐', '2026-03-01 12:30:00'],
  [2, 12.0, '交通', '2026-03-01', 'expense', '地铁上班', '2026-03-01 08:15:00'],
  [3, 128.0, '购物', '2026-03-01', 'expense', '超市日用品', '2026-03-01 19:20:00'],
  [4, 8.5, '餐饮', '2026-03-02', 'expense', '早餐包子', '2026-03-02 07:50:00'],
  [5, 56.0, '交通', '2026-03-02', 'expense', '打车回家', '2026-03-02 18:10:00'],
  [6, 35.0, '娱乐', '2026-03-02', 'expense', '电影票', '2026-03-02 21:00:00'],
  [7, 2200.0, '工资', '2026-03-05', 'income', '3月工资', '2026-03-05 09:00:00'],
  [8, 67.8, '餐饮', '2026-03-05', 'expense', '朋友聚餐', '2026-03-05 19:30:00'],
  [9, 199.0, '购物', '2026-03-06', 'expense', '网购书籍', '2026-03-06 15:00:00'],
  [10, 45.0, '餐饮', '2026-03-07', 'expense', '工作午餐', '2026-03-07 12:00:00'],
  [11, 30.0, '交通', '2026-03-08', 'expense', '共享单车月卡', '2026-03-08 10:00:00'],
  [12, 88.0, '娱乐', '2026-03-10', 'expense', '健身房月卡', '2026-03-10 20:00:00'],
  [13, 15.0, '餐饮', '2026-03-10', 'expense', '奶茶零食', '2026-03-10 14:00:00'],
  [14, 500.0, '居住', '2026-03-12', 'expense', '房租押金', '2026-03-12 11:00:00'],
  [15, 38.0, '餐饮', '2026-03-14', 'expense', '请客户吃饭', '2026-03-14 12:30:00'],
  [16, 200.0, '兼职', '2026-03-15', 'income', '周末家教', '2026-03-15 17:00:00'],
  [17, 22.5, '交通', '2026-03-16', 'expense', '打车开会', '2026-03-16 09:00:00'],
  [18, 150.0, '教育', '2026-03-18', 'expense', '线上课程', '2026-03-18 20:00:00'],
  [19, 63.0, '购物', '2026-03-19', 'expense', '超市食品', '2026-03-19 18:30:00'],
  [20, 28.0, '餐饮', '2026-03-20', 'expense', '外卖午餐', '2026-03-20 12:00:00'],
  [21, 42.0, '餐饮', '2026-03-21', 'expense', '朋友聚会', '2026-03-21 19:00:00'],
  [22, 5000.0, '工资', '2026-03-25', 'income', '季度奖金', '2026-03-25 10:00:00'],
  [23, 180.0, '医疗', '2026-03-26', 'expense', '体检费用', '2026-03-26 09:00:00'],
  [24, 55.0, '交通', '2026-03-27', 'expense', '打车+地铁', '2026-03-27 08:30:00'],
  [25, 89.0, '娱乐', '2026-03-28', 'expense', 'KTV聚会', '2026-03-28 21:00:00'],
  [26, 36.0, '餐饮', '2026-03-28', 'expense', '周末早午餐', '2026-03-28 11:00:00'],
  [27, 120.0, '购物', '2026-03-29', 'expense', '换季衣服', '2026-03-29 16:00:00'],
  [28, 25.0, '交通', '2026-03-30', 'expense', '滴滴打车', '2026-03-30 18:00:00'],
  [29, 68.0, '餐饮', '2026-03-31', 'expense', '月底聚餐', '2026-03-31 19:30:00'],
  [30, 300.0, '其他收入', '2026-03-31', 'income', '退款到账', '2026-03-31 14:00:00']
];

const insertStmt = db.prepare(`
  INSERT INTO bills (id, amount, category, biz_date, type, note, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

db.transaction(() => {
  for (const row of billsData) {
    insertStmt.run(row);
  }
})();

const count = db.prepare('SELECT COUNT(*) as total FROM bills').get();
console.log(`数据库创建成功！共导入 ${count.total} 条记录`);

const expenseTotal = db.prepare("SELECT SUM(amount) as total FROM bills WHERE type = 'expense'").get();
const incomeTotal = db.prepare("SELECT SUM(amount) as total FROM bills WHERE type = 'income'").get();
console.log(`总支出: ¥${expenseTotal.total.toFixed(2)}`);
console.log(`总收入: ¥${incomeTotal.total.toFixed(2)}`);
console.log(`结余: ¥${(incomeTotal.total - expenseTotal.total).toFixed(2)}`);

db.close();

console.log(`数据库文件: ${DB_PATH}`);