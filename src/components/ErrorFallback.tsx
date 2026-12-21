import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useExpenseStore } from '../store/expenseStore';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

type Props = {
  error: Error;
  retry: () => void;
};

export default function ErrorFallback({ error, retry }: Props) {
  const handleReset = () => {
    useExpenseStore.getState().clearExpenses();
    retry();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Ionicons name="alert-circle" size={48} color={colors.danger} />
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>{error.message}</Text>

        <Pressable style={styles.button} onPress={retry}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={handleReset}>
          <Text style={styles.secondaryText}>Clear cache & retry</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: { ...text.h2, color: colors.textMain, textAlign: 'center' },
  message: { ...text.bodySmall, color: colors.textMuted, textAlign: 'center' },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  buttonText: { ...text.label, color: '#fff' },
  secondaryButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  secondaryText: { ...text.label, color: colors.textMuted },
});
