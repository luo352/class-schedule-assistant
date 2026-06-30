import React, { useMemo } from 'react';
import { useExamStore } from '@/store/examStore';
import { Card } from './common/Card';
import { getDaysUntilExam, formatDate } from '@/utils/dateUtils';
import { Calendar } from 'lucide-react';

export const ExamCountdown: React.FC = () => {
  const { exams } = useExamStore();

  const nearestExam = useMemo(() => {
    const upcomingExams = exams
      .filter(exam => getDaysUntilExam(exam.examDate) > 0)
      .sort((a, b) => getDaysUntilExam(a.examDate) - getDaysUntilExam(b.examDate));

    return upcomingExams[0];
  }, [exams]);

  if (!nearestExam) {
    return null;
  }

  const daysLeft = getDaysUntilExam(nearestExam.examDate);

  return (
    <Card className="mb-4 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200">
      <div className="flex items-center gap-4">
        <Calendar className="text-red-500" size={32} />
        <div className="flex-1">
          <h3 className="font-semibold text-red-600">考试倒计时</h3>
          <p className="text-sm text-gray-700">{nearestExam.title}</p>
          <p className="text-xs text-gray-500 mt-1">
            考试日期: {formatDate(nearestExam.examDate)}
          </p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-red-500">{daysLeft}</div>
          <div className="text-sm text-gray-600">天</div>
        </div>
      </div>
    </Card>
  );
};