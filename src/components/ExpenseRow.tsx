import { memo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Expense } from '../types/expense';
import { getCategory } from '../constants/categories';
import { useSettings } from '../context/SettingsContext';
import { formatDay } from '../utils/format';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

type Props = {
  expense: Expense;
  onEdit?: (expense: Expense) => void; // optional: Home has no edit tap
  onDelete?: (id: string) => void;     // optional: Home has no delete button
};

function ExpenseRow({ expense, onEdit, onDelete }: Props) {
  const category = getCategory(expense.category);
  const { money } = useSettings();

  return (
    <Pressable
      onPress={onEdit ? () => onEdit(expense) : undefined}
      disabled={!onEdit}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: `${category.color}26` }]}>
        <Ionicons name={category.icon} size={22} color={category.color} />
      </View>

      <View style={styles.middle}>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={styles.meta}>{`${category.label} · ${formatDay(expense.date)}`}</Text>
      </View>

      <Text style={styles.amount}>{`-${money(expense.amount)}`}</Text>

      {onDelete ? (
        <Pressable onPress={() => onDelete(expense.id)} hitSlop={10}>
          <Ionicons name="trash-outline" size={20} color={colors.danger} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

export default memo(ExpenseRow);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  middle: { flex: 1, gap: 2 },
  title: { ...text.label, fontSize: 16, color: colors.textMain },
  meta: { ...text.caption, color: colors.textMuted },
  amount: { ...text.label, fontSize: 16, color: colors.textMain },
});
