import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppSettings, STORAGE_KEYS } from '@/types';
import { getCurrentWeek } from '@/utils/dateUtils';
import { get as httpGet, put } from '@/utils/request';

const API_BASE = '/api/settings';

interface SettingsState {
  settings: AppSettings;
  setCurrentWeek: (week: number) => void;
  setSemesterStartDate: (date: string) => void;
  setTotalWeeks: (weeks: number) => void;
  calculateCurrentWeek: () => void;
  loadSettings: () => Promise<void>;
}

const defaultSettings: AppSettings = {
  currentWeek: 1,
  semesterStartDate: new Date().toISOString().split('T')[0],
  totalWeeks: 20,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      loadSettings: async () => {
        try {
          const response = await httpGet(API_BASE);
          const responseData = response as { data?: AppSettings };
          if (responseData.data) {
            set({ settings: responseData.data });
          }
        } catch (error) {
        }
      },

      setCurrentWeek: async (week: number) => {
        const newSettings = { ...get().settings, currentWeek: week };
        set({ settings: newSettings });
        try {
          await put(API_BASE, newSettings);
        } catch (error) {
        }
      },

      setSemesterStartDate: async (date: string) => {
        const newSettings = { ...get().settings, semesterStartDate: date };
        set({ settings: newSettings });
        try {
          await put(API_BASE, newSettings);
        } catch (error) {
        }
      },

      setTotalWeeks: async (weeks: number) => {
        const newSettings = { ...get().settings, totalWeeks: weeks };
        set({ settings: newSettings });
        try {
          await put(API_BASE, newSettings);
        } catch (error) {
        }
      },

      calculateCurrentWeek: () => {
        const { semesterStartDate, totalWeeks } = get().settings;
        const currentWeek = getCurrentWeek(semesterStartDate);
        const clampedWeek = Math.max(1, Math.min(currentWeek, totalWeeks));
        set({
          settings: { ...get().settings, currentWeek: clampedWeek }
        });
      },
    }),
    {
      name: STORAGE_KEYS.SETTINGS,
    }
  )
);