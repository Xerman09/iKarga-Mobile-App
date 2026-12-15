import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LocateFixed, MapPin } from 'lucide-react-native';
import {
  CityBarangayPreset,
  PHILIPPINE_LOCATION_PRESETS,
} from '../data/philippineLocations';
import { GPS_RATIONALE_MESSAGE } from '../services/locationService';
import { useTheme } from '../theme/ThemeContext';
import { SearchablePicker } from './ui';

export interface LocationSelectorBannerProps {
  locationLabel: string;
  source: 'gps' | 'manual_fallback';
  permissionDenied: boolean;
  selectedPresetId: string;
  onRequestGps: () => void;
  onSelectPreset: (preset: CityBarangayPreset) => void;
}

export function LocationSelectorBanner({
  locationLabel,
  source,
  permissionDenied,
  selectedPresetId,
  onRequestGps,
  onSelectPreset,
}: LocationSelectorBannerProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.locationInfo}>
          <MapPin size={16} color={colors.brandPrimary} />
          <Text style={[styles.locationText, { color: colors.textPrimary }]} numberOfLines={1}>
            {locationLabel}
          </Text>
        </View>
        <Pressable
          onPress={onRequestGps}
          accessibilityRole="button"
          accessibilityLabel="Use my current GPS location"
          style={[styles.gpsButton, { backgroundColor: colors.brandTint }]}
        >
          <LocateFixed size={16} color={colors.brandPrimary} />
          <Text style={[styles.gpsButtonText, { color: colors.brandPrimary }]}>Use GPS</Text>
        </Pressable>
      </View>

      {source === 'manual_fallback' ? (
        <View style={styles.fallbackBox}>
          <Text style={[styles.rationale, { color: colors.textSecondary }]}>
            {permissionDenied
              ? `GPS permission denied. ${GPS_RATIONALE_MESSAGE} Choose a City/Barangay below instead:`
              : 'Using manual City/Barangay hub. Switch hub anytime:'}
          </Text>
          <SearchablePicker
            placeholder="Select City / Barangay"
            searchPlaceholder="Search city or barangay..."
            selectedValue={selectedPresetId}
            options={PHILIPPINE_LOCATION_PRESETS.map((p) => ({
              label: p.label,
              value: p.id,
            }))}
            onSelect={(id) => {
              const found = PHILIPPINE_LOCATION_PRESETS.find((p) => p.id === id);
              if (found) {
                onSelectPreset(found);
              }
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  locationInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  gpsButton: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gpsButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  fallbackBox: {
    gap: 8,
  },
  rationale: {
    fontSize: 12,
    lineHeight: 17,
  },
});
