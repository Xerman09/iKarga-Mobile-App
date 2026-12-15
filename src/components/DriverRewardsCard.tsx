import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Award } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { ContributionHistoryItem } from '../types/api';
import { formatHumanDateTime } from '../utils/formatters';

export interface DriverRewardsCardProps {
  rewardPoints: number;
  contributions: ContributionHistoryItem[];
  timezone?: string;
}

const STATUS_LABELS: Record<ContributionHistoryItem['status'], string> = {
  approved: 'Approved',
  pending: 'Processing OCR',
  quarantined: 'Under Review',
  rejected: 'Rejected',
  queued_offline: 'Queued Offline',
};

export function DriverRewardsCard({
  rewardPoints,
  contributions,
  timezone = 'Asia/Manila',
}: DriverRewardsCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
      ]}
    >
      <View style={[styles.pointsBanner, { backgroundColor: colors.brandNavy }]}>
        <View style={styles.pointsLeft}>
          <Award size={24} color={colors.statusSavings} />
          <View>
            <Text style={styles.pointsLabel}>Driver Reward Points</Text>
            <Text style={[styles.pointsValue, { color: colors.statusSavings }]}>
              {rewardPoints.toLocaleString('en-US')} pts
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        Contribution History
      </Text>

      {contributions.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Confirm station prices or snap price boards to earn iKarga reward points.
        </Text>
      ) : (
        contributions.slice(0, 10).map((item) => (
          <View
            key={item.id}
            style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
          >
            <View style={styles.rowLeft}>
              <Text style={[styles.stationName, { color: colors.textPrimary }]}>
                {item.station_name}
              </Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                {item.mode.toUpperCase()} • {STATUS_LABELS[item.status]} •{' '}
                {formatHumanDateTime(item.submitted_at_iso, timezone)}
              </Text>
            </View>
            <Text style={[styles.ptsBadge, { color: colors.statusSavings }]}>
              +{item.points_awarded} pts
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  pointsBanner: {
    borderRadius: 12,
    padding: 16,
  },
  pointsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pointsLabel: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  pointsValue: {
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  rowLeft: {
    flex: 1,
  },
  stationName: {
    fontSize: 14,
    fontWeight: '600',
  },
  meta: {
    marginTop: 2,
    fontSize: 11,
  },
  ptsBadge: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
