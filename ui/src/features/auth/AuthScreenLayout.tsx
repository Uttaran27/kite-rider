import { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '../../components/AppText';
import { colors, radius, spacing } from '../../theme';

type AuthScreenLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** Shared frame for Login, Register and Forgot password so they look the same. */
export function AuthScreenLayout({ title, subtitle, children }: AuthScreenLayoutProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <AppText variant="title">{title}</AppText>
            <AppText color="textMuted">{subtitle}</AppText>
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type FormMessageProps = {
  tone: 'error' | 'success' | 'info';
  children: ReactNode;
};

/** Inline banner for form-level errors and confirmations. */
export function FormMessage({ tone, children }: FormMessageProps) {
  return (
    <View
      style={[styles.message, styles[tone]]}
      accessibilityLiveRegion="polite"
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
    >
      <AppText color={tone === 'error' ? 'dangerStrong' : tone === 'success' ? 'successStrong' : 'infoStrong'}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.xl,
  },
  header: {
    gap: spacing.xs,
  },
  message: {
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  error: {
    backgroundColor: colors.dangerSoft,
  },
  success: {
    backgroundColor: colors.successSoft,
  },
  info: {
    backgroundColor: colors.infoSoft,
  },
});
