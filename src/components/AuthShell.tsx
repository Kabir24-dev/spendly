import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

type Props = {
  title: string;
  subtitle: string;
  error?: string | null;
  notice?: string | null;
  footer: ReactNode;
  children: ReactNode;
};

export default function AuthShell({ title, subtitle, error, notice, footer, children }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Ionicons name="wallet" size={48} color={colors.primary} />
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          {notice ? <Text style={[styles.banner, styles.notice]}>{notice}</Text> : null}
          {error ? <Text style={[styles.banner, styles.error]}>{error}</Text> : null}

          <View style={styles.form}>{children}</View>
          <View style={styles.footer}>{footer}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.lg },
  header: { alignItems: 'center', gap: spacing.sm },
  title: { ...text.h1, color: colors.textMain, textAlign: 'center' },
  subtitle: { ...text.body, color: colors.textMuted, textAlign: 'center' },
  banner: { ...text.bodySmall, color: colors.textMain, padding: spacing.md, borderRadius: radius.md },
  notice: { backgroundColor: colors.warningTint },
  error: { backgroundColor: colors.dangerTint },
  form: { gap: spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs },
});