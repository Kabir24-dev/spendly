import type { CategoryId } from '../constants/categories';

export type Expense = {
  id: string;
  title: string;
  amount: number;    // in the main unit of the currency, like 250.5
  category: CategoryId;
  date: string;      // text like 2026-12-17T12:00:00.000Z
  note?: string;     // the ? means optional
};