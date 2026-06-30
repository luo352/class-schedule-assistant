import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { useBillStore } from '@/store/billStore';
import { ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export const Statistics: React.FC = () => {
  const navigate = useNavigate();
  const { statistics, loadStatistics, isLoading } = useBillStore();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    const [year, month] = selectedMonth.split('-');
    loadStatistics(year, month);
  }, [selectedMonth]);

  const expenseStats = statistics?.categoryStats.filter(s => s.type === 'expense') || [];
  const incomeStats = statistics?.categoryStats.filter(s => s.type === 'income') || [];

  const pieChartData = {
    labels: expenseStats.map(s => s.category),
    datasets: [
      {
        data: expenseStats.map(s => s.total),
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
          '#FF6384',
          '#C9CBCF',
          '#FF6384'
        ],
        borderWidth: 0
      }
    ]
  };

  const monthlyTrendData = () => {
    if (!statistics) return { labels: [], datasets: [] };
    
    const months = [...new Set(statistics.monthlyTrend.map(t => t.month))].sort();
    const incomeData = months.map(m => {
      const trend = statistics.monthlyTrend.find(t => t.month === m && t.type === 'income');
      return trend ? trend.total : 0;
    });
    const expenseData = months.map(m => {
      const trend = statistics.monthlyTrend.find(t => t.month === m && t.type === 'expense');
      return trend ? trend.total : 0;
    });

    return {
      labels: months.map(m => `${m.slice(5)}月`),
      datasets: [
        {
          label: '收入',
          data: incomeData,
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderRadius: 8
        },
        {
          label: '支出',
          data: expenseData,
          backgroundColor: 'rgba(239, 68, 68, 0.8)',
          borderRadius: 8
        }
      ]
    };
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true
        }
      }
    }
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          padding: 20,
          usePointStyle: true
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-800">统计分析</h1>
          </div>
          <button
            onClick={() => navigate('/finance')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-blue-500 transition-colors"
          >
            <Wallet size={20} />
            <span className="hidden sm:inline">记账</span>
          </button>
        </div>
      </header>

      <main className="flex-1 pb-20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">月度统计</h2>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-gray-500 mt-4">加载中...</p>
            </div>
          ) : statistics ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">总收入</p>
                      <p className="text-2xl font-bold text-green-600 mt-1">
                        +¥{statistics.totalIncome.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <ArrowUpRight size={24} className="text-green-500" />
                    </div>
                  </div>
                </Card>

                <Card>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">总支出</p>
                      <p className="text-2xl font-bold text-red-600 mt-1">
                        -¥{statistics.totalExpense.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-3 bg-red-100 rounded-full">
                      <ArrowDownRight size={24} className="text-red-500" />
                    </div>
                  </div>
                </Card>

                <Card>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">结余</p>
                      <p className={`text-2xl font-bold mt-1 ${statistics.balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                        {statistics.balance >= 0 ? '+' : ''}¥{statistics.balance.toFixed(2)}
                      </p>
                    </div>
                    <div className={`p-3 rounded-full ${statistics.balance >= 0 ? 'bg-blue-100' : 'bg-red-100'}`}>
                      <Wallet size={24} className={statistics.balance >= 0 ? 'text-blue-500' : 'text-red-500'} />
                    </div>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">支出分类占比</h3>
                  {expenseStats.length > 0 ? (
                    <div className="h-64">
                      <Pie data={pieChartData} options={pieOptions} />
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">暂无支出数据</div>
                  )}
                </Card>

                <Card>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">收支趋势</h3>
                  {statistics.monthlyTrend.length > 0 ? (
                    <div className="h-64">
                      <Bar data={monthlyTrendData()} options={barOptions} />
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">暂无趋势数据</div>
                  )}
                </Card>
              </div>

              <Card>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">分类详情</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-green-600 mb-3">收入明细</h4>
                    {incomeStats.length > 0 ? (
                      <div className="space-y-2">
                        {incomeStats.map((stat) => (
                          <div key={stat.category} className="flex items-center justify-between py-2 border-b border-gray-100">
                            <span className="text-gray-700">{stat.category}</span>
                            <span className="font-medium text-green-600">+¥{stat.total.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">暂无收入数据</p>
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-red-600 mb-3">支出明细</h4>
                    {expenseStats.length > 0 ? (
                      <div className="space-y-2">
                        {expenseStats.map((stat) => {
                          const percentage = (stat.total / statistics.totalExpense) * 100;
                          return (
                            <div key={stat.category} className="py-2 border-b border-gray-100">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-gray-700">{stat.category}</span>
                                <span className="font-medium text-red-600">-¥{stat.total.toFixed(2)}</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-2">
                                <div
                                  className="bg-red-500 h-2 rounded-full"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <p className="text-xs text-gray-400 mt-1">{percentage.toFixed(1)}%</p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">暂无支出数据</p>
                    )}
                  </div>
                </div>
              </Card>
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">暂无统计数据</div>
          )}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
        <div className="flex items-center justify-around py-2">
          <button
            onClick={() => navigate('/')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500"
          >
            <Wallet size={24} />
            <span className="text-xs">课表</span>
          </button>
          <button
            onClick={() => navigate('/finance')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500"
          >
            <Wallet size={24} />
            <span className="text-xs">记账</span>
          </button>
          <button
            onClick={() => navigate('/statistics')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-blue-500"
          >
            <ArrowUpRight size={24} />
            <span className="text-xs">统计</span>
          </button>
        </div>
      </nav>
    </div>
  );
};