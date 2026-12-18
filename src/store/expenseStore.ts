import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mockExpenses } from '../data/mockExpenses';
import { parseStoredExpenses } from '../schemas/storedExpense';
import { useStorageStatus } from './storageStatus';
import type { Expense } from '../types/expense';

type ExpenseState = {
  expenses: Expense[];
  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void; // new: replaces the expense with the same id
  deleteExpense: (id: string) => void;
  resetExpenses: () => void; // back to the examples
  clearExpenses: () => void; // an empty list
};

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set) => ({
      expenses: mockExpenses,

      addExpense: (expense) => set((state) => ({ expenses: [expense, ...state.expenses] })),

      // map builds a NEW list, so React sees the change and persist saves it
      updateExpense: (expense) =>
        set((state) => ({
          expenses: state.expenses.map((e) => (e.id === expense.id ? expense : e)),
        })),

      deleteExpense: (id) => set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),
      resetExpenses: () => set({ expenses: mockExpenses }),
      clearExpenses: () => set({ expenses: [] }),
    }),
    {
      name: 'spendly-expenses',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ expenses: state.expenses }),
      migrate: (persisted) => persisted as { expenses: Expense[] },

      // Saved data must pass the schema before it enters the store
      merge: (persisted, current) => {
        if (persisted === undefined || persisted === null) return current;

        const raw = (persisted as { expenses?: unknown }).expenses;
        const { valid, expenses, dropped } = parseStoredExpenses(raw);

        if (!valid) {
          useStorageStatus
            .getState()
            .setProblem('Your saved expenses were in the wrong format, so the examples are shown.');
          return current;
        }

        if (dropped > 0) {
          useStorageStatus
            .getState()
            .setProblem(
              `${dropped} saved ${dropped === 1 ? 'expense was' : 'expenses were'} damaged and skipped.`
            );
        }

        return { ...current, expenses };
      },

      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.warn('Could not load expenses', error);
          useStorageStatus
            .getState()
            .markLoadFailed('Your saved expenses could not be loaded, so the examples are shown.');
        }
      },
    }
  )
);