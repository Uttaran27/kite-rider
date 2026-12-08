import { ComponentRef, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TextField } from '../../components/TextField';
import { TextLink } from '../../components/TextLink';
import { RootStackParamList } from '../../navigation/types';
import { colors, radius, spacing } from '../../theme';
import { forgotPasswordRequest, resetPasswordRequest } from './authApi';
import { AuthScreenLayout, FormMessage } from './AuthScreenLayout';
import {
  ForgotPasswordFormValues,
  forgotPasswordSchema,
  ResetPasswordFormValues,
  resetPasswordSchema,
} from './authSchemas';

type TextInputRef = ComponentRef<typeof TextInput>;
type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

type RequestedState = {
  identifier: string;
  message: string;
  /** Present only when the API is not in production mode. */
  devResetCode?: string;
};

export function ForgotPasswordScreen({ navigation, route }: Props) {
  const [requested, setRequested] = useState<RequestedState | null>(null);

  return requested ? (
    <ResetStep
      requested={requested}
      onStartOver={() => setRequested(null)}
      onDone={(message) =>
        navigation.popTo('Login', { identifier: requested.identifier, notice: message })
      }
      onBackToLogin={() => navigation.goBack()}
    />
  ) : (
    <RequestStep
      initialIdentifier={route.params?.identifier ?? ''}
      onRequested={setRequested}
      onBackToLogin={() => navigation.goBack()}
    />
  );
}

function RequestStep({
  initialIdentifier,
  onRequested,
  onBackToLogin,
}: {
  initialIdentifier: string;
  onRequested: (state: RequestedState) => void;
  onBackToLogin: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: initialIdentifier },
  });

  const onSubmit = handleSubmit(async ({ identifier }) => {
    setFormError(null);
    try {
      const result = await forgotPasswordRequest(identifier);
      onRequested({
        identifier: identifier.trim(),
        message: result.message,
        devResetCode: result.devResetCode,
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    }
  });

  return (
    <AuthScreenLayout
      title="Reset your password"
      subtitle="Enter the email you signed up with to get a 6-digit reset code."
    >
      <Card style={styles.form}>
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
              autoComplete="username"
              keyboardType="email-address"
              returnKeyType="go"
              onSubmitEditing={() => {
                void onSubmit();
              }}
            />
          )}
        />

        {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}

        <Button title="Send reset code" onPress={onSubmit} loading={isSubmitting} />
      </Card>

      <TextLink title="Back to log in" onPress={onBackToLogin} />
    </AuthScreenLayout>
  );
}

function ResetStep({
  requested,
  onStartOver,
  onDone,
  onBackToLogin,
}: {
  requested: RequestedState;
  onStartOver: () => void;
  onDone: (message: string) => void;
  onBackToLogin: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputRef>(null);
  const confirmRef = useRef<TextInputRef>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const message = await resetPasswordRequest({
        email: requested.identifier,
        code: values.code,
        newPassword: values.newPassword,
      });
      onDone(message);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    }
  });

  return (
    <AuthScreenLayout
      title="Enter your code"
      subtitle={`Set a new password for ${requested.identifier}.`}
    >
      <Card style={styles.form}>
        <FormMessage tone="info">{requested.message}</FormMessage>

        {requested.devResetCode ? (
          <View style={styles.demoBox} accessibilityLiveRegion="polite">
            <AppText variant="caption" color="warningStrong">
              Demo mode: no SMS or email is sent in this build, so your code is shown here.
            </AppText>
            <AppText variant="title" color="warningStrong" style={styles.demoCode}>
              {requested.devResetCode}
            </AppText>
          </View>
        ) : null}

        <Controller
          control={control}
          name="code"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="6-digit code"
              placeholder="123456"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.code?.message}
              keyboardType="number-pad"
              maxLength={6}
              autoCapitalize="none"
              autoComplete="one-time-code"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
          )}
        />

        <Controller
          control={control}
          name="newPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              ref={passwordRef}
              label="New password"
              placeholder="At least 8 characters"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.newPassword?.message}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              returnKeyType="next"
              onSubmitEditing={() => confirmRef.current?.focus()}
            />
          )}
        />
        <AppText variant="caption" color="textMuted">
          Use 8 or more characters with at least one letter and one number.
        </AppText>

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              ref={confirmRef}
              label="Confirm new password"
              placeholder="Re-enter your new password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmPassword?.message}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              returnKeyType="go"
              onSubmitEditing={() => {
                void onSubmit();
              }}
            />
          )}
        />

        {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}

        <Button title="Update password" onPress={onSubmit} loading={isSubmitting} />
      </Card>

      <View style={styles.links}>
        <TextLink title="Didn't get a code? Start over" onPress={onStartOver} />
        <TextLink title="Back to log in" onPress={onBackToLogin} />
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  links: {
    gap: spacing.xs,
  },
  demoBox: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: spacing.xs,
    alignItems: 'center',
  },
  demoCode: {
    letterSpacing: 6,
  },
});
