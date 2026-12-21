import { api } from './client';
import { categories, type CategoryId } from '../constants/categories';
import type { Expense } from '../types/expense';
import type { StrapiExpense, StrapiList, StrapiOne } from './types';

// What we send when creating or changing an expense: everything except the id
export type ExpenseInput = Omit<Expense, 'id'>;

export type PaginatedExpenses = {
  items: Expense[];
  page: number;
  pageCount: number;
  total: number;
};

const validCategories = new Set<string>(categories.map((c) => c.id));

// Strapi's shape -> the shape the whole app already uses
function toExpense(item: StrapiExpense): Expense {
  return {
    id: item.documentId, // Strapi 5 uses documentId in URLs, so it becomes our id
    title: item.title,
    amount: Number(item.amount),
    category: (validCategories.has(item.category) ? item.category : 'other') as CategoryId,
    date: item.date,
    note: item.note ?? undefined, // null becomes "no note"
  };
}

// Our shape -> what Strapi expects: everything wrapped in { data: ... }
function toPayload(input: ExpenseInput) {
  return {
    data: {
      title: input.title,
      amount: input.amount,
      category: input.category,
      date: input.date,
      note: input.note ?? null,
    },
  };
}

export async function fetchExpensesPage(
  page = 1,
  pageSize = 15
): Promise<PaginatedExpenses> {
  const { data } = await api.get<StrapiList<StrapiExpense>>('/expenses', {
    params: {
      sort: 'date:desc',
      'pagination[page]': page,
      'pagination[pageSize]': pageSize,
    },
  });

  const pagination = data.meta?.pagination;
  return {
    items: data.data.map(toExpense),
    page: pagination?.page ?? page,
    pageCount: pagination?.pageCount ?? 1,
    total: pagination?.total ?? data.data.length,
  };
}

export async function fetchExpenses(): Promise<Expense[]> {
  const result = await fetchExpensesPage(1, 100);
  return result.items;
}

export async function createExpense(input: ExpenseInput): Promise<Expense> {
  const { data } = await api.post<StrapiOne<StrapiExpense>>('/expenses', toPayload(input));
  return toExpense(data.data);
}

export async function updateExpense(id: string, input: ExpenseInput): Promise<Expense> {
  const { data } = await api.put<StrapiOne<StrapiExpense>>(`/expenses/${id}`, toPayload(input));
  return toExpense(data.data);
}

export async function deleteExpense(id: string): Promise<void> {
  await api.delete(`/expenses/${id}`); // Strapi answers 204 with no body
}
