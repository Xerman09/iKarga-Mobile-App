import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Clock,
  Fuel,
  Navigation,
  Tag,
} from 'lucide-react-native';
import { EmptyState, SafeScreen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import { FuelGrade, StationDetail } from '../types/api';

const GRADE_LABELS: Record<string, string> = {
  diesel: 'Diesel',
  unleaded_91: 'Unleaded 91',
  premium_95: 'Premium 95',
  premium_97: 'Premium 97',
  kerosene: 'Kerosene',
};

export interface StationDetailScreenProps {
  station: StationDetail;
  onBack: () => void;
  onLogRefuel: (station: StationDetail) => void;
  onConfirmPrice?: (station: StationDetail, fuelType: FuelGrade, price: number) => Promise<void>;
  onOpenReportPrice?: (station: StationDetail) => void;
}

export function buildGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
}

export function buildWazeUrl(lat: number, lng: number): string {
  return `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
}

export function StationDetailScreen({
  station,
  onBack,
  onLogRefuel,
  onConfirmPrice,
  onOpenReportPrice,
}: StationDetailScreenProps) {
  const { colors } = useTheme();
  const [confirming, setConfirming] = useState(false);
  const [confirmedNote, setConfirmedNote] = useState<string | null>(null);

  const primaryEntry = Object.entries(station.fuel_prices)[0];

  const handleConfirmPrice = async () => {
    if (!onConfirmPrice || !primaryEntry || !primaryEntry[1]) {
      return;
    }
    setConfirming(true);
    try {
      await onConfirmPrice(
        station,
        primaryEntry[0] as FuelGrade,
        primaryEntry[1].amount
      );
      setConfirmedNote('Price confirmed. Freshness timestamp updated (+5 pts).');
    } catch {
      setConfirmedNote('Queued price confirmation for sync.');
    } finally {
      setConfirming(false);
    }
  };

  const openGoogleMaps = () => {
    if (station.latitude !== null && station.longitude !== null) {
      Linking.openURL(buildGoogleMapsUrl(station.latitude, station.longitude)).catch(() => {});
    }
  };

  const openWaze = () => {
    if (station.latitude !== null && station.longitude !== null) {
      Linking.openURL(buildWazeUrl(station.latitude, station.longitude)).catch(() => {});
    }
  };

  const priceEntries = Object.entries(station.fuel_prices);

  return (
    <SafeScreen scrollable contentContainerStyle={styles.container}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back to nearby stations"
        style={styles.backButton}
      >
        <ArrowLeft size={18} color={colors.textPrimary} />
        <Text style={[styles.backText, { color: colors.textPrimary }]}>Back</Text>
      </Pressable>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
        ]}
      >
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{station.name}</Text>
          {station.is_partner_verified ? (
            <BadgeCheck size={20} color={colors.brandPrimary} />
          ) : null}
        </View>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {station.brand} • {station.address}, {station.city}
        </Text>

        <View style={styles.metaRow}>
          <Clock size={14} color={colors.textSecondary} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            {station.price_source_label ?? 'Unverified'} •{' '}
            {station.freshness_timestamp ?? 'No timestamp'}
          </Text>
        </View>

        <View style={styles.navButtonsRow}>
          <Pressable
            onPress={openGoogleMaps}
            accessibilityRole="button"
            style={[styles.navButton, { backgroundColor: colors.brandPrimary }]}
          >
            <Navigation size={16} color="#FFFFFF" />
            <Text style={styles.navButtonText}>Google Maps</Text>
          </Pressable>

          <Pressable
            onPress={openWaze}
            accessibilityRole="button"
            style={[styles.navButton, { backgroundColor: colors.brandAccent }]}
          >
            <Navigation size={16} color="#FFFFFF" />
            <Text style={styles.navButtonText}>Waze</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => onLogRefuel(station)}
          accessibilityRole="button"
          style={[
            styles.logButton,
            { backgroundColor: colors.brandTint, borderColor: colors.brandPrimary },
          ]}
        >
          <Fuel size={16} color={colors.brandPrimary} />
          <Text style={[styles.logButtonText, { color: colors.brandPrimary }]}>
            Log Refuel at This Station
          </Text>
        </Pressable>

        <View style={styles.navButtonsRow}>
          <Pressable
            onPress={handleConfirmPrice}
            disabled={confirming || !primaryEntry}
            accessibilityRole="button"
            accessibilityLabel="Confirm current station price"
            style={[
              styles.confirmButton,
              {
                backgroundColor: colors.statusSavings,
                opacity: confirming || !primaryEntry ? 0.6 : 1,
              },
            ]}
          >
            <CheckCircle2 size={16} color="#FFFFFF" />
            <Text style={styles.navButtonText}>
              {confirming ? 'Confirming...' : 'Confirm Price'}
            </Text>
          </Pressable>

          {onOpenReportPrice ? (
            <Pressable
              onPress={() => onOpenReportPrice(station)}
              accessibilityRole="button"
              accessibilityLabel="Report or snap price board"
              style={[
                styles.reportButton,
                { backgroundColor: colors.bgCanvas, borderColor: colors.borderSubtle },
              ]}
            >
              <Camera size={16} color={colors.textPrimary} />
              <Text style={[styles.logButtonText, { color: colors.textPrimary }]}>
                Snap / Report
              </Text>
            </Pressable>
          ) : null}
        </View>

        {confirmedNote ? (
          <Text style={[styles.confirmedNote, { color: colors.statusSavings }]}>
            {confirmedNote}
          </Text>
        ) : null}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Current Pump Prices
        </Text>

        {priceEntries.length === 0 ? (
          <EmptyState
            title="No prices reported yet"
            description="Check back shortly or submit a price report."
          />
        ) : (
          priceEntries.map(([grade, price]) =>
            price ? (
              <View
                key={grade}
                style={[styles.priceRow, { borderBottomColor: colors.borderSubtle }]}
              >
                <View>
                  <Text style={[styles.gradeLabel, { color: colors.textPrimary }]}>
                    {GRADE_LABELS[grade] ?? grade}
                  </Text>
                  <Text style={[styles.gradeSource, { color: colors.textSecondary }]}>
                    {price.source_label}
                  </Text>
                </View>
                <Text style={[styles.gradePrice, { color: colors.textPrimary }]}>
                  {price.formatted}
                </Text>
              </View>
            ) : null
          )
        )}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Tag size={16} color={colors.statusSavings} />
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Active PUV &amp; Fleet Promos
          </Text>
        </View>

        {station.active_promos.length === 0 ? (
          <Text style={[styles.emptyPromos, { color: colors.textSecondary }]}>
            No active rebates at this station right now.
          </Text>
        ) : (
          station.active_promos.map((promo) => (
            <View
              key={promo.id}
              style={[
                styles.promoCard,
                { backgroundColor: colors.bgCanvas, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.promoTitle, { color: colors.textPrimary }]}>
                {promo.title}
              </Text>
              <Text style={[styles.promoDiscount, { color: colors.statusSavings }]}>
                -{promo.discount_formatted}/L
              </Text>
              {promo.description ? (
                <Text style={[styles.promoDesc, { color: colors.textSecondary }]}>
                  {promo.description}
                </Text>
              ) : null}
            </View>
          ))
        )}
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
  },
  backButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    flexShrink: 1,
  },
  subtitle: {
    fontSize: 13,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
  },
  navButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  navButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  logButton: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reportButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  confirmedNote: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  gradeLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  gradeSource: {
    fontSize: 12,
  },
  gradePrice: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  emptyPromos: {
    fontSize: 13,
  },
  promoCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  promoTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  promoDiscount: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  promoDesc: {
    fontSize: 12,
  },
});
