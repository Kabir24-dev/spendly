import type { ComponentRef, Ref } from 'react';
import { View, Text, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Controller, type Control } from 'react-hook-form';
import type { ExpenseFormValues } from '../types/expenseForm';
import type { IconName } from '../constants/categories';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text, fonts } from '../theme/typography';

type Props = Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur' | 'style'> & {
  control: Control<ExpenseFormValues>;
  name: 'title' | 'amount' | 'note';
  label: string;
  icon: IconName;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
};

export default function FormInput({ control, name, label, icon, inputRef, ...inputProps }: Props) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <View style={styles.wrap}>
          <View style={styles.labelRow}>
            <Ionicons name={icon} size={16} color={colors.textMuted} />
            <Text style={styles.label}>{label}</Text>
          </View>

          <TextInput
            ref={inputRef}
            style={[styles.input, error && styles.inputError]}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.primary}
            {...inputProps}
          />

          {error?.message ? <Text style={styles.error}>{error.message}</Text> : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { ...text.label, color: colors.textMuted },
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
  inputError: { borderColor: colors.danger },
  error: { ...text.caption, color: colors.danger },
});