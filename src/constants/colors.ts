// 课程颜色列表 - 柔和的色彩方案
export const COURSE_COLORS = [
  '#60A5FA', // 天蓝
  '#34D399', // 薄荷绿
  '#F472B6', // 淡紫
  '#FB923C', // 珊瑚橙
  '#A78BFA', // 淡紫罗兰
  '#FCD34D', // 柔黄
  '#4ADE80', // 翠绿
  '#F87171', // 柔红
  '#818CF8', // 靛蓝
  '#2DD4BF', // 青色
  '#C084FC', // 紫粉
  '#FB7185', // 玫瑰红
  '#38BDF8', // 天空蓝
  '#4DB6AC', // 青绿
  '#FF8A65', // 柔橙红
];

// 根据课程名称哈希值选择颜色
export function getCourseColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % COURSE_COLORS.length;
  return COURSE_COLORS[index];
}

// 获取未使用的颜色
export function getUnusedColor(usedColors: string[]): string {
  const availableColors = COURSE_COLORS.filter(color => !usedColors.includes(color));
  if (availableColors.length > 0) {
    return availableColors[0];
  }
  // 如果所有颜色都用过了，随机返回一个
  return COURSE_COLORS[Math.floor(Math.random() * COURSE_COLORS.length)];
}