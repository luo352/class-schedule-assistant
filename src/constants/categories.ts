export const INCOME_CATEGORIES = [
  '工资',
  '兼职',
  '奖金',
  '投资收益',
  '其他收入'
];

export const EXPENSE_CATEGORIES = [
  '餐饮',
  '交通',
  '购物',
  '娱乐',
  '居住',
  '教育',
  '医疗',
  '通讯',
  '其他支出'
];

export const ALL_CATEGORIES = [
  ...INCOME_CATEGORIES,
  ...EXPENSE_CATEGORIES
];

export const getCategoriesByType = (type: 'income' | 'expense') => {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
};