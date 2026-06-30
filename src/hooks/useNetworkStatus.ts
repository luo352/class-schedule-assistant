import { useState, useEffect } from 'react';

interface NetworkStatus {
  isOnline: boolean;
  connectionType: 'wifi' | 'cellular' | 'unknown' | 'none';
  effectiveType?: string;
  downlink?: number;
}

interface NetworkInformation {
  effectiveType: 'slow-2g' | '2g' | '3g' | '4g';
  downlink: number;
  addEventListener: (type: 'change', listener: () => void) => void;
  removeEventListener: (type: 'change', listener: () => void) => void;
}

declare global {
  interface Navigator {
    connection?: NetworkInformation;
  }
}

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    connectionType: 'unknown',
    effectiveType: undefined,
    downlink: undefined
  });

  useEffect(() => {
    const updateConnectionInfo = () => {
      const connection = navigator.connection;
      let connectionType: NetworkStatus['connectionType'] = 'unknown';

      if (connection) {
        switch (connection.effectiveType) {
          case 'slow-2g':
          case '2g':
          case '3g':
            connectionType = 'cellular';
            break;
          case '4g':
            connectionType = 'wifi';
            break;
          default:
            connectionType = 'unknown';
        }

        setStatus({
          isOnline: navigator.onLine,
          connectionType,
          effectiveType: connection.effectiveType,
          downlink: connection.downlink
        });
      } else {
        setStatus(prev => ({
          ...prev,
          isOnline: navigator.onLine
        }));
      }
    };

    const handleOnline = () => {
      setStatus(prev => ({ ...prev, isOnline: true }));
      updateConnectionInfo();
    };

    const handleOffline = () => {
      setStatus(prev => ({ ...prev, isOnline: false, connectionType: 'none' }));
    };

    updateConnectionInfo();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.connection) {
      navigator.connection.addEventListener('change', updateConnectionInfo);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (navigator.connection) {
        navigator.connection.removeEventListener('change', updateConnectionInfo);
      }
    };
  }, []);

  return status;
}