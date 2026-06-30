import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourseStore } from '@/store/courseStore';
import { useSettingsStore } from '@/store/settingsStore';
import { WeekGrid } from '@/components/WeekGrid';
import { ExamCountdown } from '@/components/ExamCountdown';
import { Button } from '@/components/common/Button';
import { ServerStatus } from '@/components/common/ServerStatus';
import { ChevronLeft, ChevronRight, Plus, Settings, Home as HomeIcon, Database, MapPin } from 'lucide-react';
import { NotificationPanel } from '@/components/NotificationPanel';
import { useNotification } from '@/hooks/useNotification';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { courses, loadCourses } = useCourseStore();
  const { settings, setCurrentWeek, loadSettings } = useSettingsStore();
  useNotification();

  useEffect(() => {
    loadCourses();
    loadSettings();
  }, []);

  const handlePrevWeek = () => {
    if (settings.currentWeek > 1) {
      setCurrentWeek(settings.currentWeek - 1);
    }
  };

  const handleNextWeek = () => {
    if (settings.currentWeek < settings.totalWeeks) {
      setCurrentWeek(settings.currentWeek + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b safe-area-top">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-800 mobile:text-lg">我的课表</h1>
            <ServerStatus />
          </div>
          <div className="flex items-center gap-2">
            <NotificationPanel />
            <Button variant="ghost" onClick={() => navigate('/manage')} className="touch-active">
              <Settings size={20} />
            </Button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 pb-20">
        {/* 周次选择器 */}
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-center gap-4 bg-white rounded-lg shadow-sm p-3">
            <button
              onClick={handlePrevWeek}
              disabled={settings.currentWeek === 1}
              className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-active"
            >
              <ChevronLeft size={24} className="text-gray-600" />
            </button>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-primary mobile:text-base">
                第 {settings.currentWeek} 周
              </h2>
              <p className="text-xs text-gray-500">学期周次</p>
            </div>
            <button
              onClick={handleNextWeek}
              disabled={settings.currentWeek === settings.totalWeeks}
              className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-active"
            >
              <ChevronRight size={24} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* 考试倒计时 */}
        <div className="max-w-7xl mx-auto px-4">
          <ExamCountdown />
        </div>

        {/* 课表网格 */}
        <div className="max-w-7xl mx-auto px-4 pb-6">
          {courses.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 mobile:p-6 text-center">
              <h3 className="text-lg font-medium text-gray-700 mb-2 mobile:text-base">还没有添加课程</h3>
              <p className="text-gray-500 mb-4 text-sm">点击下方按钮开始添加您的课程吧</p>
              <Button onClick={() => navigate('/manage')} className="touch-active">
                <Plus size={20} className="mr-2" />
                添加课程
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <WeekGrid courses={courses} currentWeek={settings.currentWeek} />
            </div>
          )}
        </div>
      </main>

      {/* 移动端底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg safe-area-bottom desktop-hide z-50">
        <div className="flex items-center justify-around py-2">
          <button
            onClick={() => navigate('/')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-blue-500 touch-active"
          >
            <HomeIcon size={24} />
            <span className="text-xs">首页</span>
          </button>
          <button
            onClick={() => navigate('/manage')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500 touch-active"
          >
            <Settings size={24} />
            <span className="text-xs">管理</span>
          </button>
          <button
            onClick={() => navigate('/data')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500 touch-active"
          >
            <Database size={24} />
            <span className="text-xs">数据</span>
          </button>
          <button
            onClick={() => navigate('/map')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500 touch-active"
          >
            <MapPin size={24} />
            <span className="text-xs">地图</span>
          </button>
        </div>
      </nav>
    </div>
  );
};