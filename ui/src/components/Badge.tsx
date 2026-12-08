import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { AppText } from './AppText';
import { LiveDot } from './LiveDot';

export type BadgeTone = 'success' | 'danger' | 'warning' | 'info' | 'neutral';

const TONE_COLORS: Record<BadgeTone, { background: string; text: keyof typeof colors }> = {
  success: { background: colors.successSoft, text: 'successStrong' },
  danger: { background: colors.dangerSoft, text: 'dangerStrong' },
  warning: { background: colors.warningSoft, text: 'warningStrong' },
  info: { background: colors.infoSoft, text: 'infoStrong' },
  neutral: { background: colors.neutralSoft, text: 'neutralStrong' },
};

type BadgeProps = {
  label: string;
  tone: BadgeTone;
  /** Red pulsing “live” dot — use when the rider is ONLINE. */
  live?: boolean;
};

export function Badge({ label, tone, live = false }: BadgeProps) {
  const { background, text } = TONE_COLORS[tone];

  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      {live ? <LiveDot size={7} /> : null}
      <AppText color={text} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});
