import { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import EmptyState from '../../components/EmptyState';
import { useExpenseSummary } from '../../hooks/useExpenseSummary';
import { useSettings } from '../../context/SettingsContext';
import { useExpenseStore } from '../../store/expenseStore';
import { getCategory } from '../../constants/categories';
import { monthName } from '../../utils/format';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { text } from '../../theme/typography';

export default function Insights() {
  const { money } = useSettings();
  const expenses = useExpenseStore((state) => state.expenses);
  const [now, setNow] = useState(() => new Date());

  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
    }, [])
  );

  const { total, byCategory } = useExpenseSummary(expenses, now);

  return (
    <Screen title="Insights" subtitle={monthName(now)}>
      {byCategory.length === 0 ? (
        <EmptyState icon="pie-chart-outline" title="Nothing yet" message="No expenses this month." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {byCategory.map((item) => {
            const category = getCategory(item.id);
            const percent = Math.round((item.amount / total) * 100);

            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.row}>
                  <Ionicons name={category.icon} size={20} color={category.color} />
                  <Text style={styles.name}>{category.label}</Text>
                  <Text style={styles.value}>{money(item.amount)}</Text>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${percent}%`, backgroundColor: category.color }]} />
                </View>
                <Text style={styles.percent}>{`${percent}% of spending`}</Text>
              </View>
            );
          })}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { ...text.label, color: colors.textMain, flex: 1 },
  value: { ...text.h3, color: colors.textMain },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  percent: { ...text.caption, color: colors.textMuted },
});