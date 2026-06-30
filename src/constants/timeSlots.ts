import { TimeSlotInfo } from '@/types';

// 节次时间映射
export const TIME_SLOT_MAP: Record<string, TimeSlotInfo> = {
  '第1-2节': { start: '08:00', end: '09:40' },
  '第3-4节': { start: '10:00', end: '11:40' },
  '第5-6节': { start: '14:00', end: '15:40' },
  '第7-8节': { start: '16:00', end: '17:40' },
  '第9-10节': { start: '19:00', end: '20:40' },
};

// 所有节次列表
export const TIME_SLOTS = Object.keys(TIME_SLOT_MAP);

// 星期列表
export const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

// 生成所有可能的时间槽组合（如 "周一第1-2节"）
export function generateAllTimeSlots(): string[] {
  const slots: string[] = [];
  WEEK_DAYS.forEach(day => {
    TIME_SLOTS.forEach(slot => {
      slots.push(`${day}${slot}`);
    });
  });
  return slots;
}

// 解析时间槽字符串（如 "周一第1-2节"）
export function parseTimeSlot(timeSlot: string): { day: string; slot: string } | null {
  const match = timeSlot.match(/^(周[一二三四五六日])(第\d+-\d+节)$/);
  if (match) {
    return { day: match[1], slot: match[2] };
  }
  return null;
}

// 获取节次的时间范围
export function getSlotTimeRange(slot: string): TimeSlotInfo | null {
  return TIME_SLOT_MAP[slot] || null;
}