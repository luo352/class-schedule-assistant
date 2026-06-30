import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Course } from '@/types';
import { getLighterColor } from '@/utils/colorUtils';

interface CourseCardProps {
  course: Course;
  compact?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = memo(({ course, compact = false }) => {
  const navigate = useNavigate();
  const lightBg = getLighterColor(course.color, 0.7);

  const handleClick = () => {
    navigate(`/course/${course.id}`);
  };

  if (compact) {
    return (
      <div
        className="p-2 rounded-md cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg"
        style={{ backgroundColor: lightBg, borderColor: course.color }}
        onClick={handleClick}
      >
        <h3 className="font-medium text-sm truncate">{course.name}</h3>
        <p className="text-xs text-gray-600 truncate">{course.teacher}</p>
      </div>
    );
  }

  return (
    <div
      className="p-4 rounded-lg cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg border-2"
      style={{ backgroundColor: lightBg, borderColor: course.color }}
      onClick={handleClick}
    >
      <h3 className="font-semibold text-base mb-2">{course.name}</h3>
      <p className="text-sm text-gray-600 mb-1">教师: {course.teacher}</p>
      <p className="text-sm text-gray-600 mb-1">教室: {course.classroom}</p>
      <p className="text-xs text-gray-500">
        {course.timeSlots.slice(0, 2).join(', ')}
        {course.timeSlots.length > 2 && '...'}
      </p>
    </div>
  );
});

CourseCard.displayName = 'CourseCard';