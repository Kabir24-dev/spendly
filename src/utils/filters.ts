import type { CategoryId } from '../constants/categories';

export type Filters = {
  category: CategoryId | 'all';
  period: 'all' | 'month';
  sort: 'newest' | 'highest';
};

export type FilterAction =
  | { type: 'setCategory'; category: Filters['category'] }
  | { type: 'togglePeriod' }
  | { type: 'toggleSort' }
  | { type: 'reset' };

export const initialFilters: Filters = { category: 'all', period: 'all', sort: 'newest' };

// (old state, action) => new state. Never change the old one.
export function filterReducer(state: Filters, action: FilterAction): Filters {
  switch (action.type) {
    case 'setCategory':
      return { ...state, category: action.category };
    case 'togglePeriod':
      return { ...state, period: state.period === 'all' ? 'month' : 'all' };
    case 'toggleSort':
      return { ...state, sort: state.sort === 'newest' ? 'highest' : 'newest' };
    case 'reset':
      return initialFilters;
  }
}