import { useState } from 'react';
import { Alert, View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import { DEFAULT_BUDGET, useSettings } from '../../context/SettingsContext';
import { useExpenseStore } from '../../store/expenseStore';
import { currencyInfo, type CurrencyCode } from '../../utils/format';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import { text, fonts } from '../../theme/typography';

const currencies = Object.keys(currencyInfo) as CurrencyCode[];

export default function Settings() {
  const { name, setName, currency, setCurrency, budget, setBudget, resetSettings, symbol } = useSettings();
  const clearExpenses = useExpenseStore((state) => state.clearExpenses);

  const [nameText, setNameText] = useState(name);
  const [budgetText, setBudgetText] = useState(String(budget));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const save = () => {
    const value = Number(budgetText.trim());
    if (!/^\d+$/.test(budgetText.trim()) || value < 1) {
      setMessage({ ok: false, text: 'Budget must be a whole number above 0.' });
      return;
    }
    setName(nameText.trim());
    setBudget(value);
    setMessage({ ok: true, text: 'Settings saved.' });
  };

  const clearAll = () => {
    Alert.alert('Clear all data?', 'This removes every expense and resets your settings.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          clearExpenses();
          resetSettings();
          setNameText('');
          setBudgetText(String(DEFAULT_BUDGET));
          setMessage(null);
        },
      },
    ]);
  };

  return (
    <Screen title="Settings" subtitle="Your preferences">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.label}>Your name</Text>
          <TextInput
            style={styles.input}
            value={nameText}
            onChangeText={setNameText}
            placeholder="Kabir"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>{`Monthly budget (${symbol})`}</Text>
          <TextInput
            style={styles.input}
            value={budgetText}
            onChangeText={setBudgetText}
            keyboardType="number-pad"
            placeholder="20000"
            placeholderTextColor={colors.textMuted}
          />

          {message ? (
            <View style={[styles.notice, { backgroundColor: message.ok ? colors.primaryTint : colors.dangerTint }]}>
              <Ionicons
                name={message.ok ? 'checkmark-circle' : 'alert-circle'}
                size={20}
                color={message.ok ? colors.primary : colors.danger}
              />
              <Text style={styles.noticeText}>{message.text}</Text>
            </View>
          ) : null}

          <Pressable onPress={save} style={styles.button}>
            <Ionicons name="save" size={20} color={colors.onPrimary} />
            <Text style={styles.buttonText}>Save changes</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Currency</Text>
          <Text style={styles.hint}>Changes the symbol only. Amounts are not converted.</Text>
          <View style={styles.chips}>
            {currencies.map((code) => (
              <Pressable
                key={code}
                onPress={() => setCurrency(code)}
                style={[styles.chip, currency === code && { borderColor: colors.primary }]}
              >
                <Text style={styles.chipText}>{`${currencyInfo[code].symbol}  ${currencyInfo[code].label}`}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable onPress={clearAll} style={styles.danger}>
          <Ionicons name="trash-outline" size={20} color={colors.danger} />
          <Text style={styles.dangerText}>Clear all data</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  label: { ...text.label, color: colors.textMuted },
  hint: { ...text.caption, color: colors.textMuted },
  input: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.textMain,
  },
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md },
  noticeText: { ...text.bodySmall, color: colors.textMain, flex: 1 },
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
  chips: { gap: spacing.sm },
  chip: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  chipText: { ...text.label, color: colors.textMain },
  danger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.dangerTint,
  },
  dangerText: { ...text.button, color: colors.danger },
});