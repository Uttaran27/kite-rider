import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Badge, BadgeTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { colors, spacing } from '../../theme';
import { VerificationStatus } from '../../types/rider';
import { useAuth } from '../auth/AuthContext';

const VERIFICATION_BADGE: Record<VerificationStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pending', tone: 'warning' },
  VERIFIED: { label: 'Verified', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
};

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <AppText color="textMuted">{label}</AppText>
      {children}
    </View>
  );
}

export function ProfileScreen() {
  const { rider, signOut } = useAuth();

  if (!rider) {
    return null;
  }

  const verification = VERIFICATION_BADGE[rider.verificationStatus];

  return (
    <View style={styles.screen}>
      <Card style={styles.card}>
        <DetailRow label="Name">
          <AppText variant="bodyStrong">{rider.name}</AppText>
        </DetailRow>
        <DetailRow label="Rider ID">
          <AppText variant="bodyStrong">{rider.riderCode}</AppText>
        </DetailRow>
        {rider.phone ? (
          <DetailRow label="Phone">
            <AppText variant="bodyStrong">{rider.phone}</AppText>
          </DetailRow>
        ) : null}
        {rider.email ? (
          <DetailRow label="Email">
            <AppText variant="bodyStrong">{rider.email}</AppText>
          </DetailRow>
        ) : null}
        <DetailRow label="Availability">
          <Badge
            label={rider.availability === 'ONLINE' ? 'LIVE' : 'OFFLINE'}
            tone={rider.availability === 'ONLINE' ? 'danger' : 'neutral'}
            live={rider.availability === 'ONLINE'}
          />
        </DetailRow>
        <DetailRow label="Verification">
          <Badge label={verification.label} tone={verification.tone} />
        </DetailRow>
      </Card>
      <Button title="Log out" variant="secondary" onPress={() => void signOut()} />
      <AppText variant="caption" color="textMuted" style={styles.note}>
        Profile comes from the Nest API. Editing lands in a later step.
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  note: {
    textAlign: 'center',
  },
});
