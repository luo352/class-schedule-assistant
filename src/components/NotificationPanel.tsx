import { useState } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { Bell, X, CheckCircle, AlertCircle, Clock, FileText, BookOpen, Settings } from 'lucide-react';

export const NotificationPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAllAsRead, removeNotification, clearAll, requestPermission, notificationPermission } = useNotificationStore();

  const getIcon = (type: string) => {
    switch (type) {
      case 'assignment':
        return <FileText size={16} className="text-blue-500" />;
      case 'exam':
        return <BookOpen size={16} className="text-orange-500" />;
      case 'system':
        return <Settings size={16} className="text-gray-500" />;
      case 'sync':
        return <Clock size={16} className="text-green-500" />;
      default:
        return <AlertCircle size={16} className="text-gray-400" />;
    }
  };

  const getStatusIcon = (read: boolean) => {
    if (read) {
      return <CheckCircle size={12} className="text-gray-300" />;
    }
    return <div className="w-2 h-2 bg-blue-500 rounded-full" />;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <button
        onClick={() => {
          setIsOpen(true);
          markAllAsRead();
        }}
        className="relative p-2 rounded-full hover:bg-gray-100 transition-colors touch-active"
      >
        <Bell size={24} className="text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          
          <div className="relative w-full max-w-md bg-white shadow-2xl rounded-l-2xl h-full flex flex-col">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="text-lg font-semibold">通知中心</h2>
              <div className="flex items-center gap-2">
                {notificationPermission !== 'granted' && (
                  <button
                    onClick={requestPermission}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    允许通知
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <Bell size={48} className="mb-4 opacity-50" />
                  <p>暂无通知</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-3 rounded-lg border transition-colors ${
                        notification.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-200 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">{getIcon(notification.type)}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-800 text-sm">{notification.title}</h3>
                          <p className="text-gray-500 text-xs mt-1 line-clamp-2">{notification.body}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-gray-400">{formatDate(notification.createdAt)}</span>
                            {getStatusIcon(notification.read)}
                          </div>
                        </div>
                        <button
                          onClick={() => removeNotification(notification.id)}
                          className="p-1 hover:bg-gray-200 rounded-full opacity-0 hover:opacity-100 transition-opacity"
                        >
                          <X size={14} className="text-gray-400" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="p-4 border-t flex items-center justify-between">
                <span className="text-sm text-gray-500">{unreadCount > 0 ? `${unreadCount}条未读` : '全部已读'}</span>
                <button
                  onClick={clearAll}
                  className="text-sm text-red-500 hover:text-red-600 transition-colors"
                >
                  清空全部
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};