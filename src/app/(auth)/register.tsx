import { useRef, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { Link, type Href } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import AuthShell from '../../components/AuthShell';
import AuthInput from '../../components/AuthInput';
import PrimaryButton from '../../components/PrimaryButton';
import { useAuth } from '../../context/AuthContext';
import { toApiError } from '../../api/errors';
import { registerSchema, type RegisterValues } from '../../schemas/authSchema';
import { colors } from '../../theme/colors';
import { text } from '../../theme/typography';

export default function RegisterScreen() {
  const { signUp, clearNotice } = useAuth();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const busy = useRef(false);

  const { control, handleSubmit } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', email: '', password: '', confirm: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values: RegisterValues) => {
    if (busy.current) return;
    busy.current = true;
    setServerError(null);
    clearNotice();
    setLoading(true);
    try {
      await signUp(values.username.trim(), values.email.toLowerCase(), values.password);
    } catch (e) {
      setServerError(toApiError(e).message);
      setLoading(false);
      busy.current = false;
    }
  };

  const submit = handleSubmit(onSubmit);

  return (
    <AuthShell
      title="Create your account"
      subtitle="Sign up to use Spendly"
      error={serverError}
      footer={
        <>
          <Text style={styles.muted}>Already have an account?</Text>
          <Link href={'/login' as Href} style={styles.link}>Log in</Link>
        </>
      }
    >
      <AuthInput control={control} name="username" label="Name" icon="person"
        placeholder="Your name" autoCorrect={false} />
      <AuthInput control={control} name="email" label="Email" icon="mail"
        placeholder="you@example.com" keyboardType="email-address"
        autoCapitalize="none" autoCorrect={false} />
      <AuthInput control={control} name="password" label="Password" icon="lock-closed"
        placeholder="At least 8 characters" password autoCapitalize="none" />
      <AuthInput control={control} name="confirm" label="Repeat password" icon="shield-checkmark"
        placeholder="Type it again" password autoCapitalize="none"
        returnKeyType="done" onSubmitEditing={() => submit()} />
      <PrimaryButton title="Create account" loading={loading} onPress={() => submit()} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  muted: { ...text.bodySmall, color: colors.textMuted },
  link: { ...text.label, color: colors.primary },
});