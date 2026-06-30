import { useEffect, useRef } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { useAssignmentStore } from '@/store/assignmentStore';
import { useExamStore } from '@/store/examStore';

export const useNotification = () => {
  const { checkAndAddNotifications, requestPermission, notificationPermission } = useNotificationStore();
  const { assignments } = useAssignmentStore();
  const { exams } = useExamStore();
  const hasChecked = useRef(false);

  useEffect(() => {
    if (!hasChecked.current) {
      hasChecked.current = true;
      
      checkAndAddNotifications(assignments, exams);

      if (notificationPermission === 'default') {
        setTimeout(() => {
          requestPermission();
        }, 2000);
      }
    }
  }, [assignments, exams, checkAndAddNotifications, requestPermission, notificationPermission]);

  useEffect(() => {
    const interval = setInterval(() => {
      checkAndAddNotifications(assignments, exams);
    }, 60000);

    return () => clearInterval(interval);
  }, [assignments, exams, checkAndAddNotifications]);

  return { notificationPermission };
};