import React, { useMemo, memo } from 'react';
import { Course } from '@/types';
import { WEEK_DAYS, TIME_SLOTS, parseTimeSlot } from '@/constants/timeSlots';
import { CourseCard } from './CourseCard';

interface WeekGridProps {
  courses: Course[];
  currentWeek: number;
}

export const WeekGrid: React.FC<WeekGridProps> = memo(({ courses, currentWeek }) => {
  const weekCourses = useMemo(() => {
    return courses.filter(course => course.weeks.includes(currentWeek));
  }, [courses, currentWeek]);

  const gridData = useMemo(() => {
    const grid: Record<string, Record<string, Course | null>> = {};

    WEEK_DAYS.forEach(day => {
      grid[day] = {};
      TIME_SLOTS.forEach(slot => {
        grid[day][slot] = null;
      });
    });

    weekCourses.forEach(course => {
      course.timeSlots.forEach(timeSlot => {
        const parsed = parseTimeSlot(timeSlot);
        if (parsed) {
          grid[parsed.day][parsed.slot] = course;
        }
      });
    });

    return grid;
  }, [weekCourses]);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="grid grid-cols-8 gap-1">
        <div className="bg-gray-100 p-2 font-medium text-sm text-center">
          节次
        </div>
        {WEEK_DAYS.map(day => (
          <div key={day} className="bg-gray-100 p-2 font-medium text-sm text-center">
            {day}
          </div>
        ))}

        {TIME_SLOTS.map(slot => (
          <React.Fragment key={slot}>
            <div className="bg-gray-50 p-2 text-xs text-center font-medium">
              {slot}
            </div>
            {WEEK_DAYS.map(day => (
              <div key={`${day}-${slot}`} className="p-1 min-h-[80px]">
                {gridData[day][slot] && (
                  <CourseCard course={gridData[day][slot]!} compact />
                )}
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
});

WeekGrid.displayName = 'WeekGrid';