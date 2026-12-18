import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Ionicons>['name'];

// One list of ids: the TypeScript type and the Zod schema both come from it
export const categoryIds = [
  'food',
  'transport',
  'shopping',
  'bills',
  'health',
  'fun',
  'education',
  'other',
] as const;

export type CategoryId = (typeof categoryIds)[number];

export type Category = {
  id: CategoryId;
  label: string;
  icon: IconName;
  color: string;
};

export const categories: Category[] = [
  { id: 'food', label: 'Food', icon: 'restaurant', color: '#FB923C' },
  { id: 'transport', label: 'Transport', icon: 'car', color: '#60A5FA' },
  { id: 'shopping', label: 'Shopping', icon: 'bag', color: '#F472B6' },
  { id: 'bills', label: 'Bills', icon: 'receipt', color: '#A78BFA' },
  { id: 'health', label: 'Health', icon: 'medkit', color: '#22D3EE' },
  { id: 'fun', label: 'Fun', icon: 'film', color: '#FACC15' },
  { id: 'education', label: 'Education', icon: 'school', color: '#34D399' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal', color: '#94A3B8' },
];

// Look a category up by its id. If it is not found, use "other".
export function getCategory(id: CategoryId): Category {
  return categories.find((c) => c.id === id) ?? categories.find((c) => c.id === 'other')!;
}