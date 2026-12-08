import { ComponentRef, useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TextField } from '../../components/TextField';
import { TextLink } from '../../components/TextLink';
import { RootStackParamList } from '../../navigation/types';
import { spacing } from '../../theme';
import { AuthScreenLayout, FormMessage } from './AuthScreenLayout';
import { useAuth } from './AuthContext';
import { LoginFormValues, loginSchema } from './loginSchema';

type TextInputRef = ComponentRef<typeof TextInput>;
type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputRef>(null);

  const notice = route.params?.notice;
  const handedOverIdentifier = route.params?.identifier;

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: handedOverIdentifier ?? '', password: '' },
  });

  // Coming back from Register / Forgot password: prefill the email, clear any old password.
  useEffect(() => {
    if (handedOverIdentifier) {
      setValue('identifier', handedOverIdentifier);
      setValue('password', '');
      setFormError(null);
    }
  }, [handedOverIdentifier, notice, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signIn(values);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    }
  });

  return (
    <AuthScreenLayout title="Kite Rider" subtitle="Log in with your email and password.">
      <Card style={styles.form}>
        {notice ? <FormMessage tone="success">{notice}</FormMessage> : null}

        <Controller
          control={control}
          name="identifier"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Email"
              placeholder="you@example.com"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.identifier?.message}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              ref={passwordRef}
              label="Password"
              placeholder="Your password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              returnKeyType="go"
              onSubmitEditing={() => {
                void onSubmit();
              }}
            />
          )}
        />

        {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}

        <Button title="Log in" onPress={onSubmit} loading={isSubmitting} />

        <TextLink
          title="Forgot password?"
          onPress={() =>
            navigation.navigate('ForgotPassword', {
              identifier: getValues('identifier').trim() || undefined,
            })
          }
        />
      </Card>

      <View style={styles.footer}>
        <Button
          title="Create a new account"
          variant="secondary"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  footer: {
    gap: spacing.sm,
  },
});
