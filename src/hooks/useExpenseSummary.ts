import { useMemo } from 'react';
import type { Expense } from '../types/expense';
import type { CategoryId } from '../constants/categories';
import { isSameMonth } from '../utils/format';

export function useExpenseSummary(expenses: Expense[], now: Date) {
  return useMemo(() => {
    const thisMonth = expenses.filter((e) => isSameMonth(e.date, now));
    const total = thisMonth.reduce((sum, e) => sum + e.amount, 0);

    const sums = new Map<CategoryId, number>();
    for (const e of thisMonth) {
      sums.set(e.category, (sums.get(e.category) ?? 0) + e.amount);
    }

    // Biggest category first
    const byCategory = Array.from(sums, ([id, amount]) => ({ id, amount })).sort(
      (a, b) => b.amount - a.amount
    );

    return { total, count: thisMonth.length, byCategory, top: byCategory[0] ?? null };
  }, [expenses, now]);
}