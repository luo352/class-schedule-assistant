import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { RecordForm } from '@/components/RecordForm';
import { RecordList } from '@/components/RecordList';
import { RecordFilter } from '@/components/RecordFilter';
import { useBillStore } from '@/store/billStore';
import { useBudgetStore } from '@/store/budgetStore';
import { Bill, BillFormData } from '@/types';
import { Plus, BarChart3, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { ToastContainer } from '@/components/ToastContainer';
import { useToastStore } from '@/store/toastStore';

export const Finance: React.FC = () => {
  const navigate = useNavigate();
  const { bills, filter, setFilter, loadBills, addBill, updateBill, deleteBill, isLoading } = useBillStore();
  const { loadStatistics, checkBudgetAlert } = useBudgetStore();
  const { info } = useToastStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);

  useEffect(() => {
    loadBills();
    loadStatistics();
  }, []);

  useEffect(() => {
    loadBills();
  }, [filter]);

  const handleAddBill = useCallback(async (data: BillFormData) => {
    await addBill(data);
    
    if (data.type === 'expense') {
      const alertMsg = checkBudgetAlert(data.category, parseFloat(data.amount));
      if (alertMsg) {
        info(alertMsg);
      }
    }
    
    loadStatistics();
  }, [addBill, checkBudgetAlert, info, loadStatistics]);

  const handleUpdateBill = useCallback(async (data: BillFormData) => {
    if (editingBill) {
      await updateBill(editingBill.id, data);
      loadStatistics();
    }
  }, [editingBill, updateBill, loadStatistics]);

  const handleDeleteBill = useCallback(async (id: number) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      await deleteBill(id);
      loadStatistics();
    }
  }, [deleteBill, loadStatistics]);

  const handleEditBill = useCallback((bill: Bill) => {
    setEditingBill(bill);
    setIsModalOpen(true);
  }, []);

  const handleFilterChange = useCallback((newFilter: typeof filter) => {
    setFilter(newFilter);
  }, [setFilter]);

  const totalIncome = useMemo(() => {
    return bills
      .filter(b => b.type === 'income')
      .reduce((sum, b) => sum + b.amount, 0);
  }, [bills]);

  const totalExpense = useMemo(() => {
    return bills
      .filter(b => b.type === 'expense')
      .reduce((sum, b) => sum + b.amount, 0);
  }, [bills]);

  const balance = useMemo(() => {
    return totalIncome - totalExpense;
  }, [totalIncome, totalExpense]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-800">个人记账本</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate('/statistics')}>
              <BarChart3 size={20} />
            </Button>
            <Button variant="ghost" onClick={() => navigate('/budget')}>
              <Wallet size={20} />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">本月收入</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    +¥{totalIncome.toFixed(2)}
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
                  <p className="text-sm text-gray-500">本月支出</p>
                  <p className="text-2xl font-bold text-red-600 mt-1">
                    -¥{totalExpense.toFixed(2)}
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
                  <p className="text-sm text-gray-500">本月结余</p>
                  <p className={`text-2xl font-bold mt-1 ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    {balance >= 0 ? '+' : ''}¥{balance.toFixed(2)}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${balance >= 0 ? 'bg-blue-100' : 'bg-red-100'}`}>
                  <Wallet size={24} className={balance >= 0 ? 'text-blue-500' : 'text-red-500'} />
                </div>
              </div>
            </Card>
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">收支记录</h2>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus size={20} className="mr-2" />
              添加记录
            </Button>
          </div>

          <RecordFilter filter={filter} onFilterChange={handleFilterChange} />

          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-gray-500 mt-4">加载中...</p>
            </div>
          ) : (
            <RecordList bills={bills} onEdit={handleEditBill} onDelete={handleDeleteBill} />
          )}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
        <div className="flex items-center justify-around py-2">
          <button
            onClick={() => navigate('/')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500"
          >
            <BarChart3 size={24} />
            <span className="text-xs">课表</span>
          </button>
          <button
            onClick={() => navigate('/finance')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-blue-500"
          >
            <Wallet size={24} />
            <span className="text-xs">记账</span>
          </button>
          <button
            onClick={() => navigate('/statistics')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500"
          >
            <BarChart3 size={24} />
            <span className="text-xs">统计</span>
          </button>
          <button
            onClick={() => navigate('/budget')}
            className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 hover:text-blue-500"
          >
            <Wallet size={24} />
            <span className="text-xs">预算</span>
          </button>
        </div>
      </nav>

      <RecordForm
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBill(null);
        }}
        onSubmit={editingBill ? handleUpdateBill : handleAddBill}
        editBill={editingBill}
      />

      <ToastContainer />
    </div>
  );
};