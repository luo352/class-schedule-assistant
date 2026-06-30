import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Assignment, AssignmentFormData } from '@/types';
import { STORAGE_KEYS } from '@/types';
import { post, put, del, get as httpGet } from '@/utils/request';

interface AssignmentState {
  assignments: Assignment[];
  addAssignment: (data: AssignmentFormData) => void;
  updateAssignment: (id: string, data: Partial<AssignmentFormData>) => void;
  deleteAssignment: (id: string) => void;
  toggleComplete: (id: string) => void;
  getAssignmentsByCourseId: (courseId: string) => Assignment[];
  getOverdueAssignments: () => Assignment[];
  setAssignments: (assignments: Assignment[]) => void;
  syncFromServer: () => Promise<void>;
}

export const useAssignmentStore = create<AssignmentState>()(
  persist(
    (set, get) => ({
      assignments: [],

      addAssignment: async (data: AssignmentFormData) => {
        const newAssignment: Assignment = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          ...data,
          isCompleted: false,
          createdAt: Date.now(),
        };

        set({ assignments: [...get().assignments, newAssignment] });

        try {
          await post('/api/assignments', newAssignment);
        } catch (error) {
          console.error('Failed to save assignment to server:', error);
        }
      },

      updateAssignment: async (id: string, data: Partial<AssignmentFormData>) => {
        const updatedAssignments = get().assignments.map(assignment =>
          assignment.id === id
            ? { ...assignment, ...data }
            : assignment
        );
        set({ assignments: updatedAssignments });

        try {
          await put(`/api/assignments/${id}`, { ...data, id });
        } catch (error) {
          console.error('Failed to update assignment on server:', error);
        }
      },

      deleteAssignment: async (id: string) => {
        set({ assignments: get().assignments.filter(assignment => assignment.id !== id) });

        try {
          await del(`/api/assignments/${id}`);
        } catch (error) {
          console.error('Failed to delete assignment from server:', error);
        }
      },

      toggleComplete: async (id: string) => {
        const updatedAssignments = get().assignments.map(assignment =>
          assignment.id === id
            ? { ...assignment, isCompleted: !assignment.isCompleted }
            : assignment
        );
        set({ assignments: updatedAssignments });

        const updatedAssignment = updatedAssignments.find(a => a.id === id);
        if (updatedAssignment) {
          try {
            await put(`/api/assignments/${id}`, updatedAssignment);
          } catch (error) {
            console.error('Failed to update assignment completion status:', error);
          }
        }
      },

      getAssignmentsByCourseId: (courseId: string) => {
        return get().assignments.filter(assignment => assignment.courseId === courseId);
      },

      getOverdueAssignments: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().assignments.filter(
          assignment => !assignment.isCompleted && assignment.deadline < today
        );
      },

      setAssignments: (assignments: Assignment[]) => {
        set({ assignments });
      },

      syncFromServer: async () => {
        try {
          const response = await httpGet('/api/assignments');
          const responseData = response as { data?: Assignment[] };
          if (responseData.data && Array.isArray(responseData.data)) {
            set({ assignments: responseData.data });
          }
        } catch (error) {
          console.error('Failed to sync assignments from server:', error);
        }
      },
    }),
    {
      name: STORAGE_KEYS.ASSIGNMENTS,
    }
  )
);