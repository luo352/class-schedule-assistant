import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

dayjs.locale('zh-cn');

// 计算当前周次
export function getCurrentWeek(semesterStartDate: string): number {
  const start = dayjs(semesterStartDate);
  const today = dayjs();
  const diffDays = today.diff(start, 'day');
  const currentWeek = Math.floor(diffDays / 7) + 1;
  return Math.max(1, Math.min(currentWeek, 20)); // 假设最多20周
}

// 获取指定周次的日期范围
export function getWeekDateRange(week: number, semesterStartDate: string): { start: string; end: string } {
  const start = dayjs(semesterStartDate);
  const weekStart = start.add((week - 1) * 7, 'day');
  const weekEnd = weekStart.add(6, 'day');
  return {
    start: weekStart.format('YYYY-MM-DD'),
    end: weekEnd.format('YYYY-MM-DD')
  };
}

// 计算距离考试的天数
export function getDaysUntilExam(examDate: string): number {
  const exam = dayjs(examDate);
  const today = dayjs();
  return exam.diff(today, 'day');
}

// 检查作业是否逾期
export function isAssignmentOverdue(deadline: string): boolean {
  const deadlineDate = dayjs(deadline);
  const today = dayjs();
  return today.isAfter(deadlineDate);
}

// 格式化日期
export function formatDate(date: string, format: string = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format);
}

// 格式化相对时间（如 "3天后"）
export function formatRelativeTime(date: string): string {
  const targetDate = dayjs(date);
  const today = dayjs();
  const diffDays = targetDate.diff(today, 'day');

  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '明天';
  if (diffDays === -1) return '昨天';
  if (diffDays > 0) return `${diffDays}天后`;
  return `${Math.abs(diffDays)}天前`;
}

// 获取日期是星期几
export function getDayOfWeek(date: string): string {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return days[dayjs(date).day()];
}