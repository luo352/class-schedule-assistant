import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-4xl">404</span>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-2">页面未找到</h1>
        <p className="text-gray-500 mb-6">
          您访问的页面不存在或链接已失效。
          <br />
          <span className="text-sm text-gray-400">
            访问路径: {window.location.hash || '/'}
          </span>
        </p>

        <div className="flex gap-3 justify-center">
          <Button onClick={() => navigate('/')}>
            <Home size={18} className="mr-2" />
            返回首页
          </Button>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} className="mr-2" />
            返回上一页
          </Button>
        </div>

        <div className="mt-8 p-4 bg-gray-100 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">常见问题排查</h3>
          <ul className="text-xs text-gray-500 text-left space-y-1">
            <li>• 请检查链接是否完整正确</li>
            <li>• 确认网络连接正常</li>
            <li>• 尝试刷新页面</li>
            <li>• 清除浏览器缓存后重试</li>
          </ul>
        </div>
      </div>
    </div>
  );
};