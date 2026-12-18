import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStorageStatus } from '../store/storageStatus';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

export default function StorageNotice() {
  const problem = useStorageStatus((state) => state.problem);
  const dismiss = useStorageStatus((state) => state.dismiss);

  if (!problem) return null;

  return (
    <View style={styles.box}>
      <Ionicons name="warning" size={20} color={colors.warning} />
      <Text style={styles.text}>{problem}</Text>
      <Pressable onPress={dismiss} hitSlop={10}>
        <Ionicons name="close" size={20} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.warningTint,
  },
  text: { ...text.bodySmall, color: colors.textMain, flex: 1 },
});