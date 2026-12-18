import { useCallback, useMemo, useReducer, useState } from 'react';
import { Alert, FlatList, View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import SearchBar from '../../components/SearchBar';
import FilterBar from '../../components/FilterBar';
import ExpenseRow from '../../components/ExpenseRow';
import ExpenseForm from '../../components/ExpenseForm';
import EmptyState from '../../components/EmptyState';
import { useDebounce } from '../../hooks/useDebounce';
import { useSettings } from '../../context/SettingsContext';
import { useExpenseStore } from '../../store/expenseStore';
import type { Expense } from '../../types/expense';
import { getCategory } from '../../constants/categories';
import { filterReducer, initialFilters } from '../../utils/filters';
import { isSameMonth } from '../../utils/format';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export default function Expenses() {
  const { money } = useSettings();

  // One selector for each piece of the store
  const expenses = useExpenseStore((state) => state.expenses);
  const addExpense = useExpenseStore((state) => state.addExpense);
  const updateExpense = useExpenseStore((state) => state.updateExpense);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const resetExpenses = useExpenseStore((state) => state.resetExpenses);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [filters, dispatch] = useReducer(filterReducer, initialFilters);

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert('Delete expense?', 'This removes it from the list.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
      ]);
    },
    [deleteExpense]
  );

  // A stable function, so the memo rows do not redraw for nothing
  const handleEdit = useCallback((expense: Expense) => setEditing(expense), []);

  const handleSave = (expense: Expense) => {
    addExpense(expense);
    setQuery('');
    dispatch({ type: 'reset' });
    setAdding(false);
  };

  const handleSaveEdit = (expense: Expense) => {
    updateExpense(expense);
    setEditing(null);
  };

  const results = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();

    const matches = expenses.filter((e) => {
      if (filters.category !== 'all' && e.category !== filters.category) return false;
      if (filters.period === 'month' && !isSameMonth(e.date)) return false;
      if (!q) return true;

      const searchable = `${e.title} ${getCategory(e.category).label} ${e.note ?? ''}`;
      return searchable.toLowerCase().includes(q);
    });

    return matches.sort((a, b) =>
      filters.sort === 'highest' ? b.amount - a.amount : b.date.localeCompare(a.date)
    );
  }, [expenses, debouncedQuery, filters]);

  const total = useMemo(() => results.reduce((sum, e) => sum + e.amount, 0), [results]);

  return (
    <Screen
      title="Expenses"
      subtitle={`${results.length} of ${expenses.length} entries · ${money(total)}`}
      right={
        <Pressable onPress={resetExpenses} hitSlop={10}>
          <Ionicons name="refresh" size={24} color={colors.primary} />
        </Pressable>
      }
    >
      <View style={styles.top}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search title or category" />
        <FilterBar filters={filters} dispatch={dispatch} />
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ExpenseRow expense={item} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          expenses.length === 0 ? (
            <EmptyState
              icon="wallet-outline"
              title="No expenses yet"
              message="Tap the plus button to add your first one."
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title="No matches"
              message="Change the search or the filters."
            />
          )
        }
      />

      <Pressable onPress={() => setAdding(true)} style={styles.fab}>
        <Ionicons name="add" size={30} color={colors.onPrimary} />
      </Pressable>

      {adding ? <ExpenseForm onSave={handleSave} onClose={() => setAdding(false)} /> : null}

      {editing ? (
        <ExpenseForm
          key={editing.id}
          initial={editing}
          onSave={handleSaveEdit}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  list: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: 96, gap: spacing.sm },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});