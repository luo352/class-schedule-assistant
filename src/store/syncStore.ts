import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncService } from '@/services/syncService';

interface SyncState {
  isSyncing: boolean;
  lastSyncTime: string | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
  backupStatus: 'idle' | 'backingup' | 'success' | 'error';
  lastBackupTime: string | null;
  syncMessage: string;

  syncData: (data_type: string, data: any) => Promise<void>;
  downloadData: (data_type: string) => Promise<any>;
  backupData: (data: any) => Promise<void>;
  restoreData: () => Promise<any>;
  getSyncStatus: () => Promise<void>;
  setSyncMessage: (message: string) => void;
  resetStatus: () => void;
}

export const useSyncStore = create<SyncState>()(
  persist(
    (set) => ({
      isSyncing: false,
      lastSyncTime: null,
      syncStatus: 'idle',
      backupStatus: 'idle',
      lastBackupTime: null,
      syncMessage: '',

      syncData: async (data_type, data) => {
        set({ isSyncing: true, syncStatus: 'syncing', syncMessage: '同步中...' });
        try {
          const result = await syncService.upload(data_type, data);
          set({
            isSyncing: false,
            syncStatus: 'success',
            lastSyncTime: result.sync_time,
            syncMessage: '同步成功'
          });
          setTimeout(() => set({ syncStatus: 'idle', syncMessage: '' }), 3000);
        } catch (error) {
          set({
            isSyncing: false,
            syncStatus: 'error',
            syncMessage: '同步失败，请稍后重试'
          });
          setTimeout(() => set({ syncStatus: 'idle', syncMessage: '' }), 3000);
          throw error;
        }
      },

      downloadData: async (data_type) => {
        try {
          const result = await syncService.download(data_type);
          return result.data;
        } catch (error) {
          console.error('Download failed:', error);
          throw error;
        }
      },

      backupData: async (data) => {
        set({ backupStatus: 'backingup' });
        try {
          const result = await syncService.backup(data);
          set({
            backupStatus: 'success',
            lastBackupTime: result.sync_time
          });
          setTimeout(() => set({ backupStatus: 'idle' }), 3000);
        } catch (error) {
          set({ backupStatus: 'error' });
          setTimeout(() => set({ backupStatus: 'idle' }), 3000);
          throw error;
        }
      },

      restoreData: async () => {
        try {
          const result = await syncService.restore();
          set({ backupStatus: 'success', lastBackupTime: result.backup_time });
          setTimeout(() => set({ backupStatus: 'idle' }), 3000);
          return result.data;
        } catch (error) {
          set({ backupStatus: 'error' });
          setTimeout(() => set({ backupStatus: 'idle' }), 3000);
          throw error;
        }
      },

      getSyncStatus: async () => {
        try {
          const result = await syncService.getStatus();
          if (result.sync_status.length > 0) {
            set({ lastSyncTime: result.sync_status[0].sync_time });
          }
        } catch (error) {
          console.error('Get sync status failed:', error);
        }
      },

      setSyncMessage: (message) => {
        set({ syncMessage: message });
      },

      resetStatus: () => {
        set({ syncStatus: 'idle', backupStatus: 'idle', syncMessage: '' });
      }
    }),
    {
      name: 'sync-storage',
      partialize: (state) => ({
        lastSyncTime: state.lastSyncTime,
        lastBackupTime: state.lastBackupTime
      })
    }
  )
);