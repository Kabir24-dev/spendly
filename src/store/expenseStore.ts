import { create } from 'zustand';
import * as expensesApi from '../api/expensesApi';
import { toApiError } from '../api/errors';
import type { Expense } from '../types/expense';

const PAGE_SIZE = 15;

type ExpenseState = {
  expenses: Expense[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  page: number;
  pageCount: number;
  total: number;
  loadExpenses: () => Promise<void>;
  loadMoreExpenses: () => Promise<void>;
  addExpense: (input: expensesApi.ExpenseInput) => Promise<void>;
  updateExpense: (id: string, input: expensesApi.ExpenseInput) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  clearExpenses: () => void;
};

// Changes on logout so a late response for the previous user is ignored
let session = 0;

export const useExpenseStore = create<ExpenseState>()((set, get) => ({
  expenses: [],
  loading: false,
  loadingMore: false,
  error: null,
  page: 1,
  pageCount: 1,
  total: 0,

  loadExpenses: async () => {
    const mine = session;
    set({ loading: true, error: null });
    try {
      const res = await expensesApi.fetchExpensesPage(1, PAGE_SIZE);
      if (mine === session) {
        set({
          expenses: res.items,
          page: res.page,
          pageCount: res.pageCount,
          total: res.total,
          loading: false,
        });
      }
    } catch (e) {
      if (mine === session) {
        set({ error: toApiError(e).message, loading: false });
      }
    }
  },

  loadMoreExpenses: async () => {
    const { loading, loadingMore, page, pageCount } = get();
    if (loading || loadingMore || page >= pageCount) return;

    const mine = session;
    set({ loadingMore: true, error: null });
    try {
      const res = await expensesApi.fetchExpensesPage(page + 1, PAGE_SIZE);
      if (mine === session) {
        set((s) => {
          const seen = new Set(s.expenses.map((item) => item.id));
          const uniqueNew = res.items.filter((item) => !seen.has(item.id));
          return {
            expenses: [...s.expenses, ...uniqueNew],
            page: res.page,
            pageCount: res.pageCount,
            total: res.total,
            loadingMore: false,
          };
        });
      }
    } catch (e) {
      if (mine === session) {
        set({ error: toApiError(e).message, loadingMore: false });
      }
    }
  },

  addExpense: async (input) => {
    const mine = session;
    const created = await expensesApi.createExpense(input);
    if (mine === session) {
      set((s) => ({
        expenses: [created, ...s.expenses],
        total: s.total + 1,
      }));
    }
  },

  updateExpense: async (id, input) => {
    const mine = session;
    const changed = await expensesApi.updateExpense(id, input);
    if (mine === session) {
      set((s) => ({
        expenses: s.expenses.map((e) => (e.id === id ? changed : e)),
      }));
    }
  },

  deleteExpense: async (id) => {
    const mine = session;
    await expensesApi.deleteExpense(id);
    if (mine === session) {
      set((s) => ({
        expenses: s.expenses.filter((e) => e.id !== id),
        total: Math.max(0, s.total - 1),
      }));
    }
  },

  clearExpenses: () => {
    session += 1;
    set({
      expenses: [],
      loading: false,
      loadingMore: false,
      error: null,
      page: 1,
      pageCount: 1,
      total: 0,
    });
  },
}));
