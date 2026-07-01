import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourseStore } from '@/store/courseStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useAssignmentStore } from '@/store/assignmentStore';
import { WeekGrid } from '@/components/WeekGrid';
import { ExamCountdown } from '@/components/ExamCountdown';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ServerStatus } from '@/components/common/ServerStatus';
import { ChevronLeft, ChevronRight, Plus, Settings, Clock, BookOpen, Wallet, ArrowUpRight, ArrowDownRight, TrendingUp, Target } from 'lucide-react';
import { NotificationPanel } from '@/components/NotificationPanel';
import { useNotification } from '@/hooks/useNotification';
import { useBillStore } from '@/store/billStore';
import { useBudgetStore } from '@/store/budgetStore';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { courses, loadCourses } = useCourseStore();
  const { settings, setCurrentWeek, loadSettings } = useSettingsStore();
  const { getOverdueAssignments, syncFromServer } = useAssignmentStore();
  const { bills, loadBills } = useBillStore();
  const { statistics, loadStatistics, budgets, loadBudgets } = useBudgetStore();
  const [isLoading, setIsLoading] = useState(true);
  useNotification();

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          loadCourses(),
          loadSettings(),
          syncFromServer(),
          loadBills(),
          loadStatistics(),
          loadBudgets()
        ]);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const totalIncome = bills.filter(b => b.type === 'income').reduce((sum, b) => sum + b.amount, 0);
  const totalExpense = bills.filter(b => b.type === 'expense').reduce((sum, b) => sum + b.amount, 0);
  const balance = totalIncome - totalExpense;
  
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = statistics?.stats.reduce((sum, s) => sum + s.spent, 0) || 0;
  const budgetRemaining = totalBudget - totalSpent;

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b safe-area-top">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <BookOpen size={18} className="text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-800 mobile:text-lg">班级课表助手</h1>
            </div>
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
      <main className="flex-1 pb-24">
        {/* 周次选择器 */}
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <button
                onClick={handlePrevWeek}
                disabled={settings.currentWeek === 1}
                className="p-2 rounded-full hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-active"
              >
                <ChevronLeft size={24} />
              </button>
              <div className="text-center">
                <h2 className="text-xl font-bold mobile:text-lg">
                  第 {settings.currentWeek} 周
                </h2>
                <p className="text-blue-100 text-sm">共 {settings.totalWeeks} 周 · 学期周次</p>
              </div>
              <button
                onClick={handleNextWeek}
                disabled={settings.currentWeek === settings.totalWeeks}
                className="p-2 rounded-full hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-active"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </div>
        </div>

        {/* 考试倒计时和待办作业 */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <ExamCountdown />
            
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <BookOpen size={20} className="text-orange-500" />
                  待办作业
                </h2>
                <Button size="sm" variant="ghost" onClick={() => navigate('/manage')}>
                  <Plus size={16} className="mr-1" />
                  添加
                </Button>
              </div>
              {getOverdueAssignments().length > 0 ? (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {getOverdueAssignments().slice(0, 5).map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100"
                    >
                      <div className="flex items-center gap-3">
                        <Clock size={18} className="text-red-500 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800 text-sm truncate">{assignment.title}</p>
                          <p className="text-xs text-red-600">已过期: {assignment.deadline}</p>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-full flex-shrink-0">
                        过期
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-6">暂无待办作业</p>
              )}
            </div>
          </div>
        </div>

        {/* 个人记账本快捷入口 */}
        <div className="max-w-7xl mx-auto px-4 mb-4">
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-100 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-green-500 rounded-xl shadow-md">
                  <Wallet size={28} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">个人记账本</h2>
                  <p className="text-sm text-gray-600">记录收支，管理财务，设置预算</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="flex items-center gap-1 text-green-600">
                    <ArrowUpRight size={16} />
                    <span className="text-sm font-medium">+¥{totalIncome.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-red-600">
                    <ArrowDownRight size={16} />
                    <span className="text-sm font-medium">-¥{totalExpense.toFixed(2)}</span>
                  </div>
                  <div className={`text-sm font-bold mt-1 ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    结余: {balance >= 0 ? '+' : ''}¥{balance.toFixed(2)}
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/finance')}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors touch-active"
                >
                  进入记账
                </button>
              </div>
            </div>
            
            {/* 预算概览 */}
            {totalBudget > 0 && (
              <div className="mt-4 pt-4 border-t border-green-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target size={18} className="text-green-600" />
                    <span className="text-sm text-gray-600">本月预算使用</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">已用 ¥{totalSpent.toFixed(2)}</span>
                    <span className={`text-sm font-medium ${budgetRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      剩余 ¥{budgetRemaining.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className={`h-2 rounded-full transition-all ${budgetRemaining >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                    style={{ width: `${Math.min((totalSpent / totalBudget) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* 课表网格 */}
        <div className="max-w-7xl mx-auto px-4 pb-6">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <TrendingUp size={20} className="text-blue-500" />
                本周课程安排
              </h2>
              <Button size="sm" onClick={() => navigate('/manage')} className="touch-active">
                <Plus size={16} className="mr-1" />
                添加课程
              </Button>
            </div>
            
            {courses.length === 0 ? (
              <div className="p-8 mobile:p-6 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen size={32} className="text-gray-400" />
                </div>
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
        </div>
      </main>
    </div>
  );
};