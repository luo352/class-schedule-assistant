import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Bill, BillFormData, BillFilter, MonthlyStatistics } from '@/types';
import { get as httpGet, post, put, del } from '@/utils/request';

const API_BASE = '/api/bills';

interface BillState {
  bills: Bill[];
  filter: BillFilter;
  statistics: MonthlyStatistics | null;
  isLoading: boolean;
  error: string | null;
  
  loadBills: () => Promise<void>;
  addBill: (data: BillFormData) => Promise<void>;
  updateBill: (id: number, data: BillFormData) => Promise<void>;
  deleteBill: (id: number) => Promise<void>;
  setFilter: (filter: BillFilter) => void;
  loadStatistics: (year?: string, month?: string) => Promise<void>;
  getFilteredBills: () => Bill[];
}

export const useBillStore = create<BillState>()(
  persist(
    (set, get) => ({
  bills: [],
  filter: {},
  statistics: null,
  isLoading: false,
  error: null,

  loadBills: async () => {
    set({ isLoading: true, error: null });
    try {
      const filter = get().filter;
      const params = new URLSearchParams();
      if (filter.type) params.append('type', filter.type);
      if (filter.category) params.append('category', filter.category);
      if (filter.startDate) params.append('startDate', filter.startDate);
      if (filter.endDate) params.append('endDate', filter.endDate);
      
      const url = params.toString() ? `${API_BASE}?${params.toString()}` : API_BASE;
      const response = await httpGet<Bill[]>(url);
      set({ bills: response.data || [], isLoading: false });
    } catch (error) {
      set({ error: '加载账单失败', isLoading: false });
    }
  },

  addBill: async (data: BillFormData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await post<Bill>(API_BASE, {
        amount: parseFloat(data.amount),
        category: data.category,
        biz_date: data.biz_date,
        type: data.type,
        note: data.note
      });
      if (response.data) {
        set({ bills: [response.data, ...get().bills], isLoading: false });
      }
    } catch (error) {
      set({ error: '添加账单失败', isLoading: false });
    }
  },

  updateBill: async (id: number, data: BillFormData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await put<Bill>(`${API_BASE}/${id}`, {
        amount: parseFloat(data.amount),
        category: data.category,
        biz_date: data.biz_date,
        type: data.type,
        note: data.note
      });
      if (response.data) {
        set({ 
          bills: get().bills.map(b => b.id === id ? response.data! : b),
          isLoading: false 
        });
      }
    } catch (error) {
      set({ error: '更新账单失败', isLoading: false });
    }
  },

  deleteBill: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await del(`${API_BASE}/${id}`);
      set({ bills: get().bills.filter(b => b.id !== id), isLoading: false });
    } catch (error) {
      set({ error: '删除账单失败', isLoading: false });
    }
  },

  setFilter: (filter: BillFilter) => {
    set({ filter });
  },

  loadStatistics: async (year?: string, month?: string) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (year) params.append('year', year);
      if (month) params.append('month', month);
      
      const url = params.toString() ? `${API_BASE}/statistics?${params.toString()}` : `${API_BASE}/statistics`;
      const response = await httpGet<MonthlyStatistics>(url);
      set({ statistics: response.data || null, isLoading: false });
    } catch (error) {
      set({ error: '加载统计数据失败', isLoading: false });
    }
  },

  getFilteredBills: () => {
    const { bills, filter } = get();
    return bills.filter(bill => {
      if (filter.type && bill.type !== filter.type) return false;
      if (filter.category && bill.category !== filter.category) return false;
      if (filter.startDate && bill.biz_date < filter.startDate) return false;
      if (filter.endDate && bill.biz_date > filter.endDate) return false;
      return true;
    });
  }
}),
  {
    name: 'bill-storage'
  }
));