import { useEffect, useRef } from 'react';
import { AppRouter } from '@/router';
import { useShareData } from '@/hooks/useShareData';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { ToastContainer } from '@/components/ToastContainer';
import { useToastStore } from '@/store/toastStore';

function App() {
  const toastSuccess = useToastStore((state) => state.success);
  const toastError = useToastStore((state) => state.error);
  const toastInfo = useToastStore((state) => state.info);
  
  const shareResult = useShareData();
  const networkStatus = useNetworkStatus();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (shareResult.status === 'success' && shareResult.importedCount > 0) {
      toastSuccess(shareResult.message);
    } else if (shareResult.status === 'error') {
      toastError(shareResult.message);
    } else if (shareResult.status === 'info') {
      toastInfo(shareResult.message);
    }
  }, [shareResult, toastSuccess, toastError, toastInfo]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    
    if (!networkStatus.isOnline) {
      toastError('网络连接已断开，请检查网络设置');
    } else {
      toastSuccess('网络连接已恢复');
    }
  }, [networkStatus.isOnline, toastSuccess, toastError]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <AppRouter />
      <ToastContainer />
    </div>
  );
}

export default App;