import { useRef, type ComponentRef } from 'react';
import {
  Alert,
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import FormInput from './FormInput';
import { expenseSchema, type ExpenseFormValues } from '../schemas/expenseSchema';
import type { Expense } from '../types/expense';
import { categories, type IconName } from '../constants/categories';
import { useSettings } from '../context/SettingsContext';
import { newId } from '../utils/id';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

type Props = {
  onSave: (expense: Expense) => void;
  onClose: () => void;
  initial?: Expense; // present = edit mode, missing = add mode
};

const dayOptions = [
  { label: 'Today', value: 0 },
  { label: 'Yesterday', value: 1 },
  { label: '2 days ago', value: 2 },
];

// How many whole days ago an ISO date is
function daysSince(iso: string) {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.max(0, Math.round((start(new Date()) - start(new Date(iso))) / 86_400_000));
}

function Label({ icon, children }: { icon: IconName; children: string }) {
  return (
    <View style={styles.labelRow}>
      <Ionicons name={icon} size={16} color={colors.textMuted} />
      <Text style={styles.label}>{children}</Text>
    </View>
  );
}

export default function ExpenseForm({ onSave, onClose, initial }: Props) {
  const { symbol } = useSettings();
  const isEdit = initial !== undefined;
  const initialDays = initial ? daysSince(initial.date) : 0;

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
      daysAgo: initialDays,
      note: initial?.note ?? '',
    },
    mode: 'onTouched',
  });

  const amountRef = useRef<ComponentRef<typeof TextInput>>(null);
  const noteRef = useRef<ComponentRef<typeof TextInput>>(null);

  // A flag that survives redraws without causing one: blocks a second tap on Save
  const savedRef = useRef(false);

  const onSubmit = (values: ExpenseFormValues) => {
    if (savedRef.current) return;
    savedRef.current = true;

    // The date chips only reach 2 days back, so an older expense keeps its real date
    // unless the person picks a chip
    let isoDate: string;
    if (initial && values.daysAgo === initialDays) {
      isoDate = initial.date;
    } else {
      const date = new Date();
      date.setDate(date.getDate() - values.daysAgo);
      isoDate = date.toISOString();
    }

    onSave({
      id: initial?.id ?? newId(),
      title: values.title,
      amount: Number(values.amount),
      category: values.category,
      date: isoDate,
      note: values.note || undefined,
    });
  };

  const submit = handleSubmit(onSubmit);

  // Ask before throwing typed text away (used by the X button and the Android back button)
  const requestClose = () => {
    if (!isDirty) {
      onClose();
      return;
    }
    Alert.alert(isEdit ? 'Discard changes?' : 'Discard this expense?', 'What you typed will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onClose },
    ]);
  };

  return (
    <Modal visible animationType="slide" onRequestClose={requestClose}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <View style={styles.header}>
            <Text style={styles.heading}>{isEdit ? 'Edit expense' : 'Add expense'}</Text>
            <Pressable onPress={requestClose} hitSlop={10}>
              <Ionicons name="close" size={26} color={colors.textMain} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <FormInput
              control={control}
              name="title"
              label="Title"
              icon="pricetag"
              placeholder="Lunch with team"
              returnKeyType="next"
              onSubmitEditing={() => amountRef.current?.focus()}
            />

            <FormInput
              control={control}
              name="amount"
              label={`Amount (${symbol})`}
              icon="cash"
              inputRef={amountRef}
              placeholder="250"
              keyboardType="decimal-pad"
              returnKeyType="next"
              onSubmitEditing={() => noteRef.current?.focus()}
            />

            <Label icon="grid">Category</Label>
            <Controller
              control={control}
              name="category"
              render={({ field: { value, onChange } }) => (
                <View style={styles.chips}>
                  {categories.map((c) => (
                    <Pressable
                      key={c.id}
                      onPress={() => onChange(c.id)}
                      style={[styles.chip, value === c.id && { borderColor: c.color }]}
                    >
                      <Ionicons name={c.icon} size={16} color={c.color} />
                      <Text style={styles.chipText}>{c.label}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />

            <Label icon="calendar">Date</Label>
            <Controller
              control={control}
              name="daysAgo"
              render={({ field: { value, onChange } }) => (
                <View style={styles.chips}>
                  {dayOptions.map((d) => (
                    <Pressable
                      key={d.value}
                      onPress={() => onChange(d.value)}
                      style={[styles.chip, value === d.value && { borderColor: colors.primary }]}
                    >
                      <Text style={styles.chipText}>{d.label}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />

            <FormInput
              control={control}
              name="note"
              label="Note (optional)"
              icon="document-text"
              inputRef={noteRef}
              placeholder="With Ravi"
              returnKeyType="done"
              onSubmitEditing={() => submit()}
            />

            <Pressable onPress={() => submit()} style={styles.button}>
              <Ionicons name="checkmark" size={20} color={colors.onPrimary} />
              <Text style={styles.buttonText}>{isEdit ? 'Save changes' : 'Save expense'}</Text>
            </Pressable>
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
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { ...text.label, color: colors.textMuted },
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
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    marginTop: spacing.sm,
  },
  buttonText: { ...text.button, color: colors.onPrimary },
});