import { request } from '@/utils/request';

export interface SyncData {
  data_type: string;
  data: any;
  version?: number;
}

export interface SyncResponse {
  message: string;
  sync_time: string;
  version: number;
}

export interface DownloadResponse {
  data: any;
  sync_time: string;
  version: number;
}

export interface SyncStatusResponse {
  sync_status: Array<{
    data_type: string;
    sync_time: string;
    version: number;
  }>;
  total_count: number;
}

export interface SyncConflict {
  data_type: string;
  localVersion: number;
  remoteVersion: number;
  localData: any;
  remoteData: any;
}

export const syncService = {
  async upload(data_type: string, data: any): Promise<SyncResponse> {
    const res = await request<SyncResponse>('/api/sync/upload', {
      method: 'POST',
      body: { data_type, data }
    });
    return res.data as SyncResponse;
  },

  async download(data_type: string): Promise<DownloadResponse> {
    const res = await request<DownloadResponse>(`/api/sync/download?data_type=${encodeURIComponent(data_type)}`, {
      method: 'GET'
    });
    return res.data as DownloadResponse;
  },

  async backup(data: any): Promise<SyncResponse> {
    const res = await request<SyncResponse>('/api/sync/backup', {
      method: 'POST',
      body: { data }
    });
    return res.data as SyncResponse;
  },

  async restore(): Promise<{ message: string; data: any; backup_time: string }> {
    const res = await request<{ message: string; data: any; backup_time: string }>('/api/sync/restore', {
      method: 'POST'
    });
    return res.data as { message: string; data: any; backup_time: string };
  },

  async getStatus(): Promise<SyncStatusResponse> {
    const res = await request<SyncStatusResponse>('/api/sync/status', {
      method: 'GET'
    });
    return res.data as SyncStatusResponse;
  },

  async syncAll(data: Record<string, any>): Promise<Array<SyncResponse>> {
    const results: Array<SyncResponse> = [];
    for (const [data_type, data_item] of Object.entries(data)) {
      const result = await this.upload(data_type, data_item);
      results.push(result);
    }
    return results;
  },

  async downloadAll(data_types: string[]): Promise<Record<string, any>> {
    const results: Record<string, any> = {};
    for (const data_type of data_types) {
      try {
        const result = await this.download(data_type);
        results[data_type] = result.data;
      } catch {
        results[data_type] = null;
      }
    }
    return results;
  },

  async checkForUpdates(localVersions: Record<string, number>): Promise<SyncConflict[]> {
    const conflicts: SyncConflict[] = [];
    try {
      const status = await this.getStatus();
      for (const item of status.sync_status) {
        const localVersion = localVersions[item.data_type] || 0;
        if (item.version && item.version > localVersion) {
          conflicts.push({
            data_type: item.data_type,
            localVersion,
            remoteVersion: item.version,
            localData: null,
            remoteData: null
          });
        }
      }
    } catch {
      // Ignore errors, return empty conflicts
    }
    return conflicts;
  },

  async resolveConflict(conflict: SyncConflict, resolution: 'keep_local' | 'keep_remote' | 'merge'): Promise<void> {
    if (resolution === 'keep_local') {
      await this.upload(conflict.data_type, conflict.localData);
    } else if (resolution === 'keep_remote') {
      await this.download(conflict.data_type);
    }
  }
};