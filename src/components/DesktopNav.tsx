import { Home, Calendar, Database, MapPin, Settings, Wallet, BarChart3, Target, BookOpen } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface NavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
  module: 'schedule' | 'finance';
}

const navItems: NavItem[] = [
  { path: '/', icon: <Home size={20} />, label: '首页', module: 'schedule' },
  { path: '/manage', icon: <Calendar size={20} />, label: '课程管理', module: 'schedule' },
  { path: '/data', icon: <Database size={20} />, label: '数据管理', module: 'schedule' },
  { path: '/map', icon: <MapPin size={20} />, label: '地图导航', module: 'schedule' },
  { path: '/finance', icon: <Wallet size={20} />, label: '个人记账', module: 'finance' },
  { path: '/statistics', icon: <BarChart3 size={20} />, label: '统计分析', module: 'finance' },
  { path: '/budget', icon: <Target size={20} />, label: '预算管理', module: 'finance' },
  { path: '/settings', icon: <Settings size={20} />, label: '系统设置', module: 'schedule' },
];

export const DesktopNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const scheduleItems = navItems.filter(item => item.module === 'schedule');
  const financeItems = navItems.filter(item => item.module === 'finance');

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  return (
    <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 shadow-lg z-40">
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <BookOpen size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">班级课表助手</h1>
              <p className="text-xs text-gray-500">Class Schedule</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
              课表管理
            </p>
            <div className="space-y-1">
              {scheduleItems.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigate(item.path)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive
                        ? 'bg-blue-50 text-blue-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                    }`}
                  >
                    <span className={`${isActive ? 'scale-110' : ''} transition-transform`}>
                      {item.icon}
                    </span>
                    <span className="text-sm">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 pt-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
              个人记账本
            </p>
            <div className="space-y-1">
              {financeItems.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigate(item.path)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                      isActive
                        ? 'bg-green-50 text-green-600 font-medium'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                    }`}
                  >
                    <span className={`${isActive ? 'scale-110' : ''} transition-transform`}>
                      {item.icon}
                    </span>
                    <span className="text-sm">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500">当前版本</p>
            <p className="text-sm font-medium text-gray-700">v0.0.0</p>
          </div>
        </div>
      </div>
    </nav>
  );
};