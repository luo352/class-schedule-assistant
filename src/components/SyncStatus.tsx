import { useSyncStore } from '@/store/syncStore';

export const SyncStatus = () => {
  const { syncStatus, syncMessage, lastSyncTime, backupStatus } = useSyncStore();

  const getStatusColor = () => {
    switch (syncStatus) {
      case 'syncing':
        return 'text-blue-500';
      case 'success':
        return 'text-green-500';
      case 'error':
        return 'text-red-500';
      default:
        return 'text-gray-400';
    }
  };

  const getBackupColor = () => {
    switch (backupStatus) {
      case 'backingup':
        return 'text-blue-500';
      case 'success':
        return 'text-green-500';
      case 'error':
        return 'text-red-500';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={`flex items-center gap-1 ${getStatusColor()}`}>
        <span className={`w-2 h-2 rounded-full ${syncStatus === 'syncing' ? 'animate-pulse bg-blue-500' : syncStatus === 'success' ? 'bg-green-500' : syncStatus === 'error' ? 'bg-red-500' : 'bg-gray-400'}`} />
        {syncMessage || (lastSyncTime ? `上次同步: ${new Date(lastSyncTime).toLocaleString()}` : '未同步')}
      </span>
      {backupStatus !== 'idle' && (
        <span className={`flex items-center gap-1 ${getBackupColor()}`}>
          <span className={`w-2 h-2 rounded-full ${backupStatus === 'backingup' ? 'animate-pulse bg-blue-500' : backupStatus === 'success' ? 'bg-green-500' : 'bg-red-500'}`} />
          {backupStatus === 'backingup' ? '备份中...' : backupStatus === 'success' ? '备份成功' : '备份失败'}
        </span>
      )}
    </div>
  );
};