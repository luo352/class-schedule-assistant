// 课程类型
export interface Course {
  id: string;
  name: string;
  teacher: string;
  classroom: string;
  timeSlots: string[]; // 如 ["周一第1-2节", "周三第3-4节"]
  weeks: number[]; // 如 [1, 2, 3, 4, 5]
  color: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

// 作业类型
export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  content: string;
  deadline: string; // ISO日期字符串
  isCompleted: boolean;
  createdAt: number;
}

// 考试类型
export interface Exam {
  id: string;
  courseId: string;
  title: string;
  examDate: string; // ISO日期字符串
  location: string;
  notes: string;
  createdAt: number;
}

// 应用设置
export interface AppSettings {
  currentWeek: number;
  semesterStartDate: string;
  totalWeeks: number;
}

// LocalStorage 键名
export const STORAGE_KEYS = {
  COURSES: 'classSchedule_courses',
  ASSIGNMENTS: 'classSchedule_assignments',
  EXAMS: 'classSchedule_exams',
  SETTINGS: 'classSchedule_settings'
};

// 节次时间映射类型
export interface TimeSlotInfo {
  start: string;
  end: string;
}

// 周视图网格数据结构
export interface WeekGrid {
  [day: string]: {
    [slot: string]: Course | null;
  };
}

// 课程表单数据
export interface CourseFormData {
  name: string;
  teacher: string;
  classroom: string;
  timeSlots: string[];
  weeks: number[];
  notes: string;
}

// 作业表单数据
export interface AssignmentFormData {
  courseId: string;
  title: string;
  content: string;
  deadline: string;
}

// 考试表单数据
export interface ExamFormData {
  courseId: string;
  title: string;
  examDate: string;
  location: string;
  notes: string;
}

// 收支记录类型
export interface Bill {
  id: number;
  amount: number;
  category: string;
  biz_date: string;
  type: 'income' | 'expense';
  note: string;
  created_at: string;
}

// 收支记录表单数据
export interface BillFormData {
  amount: string;
  category: string;
  biz_date: string;
  type: 'income' | 'expense';
  note: string;
}

// 预算类型
export interface Budget {
  id: number;
  category: string;
  amount: number;
  month: string;
  created_at: string;
}

// 预算表单数据
export interface BudgetFormData {
  category: string;
  amount: string;
  month: string;
}

// 月度统计类型
export interface MonthlyStatistics {
  year: string;
  month: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categoryStats: Array<{
    category: string;
    type: string;
    total: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    type: string;
    total: number;
  }>;
}

// 预算统计类型
export interface BudgetStatistics {
  month: string;
  stats: Array<{
    id: number;
    category: string;
    amount: number;
    month: string;
    created_at: string;
    spent: number;
    remaining: number;
    percentage: number;
  }>;
}

// 筛选条件类型
export interface BillFilter {
  type?: 'income' | 'expense';
  category?: string;
  startDate?: string;
  endDate?: string;
}