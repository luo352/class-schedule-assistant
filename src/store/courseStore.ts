import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course, CourseFormData } from '@/types';
import { STORAGE_KEYS } from '@/types';
import { getUnusedColor } from '@/constants/colors';
import { get as httpGet, post, put, del } from '@/utils/request';

const API_BASE = '/api/courses';

interface CourseState {
  courses: Course[];
  isLoading: boolean;
  error: string | null;
  
  addCourse: (data: CourseFormData) => Promise<void>;
  updateCourse: (id: string, data: CourseFormData) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  getCourseById: (id: string) => Course | undefined;
  setCourses: (courses: Course[]) => void;
  loadCourses: () => Promise<void>;
}

export const useCourseStore = create<CourseState>()(
  persist(
    (set, get) => ({
      courses: [],
      isLoading: false,
      error: null,

      loadCourses: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await httpGet(API_BASE);
          const responseData = response as { data?: Course[] };
          if (responseData.data && responseData.data.length > 0) {
            set({ courses: responseData.data, isLoading: false });
          }
        } catch (error) {
          set({ error: '加载课程失败', isLoading: false });
        }
      },

      addCourse: async (data: CourseFormData) => {
        const usedColors = get().courses.map(c => c.color);
        const newColor = getUnusedColor(usedColors);

        const newCourse: Course = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          ...data,
          color: newColor,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        try {
          const response = await post(API_BASE, newCourse);
          const responseData = response as { data?: Course };
          if (responseData.data) {
            set({ courses: [responseData.data, ...get().courses] });
          } else {
            set({ courses: [newCourse, ...get().courses] });
          }
        } catch (error) {
          set({ courses: [newCourse, ...get().courses] });
        }
      },

      updateCourse: async (id: string, data: CourseFormData) => {
        const currentCourse = get().courses.find(c => c.id === id);
        const updatedCourse: Course = {
          ...currentCourse,
          ...data,
          updatedAt: Date.now(),
          id: id,
          color: currentCourse?.color || getUnusedColor([]),
          createdAt: currentCourse?.createdAt || Date.now(),
        };

        try {
          await put(`${API_BASE}/${id}`, updatedCourse);
        } catch (error) {
          console.error('Failed to update course:', error);
        }

        set({
          courses: get().courses.map(course =>
            course.id === id
              ? updatedCourse
              : course
          ),
        });
      },

      deleteCourse: async (id: string) => {
        try {
          await del(`${API_BASE}/${id}`);
        } catch (error) {
          console.error('Failed to delete course:', error);
        }
        set({ courses: get().courses.filter(course => course.id !== id) });
      },

      getCourseById: (id: string) => {
        return get().courses.find(course => course.id === id);
      },

      setCourses: (courses: Course[]) => {
        set({ courses });
      },
    }),
    {
      name: STORAGE_KEYS.COURSES,
    }
  )
);