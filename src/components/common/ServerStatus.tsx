import React, { useState, useEffect } from 'react';

interface ServerStatusProps {
  className?: string;
}

export const ServerStatus: React.FC<ServerStatusProps> = ({ className = '' }) => {
  const [status, setStatus] = useState<'online' | 'offline' | 'checking'>('checking');

  useEffect(() => {
    const checkServer = async () => {
      setStatus('checking');
      try {
        const response = await fetch(window.location.origin, {
          method: 'HEAD',
          cache: 'no-cache',
          signal: AbortSignal.timeout(5000)
        });
        setStatus(response.ok ? 'online' : 'offline');
      } catch {
        setStatus('offline');
      }
    };

    checkServer();
    const interval = setInterval(checkServer, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'offline':
        return 'bg-red-500';
      default:
        return 'bg-yellow-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'online':
        return '服务器正常';
      case 'offline':
        return '服务器连接异常';
      default:
        return '检查中...';
    }
  };

  return (
    <div className={`flex items-center gap-2 text-xs ${className}`}>
      <span className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`} />
      <span className="text-gray-500">{getStatusText()}</span>
    </div>
  );
};