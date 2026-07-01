import { describe, it, expect, beforeEach } from 'vitest';
import { useCourseStore } from '../store/courseStore';
import { STORAGE_KEYS } from '../types';

describe('CourseStore', () => {
  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEYS.COURSES);
    useCourseStore.setState({ courses: [] });
  });

  it('should add a course', async () => {
    const { addCourse } = useCourseStore.getState();
    
    await addCourse({
      name: '高等数学',
      teacher: '张老师',
      classroom: 'A101',
      timeSlots: ['周一第1-2节'],
      weeks: [1, 2, 3, 4, 5],
      notes: '',
    });

    const state = useCourseStore.getState();
    expect(state.courses.length).toBe(1);
    expect(state.courses[0].name).toBe('高等数学');
    expect(state.courses[0].teacher).toBe('张老师');
    expect(state.courses[0].classroom).toBe('A101');
  });

  it('should update a course', async () => {
    const { addCourse, updateCourse } = useCourseStore.getState();
    
    await addCourse({
      name: '高等数学',
      teacher: '张老师',
      classroom: 'A101',
      timeSlots: ['周一第1-2节'],
      weeks: [1, 2, 3, 4, 5],
      notes: '',
    });

    const id = useCourseStore.getState().courses[0].id;
    
    await updateCourse(id, {
      name: '高等数学（下）',
      teacher: '李老师',
      classroom: 'B202',
      timeSlots: ['周二第3-4节'],
      weeks: [6, 7, 8, 9, 10],
      notes: '进阶课程',
    });

    const course = useCourseStore.getState().getCourseById(id);
    expect(course?.name).toBe('高等数学（下）');
    expect(course?.teacher).toBe('李老师');
    expect(course?.classroom).toBe('B202');
  });

  it('should delete a course', async () => {
    const { addCourse, deleteCourse } = useCourseStore.getState();
    
    await addCourse({
      name: '高等数学',
      teacher: '张老师',
      classroom: 'A101',
      timeSlots: ['周一第1-2节'],
      weeks: [1, 2, 3, 4, 5],
      notes: '',
    });

    const id = useCourseStore.getState().courses[0].id;
    
    await deleteCourse(id);

    expect(useCourseStore.getState().courses.length).toBe(0);
  });

  it('should set courses from array', () => {
    const { setCourses } = useCourseStore.getState();
    
    const mockCourses = [
      {
        id: '1',
        name: '课程1',
        teacher: '老师1',
        classroom: '教室1',
        timeSlots: ['周一第1-2节'],
        weeks: [1, 2, 3, 4, 5],
        color: '#FF6B6B',
        notes: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        id: '2',
        name: '课程2',
        teacher: '老师2',
        classroom: '教室2',
        timeSlots: ['周二第3-4节'],
        weeks: [1, 2, 3, 4, 5],
        color: '#4ECDC4',
        notes: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ];

    setCourses(mockCourses);

    expect(useCourseStore.getState().courses.length).toBe(2);
  });

  it('should get course by id', async () => {
    const { addCourse, getCourseById } = useCourseStore.getState();
    
    await addCourse({
      name: '高等数学',
      teacher: '张老师',
      classroom: 'A101',
      timeSlots: ['周一第1-2节'],
      weeks: [1, 2, 3, 4, 5],
      notes: '',
    });

    const id = useCourseStore.getState().courses[0].id;
    const course = getCourseById(id);
    
    expect(course?.id).toBe(id);
    expect(course?.name).toBe('高等数学');
  });
});