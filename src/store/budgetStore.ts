import { create } from 'zustand';
import type { Budget, BudgetFormData, BudgetStatistics } from '@/types';
import { get as httpGet, post, put, del } from '@/utils/request';

const API_BASE = '/api/budgets';

interface BudgetState {
  budgets: Budget[];
  statistics: BudgetStatistics | null;
  isLoading: boolean;
  error: string | null;
  budgetAlerts: Array<{ category: string; message: string }>;
  
  loadBudgets: (month?: string) => Promise<void>;
  addBudget: (data: BudgetFormData) => Promise<void>;
  updateBudget: (id: number, data: BudgetFormData) => Promise<void>;
  deleteBudget: (id: number) => Promise<void>;
  loadStatistics: (month?: string) => Promise<void>;
  checkBudgetAlert: (category: string, amount: number) => string | null;
  clearAlerts: () => void;
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  budgets: [],
  statistics: null,
  isLoading: false,
  error: null,
  budgetAlerts: [],

  loadBudgets: async (month?: string) => {
    set({ isLoading: true, error: null });
    try {
      const params = month ? `?month=${month}` : '';
      const response = await httpGet<Budget[]>(`${API_BASE}${params}`);
      set({ budgets: response.data || [], isLoading: false });
    } catch (error) {
      set({ error: '加载预算失败', isLoading: false });
    }
  },

  addBudget: async (data: BudgetFormData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await post<Budget>(API_BASE, {
        category: data.category,
        amount: parseFloat(data.amount),
        month: data.month
      });
      if (response.data) {
        set({ budgets: [...get().budgets, response.data], isLoading: false });
      }
    } catch (error) {
      set({ error: '添加预算失败', isLoading: false });
    }
  },

  updateBudget: async (id: number, data: BudgetFormData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await put<Budget>(`${API_BASE}/${id}`, {
        category: data.category,
        amount: parseFloat(data.amount),
        month: data.month
      });
      if (response.data) {
        set({ 
          budgets: get().budgets.map(b => b.id === id ? response.data! : b),
          isLoading: false 
        });
      }
    } catch (error) {
      set({ error: '更新预算失败', isLoading: false });
    }
  },

  deleteBudget: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await del(`${API_BASE}/${id}`);
      set({ budgets: get().budgets.filter(b => b.id !== id), isLoading: false });
    } catch (error) {
      set({ error: '删除预算失败', isLoading: false });
    }
  },

  loadStatistics: async (month?: string) => {
    set({ isLoading: true, error: null });
    try {
      const params = month ? `?month=${month}` : '';
      const response = await httpGet<BudgetStatistics>(`${API_BASE}/statistics${params}`);
      set({ statistics: response.data || null, isLoading: false });
    } catch (error) {
      set({ error: '加载预算统计失败', isLoading: false });
    }
  },

  checkBudgetAlert: (category: string, amount: number) => {
    const { statistics } = get();
    if (!statistics) return null;
    
    const stat = statistics.stats.find(s => s.category === category);
    if (!stat) return null;
    
    const newSpent = stat.spent + amount;
    const percentage = (newSpent / stat.amount) * 100;
    
    if (percentage >= 100) {
      const message = `⚠️ ${category}预算已超支！已花费 ¥${newSpent.toFixed(2)}，预算 ¥${stat.amount.toFixed(2)}`;
      set({ budgetAlerts: [...get().budgetAlerts, { category, message }] });
      return message;
    } else if (percentage >= 80) {
      const message = `⚠️ ${category}预算即将用完！已花费 ¥${newSpent.toFixed(2)}，预算 ¥${stat.amount.toFixed(2)}`;
      set({ budgetAlerts: [...get().budgetAlerts, { category, message }] });
      return message;
    }
    
    return null;
  },

  clearAlerts: () => {
    set({ budgetAlerts: [] });
  }
}));