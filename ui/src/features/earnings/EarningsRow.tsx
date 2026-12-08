import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Badge, BadgeTone } from '../../components/Badge';
import { Card } from '../../components/Card';
import { spacing } from '../../theme';
import { EarningsRecord, EarningsStatus } from '../../types/earnings';
import { formatEarnedOn, formatRupee } from './earningsSummary';

const STATUS_BADGE: Record<EarningsStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pending', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'info' },
  PAID: { label: 'Paid', tone: 'success' },
};

type EarningsRowProps = {
  record: EarningsRecord;
};

export function EarningsRow({ record }: EarningsRowProps) {
  const badge = STATUS_BADGE[record.status];

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <AppText variant="heading">{record.deliveryCode}</AppText>
        <Badge label={badge.label} tone={badge.tone} />
      </View>
      <View style={styles.row}>
        <AppText variant="caption" color="textMuted">
          {formatEarnedOn(record.earnedOn)}
        </AppText>
        <AppText variant="heading" color="successStrong">
          {formatRupee(record.amount)}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
