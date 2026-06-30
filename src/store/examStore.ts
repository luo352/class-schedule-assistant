import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Exam, ExamFormData } from '@/types';
import { STORAGE_KEYS } from '@/types';

interface ExamState {
  exams: Exam[];
  addExam: (data: ExamFormData) => void;
  updateExam: (id: string, data: Partial<ExamFormData>) => void;
  deleteExam: (id: string) => void;
  getExamsByCourseId: (courseId: string) => Exam[];
  getUpcomingExams: () => Exam[];
  setExams: (exams: Exam[]) => void;
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      exams: [],

      addExam: (data: ExamFormData) => {
        const newExam: Exam = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          ...data,
          createdAt: Date.now(),
        };

        set({ exams: [...get().exams, newExam] });
      },

      updateExam: (id: string, data: Partial<ExamFormData>) => {
        set({
          exams: get().exams.map(exam =>
            exam.id === id
              ? { ...exam, ...data }
              : exam
          ),
        });
      },

      deleteExam: (id: string) => {
        set({ exams: get().exams.filter(exam => exam.id !== id) });
      },

      getExamsByCourseId: (courseId: string) => {
        return get().exams.filter(exam => exam.courseId === courseId);
      },

      getUpcomingExams: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().exams
          .filter(exam => exam.examDate >= today)
          .sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime());
      },

      setExams: (exams: Exam[]) => {
        set({ exams });
      },
    }),
    {
      name: STORAGE_KEYS.EXAMS,
    }
  )
);