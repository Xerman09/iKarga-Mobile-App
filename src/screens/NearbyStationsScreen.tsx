import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BadgeCheck,
  Clock,
  List,
  Map as MapIcon,
  MapPin,
  SlidersHorizontal,
  TrendingDown,
} from 'lucide-react-native';
import {
  EmptyState,
  ErrorRetry,
  OfflineBanner,
  SafeScreen,
  SkeletonCard,
} from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import { StationSummary } from '../types/api';
import { applyStationFilters, StationFilterState } from '../utils/stationFilters';

export interface NearbyStationsScreenProps {
  stations: StationSummary[];
  filters: StationFilterState;
  loading: boolean;
  error: string | null;
  isOffline: boolean;
  onRetry: () => void;
  onOpenFilters: () => void;
  onSelectStation: (station: StationSummary) => void;
  headerSlot?: React.ReactNode;
}

export function NearbyStationsScreen({
  stations,
  filters,
  loading,
  error,
  isOffline,
  onRetry,
  onOpenFilters,
  onSelectStation,
  headerSlot,
}: NearbyStationsScreenProps) {
  const { colors } = useTheme();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const visibleStations = useMemo(
    () => applyStationFilters(stations, filters),
    [stations, filters]
  );

  const renderStationCard = ({ item }: { item: StationSummary }) => {
    const isLowest = item.is_lowest_nearby;

    return (
      <Pressable
        onPress={() => onSelectStation(item)}
        accessibilityRole="button"
        style={[
          styles.card,
          {
            backgroundColor: colors.bgSurface,
            borderColor: isLowest ? colors.statusSavings : colors.borderSubtle,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleBlock}>
            <View style={styles.nameRow}>
              <Text style={[styles.stationName, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              {item.is_partner_verified ? (
                <BadgeCheck size={16} color={colors.brandPrimary} />
              ) : null}
            </View>
            <Text style={[styles.address, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.brand} • {item.distance_km.toFixed(1)} km • {item.city}
            </Text>
          </View>

          <View style={styles.priceBlock}>
            <Text
              style={[
                styles.priceValue,
                { color: isLowest ? colors.statusSavings : colors.textPrimary },
              ]}
            >
              {item.price ? item.price.formatted : '—'}
            </Text>
            <Text style={[styles.priceUnit, { color: colors.textSecondary }]}>/ liter</Text>
          </View>
        </View>

        <View style={styles.badgesRow}>
          {isLowest ? (
            <View style={[styles.badge, { backgroundColor: colors.statusSavings }]}>
              <Text style={styles.badgeWhiteText}>Lowest Nearby</Text>
            </View>
          ) : null}

          {item.price ? (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: item.price.is_estimated
                    ? colors.statusAlert
                    : colors.brandTint,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { color: item.price.is_estimated ? '#0F172A' : colors.brandPrimary },
                ]}
              >
                {item.price.source_label}
              </Text>
            </View>
          ) : null}

          {item.detour_savings && item.detour_savings.net_savings > 0 ? (
            <View style={[styles.badge, { backgroundColor: colors.brandTint }]}>
              <TrendingDown size={12} color={colors.statusSavings} />
              <Text style={[styles.badgeText, { color: colors.statusSavings }]}>
                Net Save {item.detour_savings.net_savings_formatted}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.footerRow}>
          <View style={styles.freshnessRow}>
            <Clock size={12} color={colors.textSecondary} />
            <Text style={[styles.freshnessText, { color: colors.textSecondary }]}>
              {item.price?.updated_at_human ?? 'Awaiting update'}
            </Text>
          </View>
          {item.is_24_hours ? (
            <Text style={[styles.openTag, { color: colors.brandAccent }]}>Open 24/7</Text>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <SafeScreen contentContainerStyle={styles.container}>
      <OfflineBanner visible={isOffline} onRetry={onRetry} />
      {headerSlot}

      <View style={styles.toolbar}>
        <View
          style={[
            styles.modeToggle,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <Pressable
            onPress={() => setViewMode('list')}
            accessibilityRole="button"
            style={[
              styles.modeButton,
              viewMode === 'list' && { backgroundColor: colors.brandPrimary },
            ]}
          >
            <List size={16} color={viewMode === 'list' ? '#FFFFFF' : colors.textSecondary} />
            <Text
              style={[
                styles.modeLabel,
                { color: viewMode === 'list' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              List
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setViewMode('map')}
            accessibilityRole="button"
            style={[
              styles.modeButton,
              viewMode === 'map' && { backgroundColor: colors.brandPrimary },
            ]}
          >
            <MapIcon size={16} color={viewMode === 'map' ? '#FFFFFF' : colors.textSecondary} />
            <Text
              style={[
                styles.modeLabel,
                { color: viewMode === 'map' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Map
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onOpenFilters}
          accessibilityRole="button"
          accessibilityLabel="Open station filters"
          style={[
            styles.filterButton,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <SlidersHorizontal size={16} color={colors.brandPrimary} />
          <Text style={[styles.filterText, { color: colors.textPrimary }]}>Filters</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.skeletonList}>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </View>
      ) : error ? (
        <ErrorRetry message={error} onRetry={onRetry} />
      ) : visibleStations.length === 0 ? (
        <EmptyState
          title="No matching stations nearby"
          description="Try widening your search radius or clearing one of your active filters."
          ctaLabel="Adjust Filters"
          onCtaPress={onOpenFilters}
        />
      ) : viewMode === 'map' ? (
        <View
          style={[
            styles.mapCanvas,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.mapHeader, { color: colors.textSecondary }]}>
            Cached Map View ({visibleStations.length} stations within {filters.radiusKm} km)
          </Text>
          <FlatList
            data={visibleStations}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.pinList}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => onSelectStation(item)}
                accessibilityRole="button"
                style={[
                  styles.mapPinRow,
                  {
                    backgroundColor: item.is_lowest_nearby ? colors.brandTint : colors.bgCanvas,
                    borderColor: item.is_lowest_nearby
                      ? colors.statusSavings
                      : colors.borderSubtle,
                  },
                ]}
              >
                <MapPin
                  size={18}
                  color={item.is_lowest_nearby ? colors.statusSavings : colors.brandPrimary}
                />
                <View style={styles.titleBlock}>
                  <Text style={[styles.stationName, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.address, { color: colors.textSecondary }]}>
                    {item.distance_km.toFixed(1)} km •{' '}
                    {item.price?.source_label ?? 'Unverified'}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.pinPrice,
                    {
                      color: item.is_lowest_nearby
                        ? colors.statusSavings
                        : colors.textPrimary,
                    },
                  ]}
                >
                  {item.price ? item.price.formatted : '—'}
                </Text>
              </Pressable>
            )}
          />
        </View>
      ) : (
        <FlatList
          data={visibleStations}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderStationCard}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modeToggle: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
  },
  modeButton: {
    minHeight: 40,
    minWidth: 74,
    borderRadius: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  filterButton: {
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  skeletonList: {
    gap: 12,
  },
  listContent: {
    gap: 12,
    paddingBottom: 20,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleBlock: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '700',
    flexShrink: 1,
  },
  address: {
    marginTop: 2,
    fontSize: 12,
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  priceUnit: {
    fontSize: 11,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeWhiteText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  freshnessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  freshnessText: {
    fontSize: 11,
  },
  openTag: {
    fontSize: 11,
    fontWeight: '700',
  },
  mapCanvas: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  mapHeader: {
    fontSize: 12,
    fontWeight: '600',
  },
  pinList: {
    gap: 8,
  },
  mapPinRow: {
    minHeight: 56,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pinPrice: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
