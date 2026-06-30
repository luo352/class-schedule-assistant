export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'assignment' | 'exam' | 'system' | 'sync';
  data?: any;
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  async requestPermission(): Promise<boolean> {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  },

  hasPermission(): boolean {
    if ('Notification' in window) {
      return Notification.permission === 'granted';
    }
    return false;
  },

  showNotification(title: string, body: string, options: NotificationOptions = {}): void {
    if (this.hasPermission()) {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      });
    }
  },

  scheduleNotification(title: string, body: string, delay: number): void {
    setTimeout(() => {
      this.showNotification(title, body);
    }, delay);
  },

  async checkOverdueAssignments(assignments: any[]): Promise<Notification[]> {
    const notifications: Notification[] = [];
    const now = new Date();

    assignments.forEach((assignment) => {
      if (assignment.dueDate && !assignment.completed) {
        const dueDate = new Date(assignment.dueDate);
        const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
          notifications.push({
            id: `assignment-${assignment.id}-overdue`,
            title: '作业逾期提醒',
            body: `「${assignment.title}」已逾期 ${Math.abs(diffDays)} 天，请尽快完成`,
            type: 'assignment',
            data: { assignmentId: assignment.id },
            read: false,
            createdAt: new Date().toISOString()
          });
        } else if (diffDays === 0) {
          notifications.push({
            id: `assignment-${assignment.id}-today`,
            title: '作业截止提醒',
            body: `「${assignment.title}」今天截止，请及时提交`,
            type: 'assignment',
            data: { assignmentId: assignment.id },
            read: false,
            createdAt: new Date().toISOString()
          });
        } else if (diffDays === 1) {
          notifications.push({
            id: `assignment-${assignment.id}-tomorrow`,
            title: '作业即将截止',
            body: `「${assignment.title}」明天截止，请提前完成`,
            type: 'assignment',
            data: { assignmentId: assignment.id },
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    return notifications;
  },

  async checkUpcomingExams(exams: any[]): Promise<Notification[]> {
    const notifications: Notification[] = [];
    const now = new Date();

    exams.forEach((exam) => {
      if (exam.date) {
        const examDate = new Date(exam.date);
        const diffDays = Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 3) {
          notifications.push({
            id: `exam-${exam.id}-3days`,
            title: '考试倒计时',
            body: `「${exam.name}」还有3天，请开始复习`,
            type: 'exam',
            data: { examId: exam.id },
            read: false,
            createdAt: new Date().toISOString()
          });
        } else if (diffDays === 1) {
          notifications.push({
            id: `exam-${exam.id}-1day`,
            title: '考试提醒',
            body: `「${exam.name}」明天进行，请做好准备`,
            type: 'exam',
            data: { examId: exam.id },
            read: false,
            createdAt: new Date().toISOString()
          });
        } else if (diffDays === 0) {
          notifications.push({
            id: `exam-${exam.id}-today`,
            title: '今日考试',
            body: `「${exam.name}」今天进行，加油！`,
            type: 'exam',
            data: { examId: exam.id },
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    return notifications;
  }
};