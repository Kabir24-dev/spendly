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
import { loginSchema, type LoginValues } from '../../schemas/authSchema';
import { colors } from '../../theme/colors';
import { text } from '../../theme/typography';

export default function LoginScreen() {
  const { signIn, notice, clearNotice } = useAuth();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const busy = useRef(false); // blocks a double tap

  const { control, handleSubmit } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values: LoginValues) => {
    if (busy.current) return;
    busy.current = true;
    setServerError(null);
    clearNotice();
    setLoading(true);
    try {
      await signIn(values.email.toLowerCase(), values.password);
      // No navigation here: the route guard does it
    } catch (e) {
      setServerError(toApiError(e).message);
      setLoading(false);
      busy.current = false;
    }
  };

  const submit = handleSubmit(onSubmit);

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see your expenses"
      error={serverError}
      notice={notice}
      footer={
        <>
          <Text style={styles.muted}>New to Spendly?</Text>
          <Link href={'/register' as Href} style={styles.link}>Create an account</Link>
        </>
      }
    >
      <AuthInput control={control} name="email" label="Email" icon="mail"
        placeholder="you@example.com" keyboardType="email-address"
        autoCapitalize="none" autoCorrect={false} />
      <AuthInput control={control} name="password" label="Password" icon="lock-closed"
        placeholder="Your password" password autoCapitalize="none"
        returnKeyType="done" onSubmitEditing={() => submit()} />
      <PrimaryButton title="Log in" loading={loading} onPress={() => submit()} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  muted: { ...text.bodySmall, color: colors.textMuted },
  link: { ...text.label, color: colors.primary },
});