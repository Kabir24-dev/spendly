import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import ExpenseRow from '../../components/ExpenseRow';
import { useExpenseSummary } from '../../hooks/useExpenseSummary';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { useExpenseStore } from '../../store/expenseStore';
import { getCategory } from '../../constants/categories';
import { getGreeting, monthName } from '../../utils/format';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { text } from '../../theme/typography';

export default function Home() {
  const router = useRouter();
  const { name, budget, money } = useSettings();
  const { user, signOut } = useAuth();
  const expenses = useExpenseStore((state) => state.expenses);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
    }, [])
  );

  const summary = useExpenseSummary(expenses, now);

  const recent = useMemo(
    () => [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [expenses]
  );

  const confirmLogout = () => {
    Alert.alert('Log out?', user?.email ?? '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  const ratio = summary.total / budget;
  const percent = Math.min(100, Math.round(ratio * 100));
  const left = budget - summary.total;
  const barColor = ratio >= 1 ? colors.danger : ratio >= 0.8 ? colors.warning : colors.primary;
  const statusText = left >= 0 ? `${money(left)} left` : `${money(-left)} over budget`;
  const topCategory = summary.top ? getCategory(summary.top.id) : null;
  const displayName = name || user?.username;
  const greeting = displayName ? `${getGreeting(now)}, ${displayName}` : getGreeting(now);

  return (
    <Screen
      title={greeting}
      subtitle={monthName(now)}
      right={
        <Pressable onPress={confirmLogout} style={styles.avatar} accessibilityLabel="Log out">
          <Ionicons name="log-out-outline" size={22} color={colors.onPrimary} />
        </Pressable>
      }
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.label}>Spent this month</Text>
          <Text style={styles.amount}>{money(summary.total)}</Text>
          <Text style={styles.muted}>{`of ${money(budget)} budget · ${summary.count} expenses`}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%`, backgroundColor: barColor }]} />
          </View>
          <View style={styles.between}>
            <Text style={[styles.label, { color: barColor }]}>{statusText}</Text>
            <Text style={styles.muted}>{`${Math.round(ratio * 100)}%`}</Text>
          </View>
        </View>

        {topCategory && summary.top ? (
          <View style={styles.topCard}>
            <View style={[styles.topIcon, { backgroundColor: `${topCategory.color}26` }]}>
              <Ionicons name={topCategory.icon} size={22} color={topCategory.color} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Top category</Text>
              <Text style={styles.big}>{topCategory.label}</Text>
            </View>
            <Text style={styles.big}>{money(summary.top.amount)}</Text>
          </View>
        ) : null}

        <View style={styles.between}>
          <Text style={styles.big}>Recent</Text>
          <Pressable onPress={() => router.navigate('/expenses' as Href)} hitSlop={8}>
            <Text style={styles.link}>See all</Text>
          </Pressable>
        </View>
        {recent.map((e) => (
          <ExpenseRow key={e.id} expense={e} />
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm },
  flex: { flex: 1 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  label: { ...text.label, color: colors.textMuted },
  amount: { ...text.amount, color: colors.textMain },
  muted: { ...text.bodySmall, color: colors.textMuted },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  fill: { height: '100%', borderRadius: radius.pill },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  topIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  big: { ...text.h3, color: colors.textMain },
  link: { ...text.label, color: colors.primary },
});