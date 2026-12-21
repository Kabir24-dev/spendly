import { useMemo, useReducer, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  View,
  Text,
  Pressable,
  RefreshControl,
  StyleSheet,
} from 'react-native';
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
import { toApiError } from '../../api/errors';
import type { Expense } from '../../types/expense';
import { getCategory } from '../../constants/categories';
import { filterReducer, initialFilters } from '../../utils/filters';
import { isSameMonth } from '../../utils/format';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { text } from '../../theme/typography';

export default function Expenses() {
  const { money } = useSettings();
  const {
    expenses,
    loading,
    loadingMore,
    error,
    page,
    pageCount,
    total: serverTotal,
    loadExpenses,
    loadMoreExpenses,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useExpenseStore();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [filters, dispatch] = useReducer(filterReducer, initialFilters);
  const [editing, setEditing] = useState<Expense | 'new' | null>(null);

  const confirmDelete = (id: string) => {
    Alert.alert('Delete expense?', 'This removes it from your account.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteExpense(id).catch((e) =>
            Alert.alert('Not deleted', toApiError(e).message)
          );
        },
      },
    ]);
  };

  const results = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    const matches = expenses.filter((e) => {
      if (filters.category !== 'all' && e.category !== filters.category) return false;
      if (filters.period === 'month' && !isSameMonth(e.date)) return false;
      const searchable = `${e.title} ${getCategory(e.category).label} ${e.note ?? ''}`;
      return searchable.toLowerCase().includes(q);
    });
    return matches.sort((a, b) =>
      filters.sort === 'highest'
        ? b.amount - a.amount
        : b.date.localeCompare(a.date)
    );
  }, [expenses, debouncedQuery, filters]);

  const total = results.reduce((sum, e) => sum + e.amount, 0);
  const hasMore = page < pageCount;
  const countLabel =
    serverTotal > expenses.length
      ? `${results.length} shown · ${serverTotal} total · ${money(total)}`
      : `${results.length} of ${expenses.length} entries · ${money(total)}`;

  const emptyMessage = expenses.length
    ? 'Change the search or tap Reset.'
    : 'Tap + to add an expense.';

  const emptyView = loading ? (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>Loading expenses...</Text>
    </View>
  ) : (
    <EmptyState
      icon="wallet-outline"
      title="Nothing to show"
      message={emptyMessage}
    />
  );

  const footerView = loadingMore ? (
    <View style={styles.footer}>
      <ActivityIndicator size="small" color={colors.primary} />
    </View>
  ) : hasMore && expenses.length > 0 ? (
    <Pressable onPress={loadMoreExpenses} style={styles.footer}>
      <Text style={styles.loadMoreText}>Load more</Text>
    </Pressable>
  ) : undefined;

  return (
    <Screen title="Expenses" subtitle={countLabel}>
      <View style={styles.top}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search title or category"
        />
        <FilterBar filters={filters} dispatch={dispatch} />
        {error ? (
          <Pressable
            onPress={hasMore && expenses.length > 0 ? loadMoreExpenses : loadExpenses}
            style={styles.errorBanner}
          >
            <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
            <Text style={styles.errorText}>{`${error} Tap to retry.`}</Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable onPress={() => setEditing(item)}>
            <ExpenseRow expense={item} onDelete={confirmDelete} />
          </Pressable>
        )}
        refreshControl={
          <RefreshControl
            refreshing={loading && expenses.length > 0}
            onRefresh={loadExpenses}
            tintColor={colors.primary}
          />
        }
        onEndReached={() => {
          if (hasMore && !loading && !loadingMore && !error) {
            loadMoreExpenses();
          }
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={footerView}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={emptyView}
      />

      <Pressable onPress={() => setEditing('new')} style={styles.fab}>
        <Ionicons name="add" size={30} color={colors.onPrimary} />
      </Pressable>

      {editing ? (
        <ExpenseForm
          initial={editing === 'new' ? undefined : editing}
          onSave={(input) =>
            editing === 'new'
              ? addExpense(input)
              : updateExpense(editing.id, input)
          }
          onClose={() => setEditing(null)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  loadingText: { ...text.bodySmall, color: colors.textMuted },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },
  errorText: { ...text.bodySmall, color: colors.danger, flex: 1 },
  footer: { alignItems: 'center', paddingVertical: spacing.md },
  loadMoreText: { ...text.label, color: colors.primary },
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
