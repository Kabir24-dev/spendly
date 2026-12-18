import type { Expense } from '../types/expense';

// A date n days before now, so the data always looks recent
function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export const mockExpenses: Expense[] = [
  { id: '1', title: 'Lunch with team', amount: 220, category: 'food', date: daysAgo(0) },
  { id: '2', title: 'Auto to office', amount: 80, category: 'transport', date: daysAgo(0) },
  { id: '3', title: 'Groceries', amount: 1250, category: 'food', date: daysAgo(1) },
  { id: '4', title: 'Phone recharge', amount: 299, category: 'bills', date: daysAgo(2) },
  { id: '5', title: 'New headphones', amount: 1999, category: 'shopping', date: daysAgo(3) },
  { id: '6', title: 'Pharmacy', amount: 340, category: 'health', date: daysAgo(4) },
  { id: '7', title: 'Movie tickets', amount: 500, category: 'fun', date: daysAgo(5) },
  { id: '8', title: 'Electricity bill', amount: 1850, category: 'bills', date: daysAgo(6) },
  { id: '9', title: 'Coffee', amount: 150, category: 'food', date: daysAgo(7) },
  { id: '10', title: 'Fuel', amount: 900, category: 'transport', date: daysAgo(8) },
  { id: '11', title: 'T-shirt', amount: 799, category: 'shopping', date: daysAgo(10) },
  { id: '12', title: 'Online course', amount: 1499, category: 'other', date: daysAgo(12) },
  { id: '13', title: 'Doctor visit', amount: 600, category: 'health', date: daysAgo(14) },
  { id: '14', title: 'Dinner out', amount: 1100, category: 'food', date: daysAgo(16) },
  { id: '15', title: 'Internet bill', amount: 799, category: 'bills', date: daysAgo(20) },
  { id: '16', title: 'Taxi', amount: 450, category: 'transport', date: daysAgo(25) },
  { id: '17', title: 'Birthday gift', amount: 1200, category: 'shopping', date: daysAgo(33) },
];  