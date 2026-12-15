import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TrendingDown } from 'lucide-react-native';
import { EmptyState, SafeScreen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import { CurrencyCode, RefuelLogInput } from '../types/api';
import { formatCurrency, formatHumanDateTime } from '../utils/formatters';
import { calculateSavingsSummary, computeRefuelSavings } from '../utils/savingsCalculator';

export interface SavingsDashboardScreenProps {
  logs: RefuelLogInput[];
  currency?: CurrencyCode;
  timezone?: string;
  onLogFirstRefuel: () => void;
}

export function SavingsDashboardScreen({
  logs,
  currency = 'PHP',
  timezone = 'Asia/Manila',
  onLogFirstRefuel,
}: SavingsDashboardScreenProps) {
  const { colors } = useTheme();
  const summary = useMemo(() => calculateSavingsSummary(logs), [logs]);

  return (
    <SafeScreen scrollable contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <TrendingDown size={20} color={colors.statusSavings} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>My Fuel Savings</Text>
      </View>

      <View style={styles.kpiGrid}>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>Today</Text>
          <Text style={[styles.kpiValue, { color: colors.statusSavings }]}>
            {formatCurrency(summary.dailySavings, currency)}
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>This Month</Text>
          <Text style={[styles.kpiValue, { color: colors.brandPrimary }]}>
            {formatCurrency(summary.monthlySavings, currency)}
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            styles.fullSpanCard,
            { backgroundColor: colors.brandNavy, borderColor: colors.brandNavy },
          ]}
        >
          <Text style={styles.navyLabel}>Annual Cumulative Savings vs. Area Average</Text>
          <Text style={[styles.navyValue, { color: colors.statusSavings }]}>
            {formatCurrency(summary.annualSavings, currency)}
          </Text>
          <Text style={styles.navySub}>
            {summary.totalLiters.toFixed(1)} L logged • Total Spend{' '}
            {formatCurrency(summary.totalSpent, currency)}
          </Text>
        </View>
      </View>

      {logs.length === 0 ? (
        <EmptyState
          title="No refuels logged yet"
          description="Log your next station visit to track your real Daily, Monthly, and Annual savings."
          ctaLabel="Log First Refuel"
          onCtaPress={onLogFirstRefuel}
        />
      ) : (
        <View
          style={[
            styles.historyCard,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Recent Refuel Logs
          </Text>
          {logs.slice(0, 10).map((log) => {
            const saved = computeRefuelSavings(log);
            return (
              <View
                key={log.idempotency_key}
                style={[styles.logRow, { borderBottomColor: colors.borderSubtle }]}
              >
                <View style={styles.logLeft}>
                  <Text style={[styles.logStation, { color: colors.textPrimary }]}>
                    {log.station_name ?? `Station #${log.station_id}`}
                  </Text>
                  <Text style={[styles.logMeta, { color: colors.textSecondary }]}>
                    {log.liters.toFixed(1)} L @ {formatCurrency(log.price_per_liter, currency)} •{' '}
                    {formatHumanDateTime(log.logged_at_iso, timezone)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.logSaved,
                    { color: saved >= 0 ? colors.statusSavings : colors.statusDanger },
                  ]}
                >
                  {saved >= 0 ? '+' : ''}
                  {formatCurrency(saved, currency)}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    minWidth: '46%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  fullSpanCard: {
    minWidth: '100%',
    padding: 18,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  navyLabel: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  navyValue: {
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  navySub: {
    color: '#94A3B8',
    fontSize: 12,
  },
  historyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  logLeft: {
    flex: 1,
  },
  logStation: {
    fontSize: 14,
    fontWeight: '600',
  },
  logMeta: {
    marginTop: 2,
    fontSize: 12,
  },
  logSaved: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
