import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { AppText } from './AppText';
import { LiveDot } from './LiveDot';

type DutyModeBannerProps = {
  isOnline: boolean;
  offlineMessage?: string;
  onlineMessage?: string;
};

const DEFAULT_ONLINE =
  'Live — available, active, and past history. New jobs also alert via notifications.';
const DEFAULT_OFFLINE =
  'Offline — past history only. Upcoming assignments alert you with a notification; go online to accept.';

export function DutyModeBanner({
  isOnline,
  offlineMessage = DEFAULT_OFFLINE,
  onlineMessage = DEFAULT_ONLINE,
}: DutyModeBannerProps) {
  return (
    <View style={[styles.banner, isOnline ? styles.live : styles.offline]}>
      {isOnline ? <LiveDot size={8} /> : null}
      <AppText
        variant="caption"
        color={isOnline ? 'dangerStrong' : 'textSecondary'}
        style={styles.text}
      >
        {isOnline ? onlineMessage : offlineMessage}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  live: {
    backgroundColor: colors.dangerSoft,
  },
  offline: {
    backgroundColor: colors.neutralSoft,
  },
  text: {
    flex: 1,
  },
});
