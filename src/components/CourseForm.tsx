import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CourseFormData } from '@/types';
import { useCourseStore } from '@/store/courseStore';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { generateAllTimeSlots } from '@/constants/timeSlots';

interface CourseFormProps {
  initialData?: CourseFormData;
  courseId?: string;
  isEdit?: boolean;
}

export const CourseForm: React.FC<CourseFormProps> = ({
  initialData,
  courseId,
  isEdit = false
}) => {
  const navigate = useNavigate();
  const { addCourse, updateCourse } = useCourseStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<CourseFormData>(
    initialData || {
      name: '',
      teacher: '',
      classroom: '',
      timeSlots: [],
      weeks: [],
      notes: '',
    }
  );

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = '课程名称不能为空';
    }
    if (!formData.teacher.trim()) {
      newErrors.teacher = '教师姓名不能为空';
    }
    if (!formData.classroom.trim()) {
      newErrors.classroom = '教室不能为空';
    }
    if (formData.timeSlots.length === 0) {
      newErrors.timeSlots = '请至少选择一个上课时间';
    }
    if (formData.weeks.length === 0) {
      newErrors.weeks = '请至少选择一个上课周次';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    if (isEdit && courseId) {
      updateCourse(courseId, formData);
    } else {
      addCourse(formData);
    }

    navigate('/');
  };

  const handleTimeSlotChange = (slot: string) => {
    const updatedSlots = formData.timeSlots.includes(slot)
      ? formData.timeSlots.filter(s => s !== slot)
      : [...formData.timeSlots, slot];
    setFormData({ ...formData, timeSlots: updatedSlots });
  };

  const handleWeekChange = (week: number) => {
    const updatedWeeks = formData.weeks.includes(week)
      ? formData.weeks.filter(w => w !== week)
      : [...formData.weeks, week];
    setFormData({ ...formData, weeks: updatedWeeks });
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            课程名称 *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="例如:高等数学"
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            授课教师 *
          </label>
          <input
            type="text"
            value={formData.teacher}
            onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="例如:张老师"
          />
          {errors.teacher && (
            <p className="text-red-500 text-xs mt-1">{errors.teacher}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            上课教室 *
          </label>
          <input
            type="text"
            value={formData.classroom}
            onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="例如:A101"
          />
          {errors.classroom && (
            <p className="text-red-500 text-xs mt-1">{errors.classroom}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            上课节次 * (请选择)
          </label>
          <div className="grid grid-cols-5 gap-2">
            {generateAllTimeSlots().map(slot => (
              <button
                key={slot}
                type="button"
                onClick={() => handleTimeSlotChange(slot)}
                className={`px-2 py-1 text-xs rounded border transition-colors ${
                  formData.timeSlots.includes(slot)
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-primary'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
          {errors.timeSlots && (
            <p className="text-red-500 text-xs mt-1">{errors.timeSlots}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            上课周次 * (请选择)
          </label>
          <div className="grid grid-cols-10 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(week => (
              <button
                key={week}
                type="button"
                onClick={() => handleWeekChange(week)}
                className={`px-2 py-1 text-xs rounded border transition-colors ${
                  formData.weeks.includes(week)
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-primary'
                }`}
              >
                {week}
              </button>
            ))}
          </div>
          {errors.weeks && (
            <p className="text-red-500 text-xs mt-1">{errors.weeks}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            备注
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            rows={3}
            placeholder="课程备注信息"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit">
            {isEdit ? '保存修改' : '添加课程'}
          </Button>
          <Button variant="ghost" onClick={() => navigate('/')}>
            取消
          </Button>
        </div>
      </form>
    </Card>
  );
};