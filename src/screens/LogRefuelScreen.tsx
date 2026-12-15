import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CheckCircle2, Fuel } from 'lucide-react-native';
import { SafeScreen, SearchablePicker } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import { CurrencyCode, FuelGrade, RefuelLogInput, StationSummary } from '../types/api';
import { formatCurrency } from '../utils/formatters';

const FUEL_GRADE_OPTIONS = [
  { label: 'Diesel', value: 'diesel' },
  { label: 'Unleaded 91', value: 'unleaded_91' },
  { label: 'Premium 95', value: 'premium_95' },
  { label: 'Premium 97', value: 'premium_97' },
  { label: 'Kerosene', value: 'kerosene' },
];

export function generateIdempotencyKey(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `ikarga-refuel-${Date.now()}-${rand}`;
}

export interface LogRefuelScreenProps {
  stations: StationSummary[];
  initialStationId?: number | null;
  defaultFuelGrade?: FuelGrade;
  currency?: CurrencyCode;
  areaAveragePrice?: number;
  onSubmitRefuel: (payload: RefuelLogInput) => Promise<{ queuedOffline: boolean }>;
}

export function LogRefuelScreen({
  stations,
  initialStationId = null,
  defaultFuelGrade = 'diesel',
  currency = 'PHP',
  areaAveragePrice = 58.0,
  onSubmitRefuel,
}: LogRefuelScreenProps) {
  const { colors } = useTheme();
  const [stationId, setStationId] = useState<string>(
    initialStationId ? String(initialStationId) : stations[0] ? String(stations[0].id) : ''
  );
  const [fuelGrade, setFuelGrade] = useState<FuelGrade>(defaultFuelGrade);
  const [liters, setLiters] = useState('30');
  const [pricePerLiter, setPricePerLiter] = useState('55.50');
  const [odometerKm, setOdometerKm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const numericLiters = Number(liters) || 0;
  const numericPrice = Number(pricePerLiter) || 0;
  const totalCost = useMemo(() => numericLiters * numericPrice, [numericLiters, numericPrice]);
  const estimatedSavings = useMemo(
    () => (areaAveragePrice - numericPrice) * numericLiters,
    [areaAveragePrice, numericPrice, numericLiters]
  );

  const handleSubmit = async () => {
    setErrorMsg(null);
    setStatusMsg(null);

    const parsedStationId = Number(stationId);
    if (!parsedStationId || numericLiters <= 0 || numericPrice <= 0) {
      setErrorMsg('Select a station and enter valid liters and price per liter.');
      return;
    }

    const station = stations.find((s) => s.id === parsedStationId);

    setSubmitting(true);
    try {
      const result = await onSubmitRefuel({
        station_id: parsedStationId,
        station_name: station?.name,
        fuel_type: fuelGrade,
        liters: Number(numericLiters.toFixed(2)),
        price_per_liter: Number(numericPrice.toFixed(2)),
        baseline_price: Number(areaAveragePrice.toFixed(2)),
        odometer_km: odometerKm.trim() !== '' ? Number(odometerKm) : null,
        idempotency_key: generateIdempotencyKey(),
        logged_at_iso: new Date().toISOString(),
      });

      setStatusMsg(
        result.queuedOffline
          ? 'Saved offline. Your refuel log will sync automatically when online.'
          : 'Refuel logged and synced to your iKarga savings tracker.'
      );
      setOdometerKm('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save refuel log.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeScreen scrollable contentContainerStyle={styles.container}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
        ]}
      >
        <View style={styles.headerRow}>
          <Fuel size={20} color={colors.brandPrimary} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>Log Personal Refuel</Text>
        </View>

        {statusMsg ? (
          <View style={[styles.statusBox, { borderColor: colors.statusSavings }]}>
            <CheckCircle2 size={16} color={colors.statusSavings} />
            <Text style={[styles.statusText, { color: colors.textPrimary }]}>{statusMsg}</Text>
          </View>
        ) : null}

        {errorMsg ? (
          <View style={[styles.statusBox, { borderColor: colors.statusDanger }]}>
            <Text style={[styles.statusText, { color: colors.statusDanger }]}>{errorMsg}</Text>
          </View>
        ) : null}

        <SearchablePicker
          label="Fuel Station"
          placeholder="Select station"
          searchPlaceholder="Search stations..."
          selectedValue={stationId}
          options={stations.map((s) => ({
            label: `${s.name} (${s.brand})`,
            value: String(s.id),
          }))}
          onSelect={setStationId}
        />

        <SearchablePicker
          label="Fuel Grade"
          searchPlaceholder="Search fuel grades..."
          selectedValue={fuelGrade}
          options={FUEL_GRADE_OPTIONS}
          onSelect={(val) => setFuelGrade(val as FuelGrade)}
        />

        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>Liters</Text>
            <TextInput
              value={liters}
              onChangeText={setLiters}
              keyboardType="decimal-pad"
              placeholder="30.00"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: colors.bgCanvas,
                  borderColor: colors.borderSubtle,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          <View style={styles.col}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>Price / Liter</Text>
            <TextInput
              value={pricePerLiter}
              onChangeText={setPricePerLiter}
              keyboardType="decimal-pad"
              placeholder="55.50"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: colors.bgCanvas,
                  borderColor: colors.borderSubtle,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>
        </View>

        <View>
          <Text style={[styles.label, { color: colors.textPrimary }]}>
            Odometer Reading in km (Optional)
          </Text>
          <TextInput
            value={odometerKm}
            onChangeText={setOdometerKm}
            keyboardType="number-pad"
            placeholder="e.g. 42510"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: colors.bgCanvas,
                borderColor: colors.borderSubtle,
                color: colors.textPrimary,
              },
            ]}
          />
        </View>

        <View style={[styles.summaryBox, { backgroundColor: colors.brandTint }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total Paid</Text>
            <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
              {formatCurrency(totalCost, currency)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Est. Savings vs. Area Avg
            </Text>
            <Text
              style={[
                styles.summaryValue,
                {
                  color:
                    estimatedSavings >= 0 ? colors.statusSavings : colors.statusDanger,
                },
              ]}
            >
              {formatCurrency(estimatedSavings, currency)}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          style={[
            styles.submitButton,
            { backgroundColor: colors.brandPrimary, opacity: submitting ? 0.65 : 1 },
          ]}
        >
          <Text style={styles.submitText}>
            {submitting ? 'Saving Refuel...' : 'Save Refuel Log'}
          </Text>
        </Pressable>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  statusBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  summaryBox: {
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  submitButton: {
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
