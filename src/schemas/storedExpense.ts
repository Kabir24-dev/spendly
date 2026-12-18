import { z } from 'zod';
import { categoryIds } from '../constants/categories';
import type { Expense } from '../types/expense';

// What ONE saved expense must look like
const storedExpenseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  amount: z.number().positive().max(1_000_000_000),

  // An unknown category (say, from a newer app version) becomes "other" instead of losing the expense
  category: z.enum(categoryIds).catch('other'),

  date: z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid date'),
  note: z.string().optional(),
});

// Takes anything, and gives back the expenses that are good
export function parseStoredExpenses(raw: unknown): {
  valid: boolean;
  expenses: Expense[];
  dropped: number;
} {
  // If it isn't even a list, none of it can be used
  if (!Array.isArray(raw)) return { valid: false, expenses: [], dropped: 0 };

  const expenses: Expense[] = [];
  for (const item of raw) {
    const result = storedExpenseSchema.safeParse(item);
    if (result.success) expenses.push(result.data);
  }

  return { valid: true, expenses, dropped: raw.length - expenses.length };
}