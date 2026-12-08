import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { DutyModeBanner } from '../../components/DutyModeBanner';
import { colors, spacing } from '../../theme';
import { useAuth } from '../auth/AuthContext';

function SettingsRow({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="bodyStrong">{title}</AppText>
      <AppText variant="caption" color="textMuted">
        {subtitle}
      </AppText>
    </View>
  );
}

export function SettingsScreen() {
  const { rider } = useAuth();
  const isOnline = rider?.availability === 'ONLINE';

  return (
    <View style={styles.screen}>
      <DutyModeBanner
        isOnline={isOnline}
        onlineMessage="Live — you are on duty. New jobs alert you with a notification."
        offlineMessage="Offline — you won't get new jobs. Go online from the Home tab."
      />
      <Card style={styles.card}>
        <SettingsRow
          title="Notifications"
          subtitle="Local alerts for new assignments on device"
        />
        <SettingsRow
          title="Location"
          subtitle="Foreground GPS while a delivery is active"
        />
        <SettingsRow
          title="Proof of delivery"
          subtitle="Upload on delivery details at drop-off"
        />
        <SettingsRow title="App version" subtitle="1.0.0 (demo)" />
      </Card>
      <AppText variant="caption" color="textMuted" style={styles.note}>
        Feature toggles above are informational for the portfolio demo.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    paddingVertical: 0,
  },
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  note: {
    textAlign: 'center',
  },
});
