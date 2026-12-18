import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useExpenseStore } from '../store/expenseStore';
import { useStorageStatus } from '../store/storageStatus';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

type Props = {
  error: Error;
  retry: () => unknown;
};

export default function ErrorFallback({ error, retry }: Props) {
  // Draws the same screen again, from nothing
  const tryAgain = () => {
    retry();
  };

  // Removes the saved data, goes back to the examples, then draws again
  const clearAndRetry = async () => {
    try {
      await AsyncStorage.multiRemove(['spendly-expenses', 'spendly-settings']);
    } catch (e) {
      console.warn('Could not clear storage', e);
    }

    useExpenseStore.getState().resetExpenses();
    useStorageStatus.getState().dismiss();
    retry();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <View style={styles.circle}>
          <Ionicons name="alert-circle" size={44} color={colors.danger} />
        </View>

        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>
          Spendly hit a problem on this screen. Your data is safe unless you choose to clear it.
        </Text>

        {__DEV__ ? <Text style={styles.detail}>{error.message}</Text> : null}

        <Pressable onPress={tryAgain} style={styles.primary}>
          <Ionicons name="refresh" size={20} color={colors.onPrimary} />
          <Text style={styles.primaryText}>Try again</Text>
        </Pressable>

        <Pressable onPress={clearAndRetry} style={styles.secondary}>
          <Text style={styles.secondaryText}>Clear saved data and try again</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  circle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.dangerTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...text.h2, color: colors.textMain, textAlign: 'center' },
  message: { ...text.body, color: colors.textMuted, textAlign: 'center' },
  detail: { ...text.caption, color: colors.danger, textAlign: 'center' },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    alignSelf: 'stretch',
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    marginTop: spacing.md,
  },
  primaryText: { ...text.button, color: colors.onPrimary },
  secondary: { paddingVertical: spacing.sm },
  secondaryText: { ...text.label, color: colors.textMuted },
});