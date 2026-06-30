import { useToastStore } from '@/store/toastStore';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, remove } = useToastStore();

  const icons = {
    success: <CheckCircle className="text-green-500" size={20} />,
    error: <AlertCircle className="text-red-500" size={20} />,
    info: <Info className="text-blue-500" size={20} />,
  };

  const bgColors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 p-4 rounded-lg border shadow-md animate-slide-in ${bgColors[toast.type]}`}
        >
          {icons[toast.type]}
          <span className="text-sm font-medium">{toast.message}</span>
          <button
            onClick={() => remove(toast.id)}
            className="text-gray-400 hover:text-gray-600 ml-2"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};