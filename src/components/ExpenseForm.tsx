import { useRef, useState } from 'react';
import {
  Alert,
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import AuthInput from './AuthInput';
import PrimaryButton from './PrimaryButton';
import { expenseSchema, type ExpenseFormValues } from '../schemas/expenseSchema';
import type { ExpenseInput } from '../api/expensesApi';
import { toApiError } from '../api/errors';
import type { Expense } from '../types/expense';
import { categories } from '../constants/categories';
import { useSettings } from '../context/SettingsContext';
import { formatDay } from '../utils/format';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

type Props = {
  initial?: Expense;
  onSave: (input: ExpenseInput) => Promise<void>;
  onClose: () => void;
};

function daysSince(iso: string) {
  const day = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((day(new Date()) - day(new Date(iso))) / 86_400_000);
}

export default function ExpenseForm({ initial, onSave, onClose }: Props) {
  const { symbol } = useSettings();
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const busy = useRef(false);
  const startDays = initial ? daysSince(initial.date) : 0;

  const {
    control,
    handleSubmit,
    formState: { isDirty },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: initial?.title ?? '',
      amount: initial ? String(initial.amount) : '',
      category: initial?.category ?? 'food',
      daysAgo: startDays,
      note: initial?.note ?? '',
    },
    mode: 'onTouched',
  });

  const dayOptions = [
    { label: 'Today', value: 0 },
    { label: 'Yesterday', value: 1 },
    { label: '2 days ago', value: 2 },
  ];
  if (initial && !dayOptions.some((d) => d.value === startDays)) {
    dayOptions.push({ label: formatDay(initial.date), value: startDays });
  }

  const onSubmit = async (values: ExpenseFormValues) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setServerError(null);

    let date = initial && values.daysAgo === startDays ? initial.date : '';
    if (!date) {
      const d = new Date();
      d.setDate(d.getDate() - values.daysAgo);
      date = d.toISOString();
    }

    try {
      await onSave({
        title: values.title,
        amount: Number(values.amount),
        category: values.category,
        date,
        note: values.note || undefined,
      });
      onClose();
    } catch (e) {
      setServerError(toApiError(e).message);
      setSaving(false);
      busy.current = false;
    }
  };

  const submit = handleSubmit(onSubmit);

  const close = () => {
    if (!isDirty) return onClose();
    Alert.alert('Discard changes?', 'What you typed will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onClose },
    ]);
  };

  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <View style={styles.header}>
            <Text style={styles.heading}>
              {initial ? 'Edit expense' : 'Add expense'}
            </Text>
            <Pressable onPress={close} hitSlop={10}>
              <Ionicons name="close" size={26} color={colors.textMain} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {serverError ? <Text style={styles.error}>{serverError}</Text> : null}

            <AuthInput
              control={control}
              name="title"
              label="Title"
              icon="pricetag"
              placeholder="Lunch with team"
            />
            <AuthInput
              control={control}
              name="amount"
              label={`Amount (${symbol})`}
              icon="cash"
              placeholder="250"
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Category</Text>
            <Controller
              control={control}
              name="category"
              render={({ field: { value, onChange } }) => (
                <View style={styles.chips}>
                  {categories.map((c) => (
                    <Pressable
                      key={c.id}
                      onPress={() => onChange(c.id)}
                      style={[
                        styles.chip,
                        value === c.id && { borderColor: c.color },
                      ]}
                    >
                      <Ionicons name={c.icon} size={16} color={c.color} />
                      <Text style={styles.chipText}>{c.label}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />

            <Text style={styles.label}>Date</Text>
            <Controller
              control={control}
              name="daysAgo"
              render={({ field: { value, onChange } }) => (
                <View style={styles.chips}>
                  {dayOptions.map((d) => (
                    <Pressable
                      key={d.value}
                      onPress={() => onChange(d.value)}
                      style={[
                        styles.chip,
                        value === d.value && { borderColor: colors.primary },
                      ]}
                    >
                      <Text style={styles.chipText}>{d.label}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />

            <AuthInput
              control={control}
              name="note"
              label="Note (optional)"
              icon="document-text"
              placeholder="With Ravi"
            />

            <PrimaryButton
              title={initial ? 'Save changes' : 'Save expense'}
              loading={saving}
              onPress={() => submit()}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  heading: { ...text.h2, color: colors.textMain },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  label: { ...text.label, color: colors.textMuted },
  error: { ...text.bodySmall, color: colors.danger },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chipText: { ...text.label, color: colors.textMain },
});
