import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { useBudgetStore } from '@/store/budgetStore';
import type { Budget, BudgetFormData } from '@/types';
import { EXPENSE_CATEGORIES } from '@/constants/categories';
import { Plus, X, Trash2, Edit2, AlertCircle, CheckCircle } from 'lucide-react';

export const BudgetPage: React.FC = () => {
  const navigate = useNavigate();
  const { budgets, statistics, loadBudgets, loadStatistics, addBudget, updateBudget, deleteBudget, isLoading } = useBudgetStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [formData, setFormData] = useState<BudgetFormData>({
    category: '',
    amount: '',
    month: new Date().toISOString().slice(0, 7)
  });

  useEffect(() => {
    loadBudgets(selectedMonth);
    loadStatistics(selectedMonth);
  }, [selectedMonth]);

  useEffect(() => {
    if (editingBudget) {
      setFormData({
        category: editingBudget.category,
        amount: editingBudget.amount.toString(),
        month: editingBudget.month
      });
    } else {
      setFormData({
        category: '',
        amount: '',
        month: selectedMonth
      });
    }
  }, [editingBudget, isModalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category || !formData.amount) return;
    
    if (editingBudget) {
      await updateBudget(editingBudget.id, formData);
    } else {
      await addBudget(formData);
    }
    
    setIsModalOpen(false);
    setEditingBudget(null);
    loadStatistics(selectedMonth);
  };

  const handleDeleteBudget = async (id: number) => {
    if (window.confirm('确定要删除这个预算吗？')) {
      await deleteBudget(id);
      loadStatistics(selectedMonth);
    }
  };

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const getBudgetStats = (category: string) => {
    return statistics?.stats.find(s => s.category === category);
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = statistics?.stats.reduce((sum, s) => sum + s.spent, 0) || 0;
  const totalRemaining = totalBudget - totalSpent;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-800">预算管理</h1>
          </div>
          <button
            onClick={() => navigate('/finance')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-blue-500 transition-colors"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">记账</span>
          </button>
        </div>
      </header>

      <main className="flex-1 pb-20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">月度预算</h2>
            <div className="flex items-center gap-4">
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus size={20} className="mr-2" />
                添加预算
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">总预算</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    ¥{totalBudget.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <CheckCircle size={24} className="text-blue-500" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">已支出</p>
                  <p className="text-2xl font-bold text-red-600 mt-1">
                    ¥{totalSpent.toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <AlertCircle size={24} className="text-red-500" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">剩余预算</p>
                  <p className={`text-2xl font-bold mt-1 ${totalRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ¥{totalRemaining.toFixed(2)}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${totalRemaining >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                  <CheckCircle size={24} className={totalRemaining >= 0 ? 'text-green-500' : 'text-red-500'} />
                </div>
              </div>
            </Card>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-gray-500 mt-4">加载中...</p>
            </div>
          ) : (
            <Card>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">预算列表</h3>
              {budgets.length > 0 ? (
                <div className="space-y-4">
                  {budgets.map((budget) => {
                    const stats = getBudgetStats(budget.category);
                    const spent = stats?.spent || 0;
                    const remaining = budget.amount - spent;
                    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
                    
                    return (
                      <div key={budget.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-800">{budget.category}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500">预算 ¥{budget.amount.toFixed(2)}</span>
                              <span className="text-sm font-medium text-red-600">已花 ¥{spent.toFixed(2)}</span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                              className={`h-3 rounded-full transition-all ${
                                percentage >= 100
                                  ? 'bg-red-500'
                                  : percentage >= 80
                                  ? 'bg-yellow-500'
                                  : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <p className={`text-xs ${
                              remaining >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              剩余 ¥{remaining.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-400">{percentage.toFixed(1)}%</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditBudget(budget)}
                            className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteBudget(budget.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">暂无预算</p>
                  <p className="text-gray-400 text-sm mt-1">点击上方按钮添加预算</p>
                </div>
              )}
            </Card>
          )}

          <Card className="mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">未设置预算的分类</h3>
            <div className="flex flex-wrap gap-2">
              {EXPENSE_CATEGORIES.filter(cat => !budgets.find(b => b.category === cat)).map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setFormData({ category: cat, amount: '', month: selectedMonth });
                    setIsModalOpen(true);
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-blue-100 hover:text-blue-600 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
        <div className="flex items-center justify-around py-2">
          <button
            onClick={() => navigate('/')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500"
          >
            <CheckCircle size={24} />
            <span className="text-xs">课表</span>
          </button>
          <button
            onClick={() => navigate('/finance')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500"
          >
            <Plus size={24} />
            <span className="text-xs">记账</span>
          </button>
          <button
            onClick={() => navigate('/budget')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-blue-500"
          >
            <AlertCircle size={24} />
            <span className="text-xs">预算</span>
          </button>
        </div>
      </nav>

      <Modal isOpen={isModalOpen} onClose={() => {
        setIsModalOpen(false);
        setEditingBudget(null);
      }}>
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              {editingBudget ? '编辑预算' : '添加预算'}
            </h2>
            <button
              onClick={() => {
                setIsModalOpen(false);
                setEditingBudget(null);
              }}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X size={20} className="text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                required
              >
                <option value="">请选择分类</option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">预算金额</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">月份</label>
              <input
                type="month"
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                required
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="secondary" onClick={() => {
                setIsModalOpen(false);
                setEditingBudget(null);
              }} className="flex-1">
                取消
              </Button>
              <Button type="submit" className="flex-1">
                {editingBudget ? '保存' : '添加'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};