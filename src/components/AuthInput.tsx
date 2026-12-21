import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import type { IconName } from '../constants/categories';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text, fonts } from '../theme/typography';

type Props<T extends FieldValues> = Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur' | 'style'> & {
  control: Control<T>;
  name: Path<T>;
  label: string;
  icon: IconName;
  password?: boolean;
};

export default function AuthInput<T extends FieldValues>({
  control, name, label, icon, password = false, ...inputProps
}: Props<T>) {
  const [hidden, setHidden] = useState(true);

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

          <View style={[styles.box, error && styles.boxError]}>
            <TextInput
              style={styles.input}
              value={String(value ?? '')}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholderTextColor={colors.textMuted}
              selectionColor={colors.primary}
              secureTextEntry={password && hidden}
              {...inputProps}
            />
            {password ? (
              <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
                <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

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
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  boxError: { borderColor: colors.danger },
  input: { flex: 1, paddingVertical: 12, fontFamily: fonts.body, fontSize: 16, color: colors.textMain },
  error: { ...text.caption, color: colors.danger },
});