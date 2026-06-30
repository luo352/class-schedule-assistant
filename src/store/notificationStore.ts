import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { notificationService, type Notification } from '@/services/notificationService';

interface NotificationState {
  notifications: Notification[];
  notificationPermission: 'granted' | 'denied' | 'default';
  unreadCount: number;

  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void;
  addNotifications: (notifications: Notification[]) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  requestPermission: () => Promise<void>;
  checkAndAddNotifications: (assignments: any[], exams: any[]) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      notificationPermission: 'default',
      unreadCount: 0,

      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          read: false,
          createdAt: new Date().toISOString()
        };

        notificationService.showNotification(notification.title, notification.body);

        set((state) => {
          const exists = state.notifications.some(n => n.id === newNotification.id);
          if (exists) return state;
          return {
            notifications: [newNotification, ...state.notifications],
            unreadCount: state.unreadCount + 1
          };
        });
      },

      addNotifications: (notifications) => {
        set((state) => {
          const newNotifications = notifications.filter(
            n => !state.notifications.some(existing => existing.id === n.id)
          );
          return {
            notifications: [...newNotifications, ...state.notifications],
            unreadCount: state.unreadCount + newNotifications.filter(n => !n.read).length
          };
        });
      },

      markAsRead: (id) => {
        set((state) => {
          const notification = state.notifications.find(n => n.id === id);
          const wasUnread = notification && !notification.read;
          return {
            notifications: state.notifications.map(n =>
              n.id === id ? { ...n, read: true } : n
            ),
            unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount
          };
        });
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map(n => ({ ...n, read: true })),
          unreadCount: 0
        }));
      },

      removeNotification: (id) => {
        set((state) => {
          const notification = state.notifications.find(n => n.id === id);
          const wasUnread = notification && !notification.read;
          return {
            notifications: state.notifications.filter(n => n.id !== id),
            unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount
          };
        });
      },

      clearAll: () => {
        set({ notifications: [], unreadCount: 0 });
      },

      requestPermission: async () => {
        const granted = await notificationService.requestPermission();
        set({
          notificationPermission: granted ? 'granted' : 'denied'
        });
      },

      checkAndAddNotifications: async (assignments, exams) => {
        const assignmentNotifications = await notificationService.checkOverdueAssignments(assignments);
        const examNotifications = await notificationService.checkUpcomingExams(exams);
        
        const allNotifications = [...assignmentNotifications, ...examNotifications];
        
        if (allNotifications.length > 0) {
          get().addNotifications(allNotifications);
        }
      }
    }),
    {
      name: 'notification-storage',
      partialize: (state) => ({
        notifications: state.notifications.slice(0, 50),
        notificationPermission: state.notificationPermission,
        unreadCount: state.unreadCount
      })
    }
  )
);