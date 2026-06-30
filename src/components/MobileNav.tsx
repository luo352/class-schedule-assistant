import { Home, Calendar, Database, MapPin, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
}

const navItems: NavItem[] = [
  { path: '/', icon: <Home size={20} />, label: '首页' },
  { path: '/manage', icon: <Calendar size={20} />, label: '课程' },
  { path: '/data', icon: <Database size={20} />, label: '数据' },
  { path: '/map', icon: <MapPin size={20} />, label: '地图' },
  { path: '/settings', icon: <Settings size={20} />, label: '设置' },
];

const getCurrentPath = () => {
  const hash = window.location.hash;
  if (hash.startsWith('#')) {
    return hash.slice(1) || '/';
  }
  return '/';
};

const navigateTo = (path: string) => {
  window.location.hash = path;
};

export const MobileNav: React.FC = () => {
  const [currentPath, setCurrentPath] = useState(getCurrentPath());

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(getCurrentPath());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40 safe-area-bottom md:hidden">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = currentPath === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigateTo(item.path)}
              className={`flex flex-col items-center justify-center flex-1 h-full touch-active transition-colors ${
                isActive
                  ? 'text-primary'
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
      </div>
    </nav>
  );
};