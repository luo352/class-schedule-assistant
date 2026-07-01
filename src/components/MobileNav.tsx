import { Home, Calendar, Database, MapPin, Settings, Wallet, BarChart3, Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface NavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
  module: 'schedule' | 'finance';
}

const navItems: NavItem[] = [
  { path: '/', icon: <Home size={20} />, label: '首页', module: 'schedule' },
  { path: '/manage', icon: <Calendar size={20} />, label: '课程', module: 'schedule' },
  { path: '/data', icon: <Database size={20} />, label: '数据', module: 'schedule' },
  { path: '/map', icon: <MapPin size={20} />, label: '地图', module: 'schedule' },
  { path: '/finance', icon: <Wallet size={20} />, label: '记账', module: 'finance' },
  { path: '/statistics', icon: <BarChart3 size={20} />, label: '统计', module: 'finance' },
  { path: '/budget', icon: <Target size={20} />, label: '预算', module: 'finance' },
  { path: '/settings', icon: <Settings size={20} />, label: '设置', module: 'schedule' },
];

const getCurrentModule = (path: string): 'schedule' | 'finance' => {
  const financePaths = ['/finance', '/statistics', '/budget'];
  return financePaths.includes(path) ? 'finance' : 'schedule';
};

export const MobileNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPath, setCurrentPath] = useState(location.pathname);
  const [currentModule, setCurrentModule] = useState<'schedule' | 'finance'>(getCurrentModule(currentPath));

  useEffect(() => {
    setCurrentPath(location.pathname);
    setCurrentModule(getCurrentModule(location.pathname));
  }, [location.pathname]);

  const navigateTo = (path: string) => {
    navigate(path);
  };

  const scheduleItems = navItems.filter(item => item.module === 'schedule' && item.path !== '/settings');
  const financeItems = navItems.filter(item => item.module === 'finance');
  const settingsItem = navItems.find(item => item.path === '/settings');

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40 safe-area-bottom md:hidden">
      <div className="flex flex-col">
        <div className="flex items-center justify-center gap-8 py-1 border-b border-gray-100 bg-gray-50">
          <button
            onClick={() => {
              if (currentModule !== 'schedule') {
                navigateTo('/');
              }
            }}
            className={`px-6 py-1.5 text-sm font-medium rounded-full transition-all ${
              currentModule === 'schedule'
                ? 'bg-blue-500 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            课表管理
          </button>
          <button
            onClick={() => {
              if (currentModule !== 'finance') {
                navigateTo('/finance');
              }
            }}
            className={`px-6 py-1.5 text-sm font-medium rounded-full transition-all ${
              currentModule === 'finance'
                ? 'bg-green-500 text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            个人记账本
          </button>
        </div>
        
        <div className="flex justify-around items-center h-14">
          {currentModule === 'schedule' ? (
            <>
              {scheduleItems.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigateTo(item.path)}
                    className={`flex flex-col items-center justify-center flex-1 h-full touch-active transition-all ${
                      isActive
                        ? 'text-blue-600'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <span className={`${isActive ? 'scale-110' : ''} transition-transform`}>
                      {item.icon}
                    </span>
                    <span className="text-xs mt-1 font-medium">{item.label}</span>
                  </button>
                );
              })}
              {settingsItem && (
                <button
                  key={settingsItem.path}
                  onClick={() => navigateTo(settingsItem.path)}
                  className={`flex flex-col items-center justify-center flex-1 h-full touch-active transition-all ${
                    currentPath === settingsItem.path
                      ? 'text-blue-600'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <span className={`${currentPath === settingsItem.path ? 'scale-110' : ''} transition-transform`}>
                    {settingsItem.icon}
                  </span>
                  <span className="text-xs mt-1 font-medium">{settingsItem.label}</span>
                </button>
              )}
            </>
          ) : (
            <>
              {financeItems.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigateTo(item.path)}
                    className={`flex flex-col items-center justify-center flex-1 h-full touch-active transition-all ${
                      isActive
                        ? 'text-green-600'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <span className={`${isActive ? 'scale-110' : ''} transition-transform`}>
                      {item.icon}
                    </span>
                    <span className="text-xs mt-1 font-medium">{item.label}</span>
                  </button>
                );
              })}
              {settingsItem && (
                <button
                  key={settingsItem.path}
                  onClick={() => navigateTo(settingsItem.path)}
                  className={`flex flex-col items-center justify-center flex-1 h-full touch-active transition-all ${
                    currentPath === settingsItem.path
                      ? 'text-green-600'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <span className={`${currentPath === settingsItem.path ? 'scale-110' : ''} transition-transform`}>
                    {settingsItem.icon}
                  </span>
                  <span className="text-xs mt-1 font-medium">{settingsItem.label}</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
};