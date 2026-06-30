const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, '../../..', 'backend', 'data', 'app.db');
const db = new Database(DB_PATH);

const expenseKeywords = {
  '餐饮': ['吃', '饭', '餐饮', '食堂', '外卖', '买菜'],
  '交通': ['交通', '公交', '地铁', '打车', '骑车', '滴滴', '共享单车', '高铁', '火车', '机票'],
  '服饰': ['衣服', '鞋', '包', '化妆品', '护肤'],
  '娱乐': ['电影', '唱歌', '游戏', '旅游', '娱乐', 'KTV', '健身房', '演出', '门票'],
  '通讯数码': ['手机', '话费', '宽带', '电器', '数码', '电脑'],
  '学习': ['书本', '课程', '培训', '会员', '订阅', '书籍'],
  '医疗': ['药', '医院', '门诊', '体检', '看病'],
  '生活': ['房租', '水电', '物业', '日用品', '超市'],
};

const incomeKeywords = {
  '工资收入': ['工资', '奖金', '兼职', '外快', '理财收益', '月薪', '薪水'],
  '其他收入': ['红包', '礼金', '退款', '补贴', '收到'],
};

const chineseNumbers = {
  '零': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9,
  '十': 10, '百': 100, '千': 1000, '万': 10000
};

function parseChineseNumber(text) {
  let result = 0;
  let temp = 0;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (chineseNumbers[char] !== undefined) {
      const num = chineseNumbers[char];
      if (num >= 10) {
        if (temp === 0) temp = 1;
        result += temp * num;
        temp = 0;
      } else {
        temp = temp * 10 + num;
      }
    }
  }
  
  result += temp;
  return result > 0 ? result : null;
}

function extractAmount(text) {
  const match = text.match(/(\d+(?:\.\d+)?)\s*(元|块|钱)/);
  if (match) {
    return parseFloat(match[1]);
  }
  
  const numWithoutUnit = text.match(/(?:花了|花|付了|支付|充值|收入|赚了|收到|工资|奖金)\s*(\d+(?:\.\d+)?)/);
  if (numWithoutUnit && numWithoutUnit[1]) {
    return parseFloat(numWithoutUnit[1]);
  }
  
  const chineseMatch = text.match(/(零|一|二|三|四|五|六|七|八|九|十|百|千|万)+(元|块|钱)/);
  if (chineseMatch) {
    const numPart = chineseMatch[1];
    const parsed = parseChineseNumber(numPart);
    if (parsed !== null && parsed > 0) {
      return parsed;
    }
  }
  
  const chineseWithoutUnit = text.match(/(?:花了|花|付了|支付|充值|收入|赚了|收到|工资|奖金)\s*(零|一|二|三|四|五|六|七|八|九|十|百|千|万)+/);
  if (chineseWithoutUnit && chineseWithoutUnit[1]) {
    const numPart = chineseWithoutUnit[1];
    const parsed = parseChineseNumber(numPart);
    if (parsed !== null && parsed > 1) {
      return parsed;
    }
  }
  
  return null;
}

function extractDate(text) {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  
  if (text.includes('昨天') || text.includes('昨日')) {
    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  
  if (text.includes('前天')) {
    const d = new Date(today);
    d.setDate(d.getDate() - 2);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  
  const dateMatch = text.match(/(\d{4})[\-\/年](\d{1,2})[\-\/月](\d{1,2})日?/);
  if (dateMatch) {
    return `${dateMatch[1]}-${String(dateMatch[2]).padStart(2, '0')}-${String(dateMatch[3]).padStart(2, '0')}`;
  }
  
  const monthDayMatch = text.match(/(\d{1,2})月(\d{1,2})日?/);
  if (monthDayMatch) {
    return `${year}-${String(monthDayMatch[1]).padStart(2, '0')}-${String(monthDayMatch[2]).padStart(2, '0')}`;
  }
  
  return `${year}-${month}-${day}`;
}

function determineType(text) {
  const expenseWords = ['花', '买', '消费', '支付', '充值', '学费'];
  for (const word of expenseWords) {
    if (text.includes(word)) {
      return 'expense';
    }
  }
  
  const incomeWords = ['工资', '奖金', '收入', '赚了', '退款', '红包', '收到', '兼职', '补贴'];
  for (const word of incomeWords) {
    if (text.includes(word)) {
      return 'income';
    }
  }
  
  return 'expense';
}

function determineCategory(text, type) {
  if (type === 'income') {
    for (const [category, keywords] of Object.entries(incomeKeywords)) {
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          return category;
        }
      }
    }
    return '其他收入';
  } else {
    for (const [category, keywords] of Object.entries(expenseKeywords)) {
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          return category;
        }
      }
    }
    return '其他';
  }
}

function parseBill(text) {
  const amount = extractAmount(text);
  if (amount === null) {
    return { success: false, error: '抱歉，我没有理解到金额信息，请重新描述，例如：今天花了45块' };
  }
  
  const date = extractDate(text);
  const type = determineType(text);
  const category = determineCategory(text, type);
  const note = text.replace(/(\d+(?:\.\d+)?)\s*(元|块|钱)/g, '').trim().substring(0, 100);
  
  return {
    success: true,
    data: {
      amount,
      category,
      biz_date: date,
      type,
      note: note || '无备注'
    }
  };
}

function writeBill(data) {
  const stmt = db.prepare(`
    INSERT INTO bills (amount, category, biz_date, type, note, created_at)
    VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))
  `);
  
  const result = stmt.run(data.amount, data.category, data.biz_date, data.type, data.note);
  
  return result.changes > 0;
}

function main() {
  const input = process.argv[2];
  if (!input) {
    console.log('请输入账单描述，例如：今天中午在食堂花了45块');
    process.exit(1);
  }
  
  const parsed = parseBill(input);
  
  if (!parsed.success) {
    console.log(parsed.error);
    process.exit(1);
  }
  
  const success = writeBill(parsed.data);
  
  if (success) {
    const typeText = parsed.data.type === 'expense' ? '支出' : '收入';
    console.log(`✅ 录入成功！`);
    console.log(`💰 类型：${typeText}`);
    console.log(`💵 金额：¥${parsed.data.amount.toFixed(2)}`);
    console.log(`📂 分类：${parsed.data.category}`);
    console.log(`📅 日期：${parsed.data.biz_date}`);
    console.log(`📝 备注：${parsed.data.note}`);
  } else {
    console.log('写入失败，建议稍后重试');
    process.exit(1);
  }
  
  db.close();
}

if (require.main === module) {
  main();
}

module.exports = { parseBill, writeBill, extractAmount, extractDate, determineType, determineCategory };