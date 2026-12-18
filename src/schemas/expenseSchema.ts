import { z } from 'zod';
import { categoryIds } from '../constants/categories';

export const expenseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be 2 to 40 characters.')
    .max(40, 'Title must be 2 to 40 characters.'),

  amount: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter a number like 250 or 250.50.')
    .refine((value) => Number(value) > 0 && Number(value) <= 10_000_000, 'Amount must be above 0 and at most 1 crore.'),

  category: z.enum(categoryIds),

  // 0 = today. Editing an old expense can hold a larger number.
  daysAgo: z.number().int().min(0).max(3650),

  note: z.string().trim().max(120, 'Note can be 120 characters at most.'),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;