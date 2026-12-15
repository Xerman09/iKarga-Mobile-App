import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RotateCcw, Search, X } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { FuelGrade } from '../types/api';
import { DEFAULT_STATION_FILTERS, StationFilterState } from '../utils/stationFilters';
import { SearchablePicker } from './ui';

const FUEL_GRADE_OPTIONS = [
  { label: 'Diesel', value: 'diesel' },
  { label: 'Unleaded 91', value: 'unleaded_91' },
  { label: 'Premium 95', value: 'premium_95' },
  { label: 'Premium 97', value: 'premium_97' },
  { label: 'Kerosene', value: 'kerosene' },
];

const RADIUS_OPTIONS = [
  { label: 'Within 3 km', value: '3' },
  { label: 'Within 5 km', value: '5' },
  { label: 'Within 10 km', value: '10' },
  { label: 'Within 20 km', value: '20' },
];

const PAYMENT_OPTIONS = [
  { label: 'Any Payment Method', value: '' },
  { label: 'Cash', value: 'cash' },
  { label: 'GCash', value: 'gcash' },
  { label: 'Maya', value: 'maya' },
  { label: 'Credit / Debit Card', value: 'card' },
  { label: 'Fleet Card / Voucher', value: 'fleet_card' },
];

const AMENITY_OPTIONS = [
  { label: 'Any Amenity', value: '' },
  { label: 'Clean Restroom', value: 'restroom' },
  { label: 'Free Air & Water', value: 'air_water' },
  { label: 'Convenience Store', value: 'convenience_store' },
  { label: 'Truck / PUV Bay', value: 'puv_bay' },
];

export interface StationFilterSheetProps {
  visible: boolean;
  filters: StationFilterState;
  onApply: (next: StationFilterState) => void;
  onClose: () => void;
}

export function StationFilterSheet(props: StationFilterSheetProps) {
  if (!props.visible) {
    return null;
  }

  return <StationFilterSheetContent {...props} />;
}

function StationFilterSheetContent({
  visible,
  filters,
  onApply,
  onClose,
}: StationFilterSheetProps) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState<StationFilterState>(filters);
  const [rawSearch, setRawSearch] = useState(filters.searchQuery);

  // 300ms debounce on search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDraft((prev) =>
        prev.searchQuery === rawSearch ? prev : { ...prev, searchQuery: rawSearch }
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [rawSearch]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        edges={['top', 'right', 'bottom', 'left']}
        style={[styles.container, { backgroundColor: colors.bgCanvas }]}
      >
        <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Filter Stations</Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close filter sheet"
            style={styles.iconButton}
          >
            <X size={20} color={colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View>
            <Text style={[styles.label, { color: colors.textPrimary }]}>Search Station or Brand</Text>
            <View
              style={[
                styles.searchRow,
                { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
              ]}
            >
              <Search size={18} color={colors.textSecondary} />
              <TextInput
                value={rawSearch}
                onChangeText={setRawSearch}
                placeholder="e.g. Petron, Shell, EDSA..."
                placeholderTextColor={colors.textSecondary}
                style={[styles.searchInput, { color: colors.textPrimary }]}
              />
            </View>
          </View>

          <SearchablePicker
            label="Fuel Grade"
            searchPlaceholder="Search fuel grades..."
            options={FUEL_GRADE_OPTIONS}
            selectedValue={draft.fuelGrade}
            onSelect={(val) => setDraft((prev) => ({ ...prev, fuelGrade: val as FuelGrade }))}
          />

          <SearchablePicker
            label="Search Radius"
            searchPlaceholder="Search radius..."
            options={RADIUS_OPTIONS}
            selectedValue={String(draft.radiusKm)}
            onSelect={(val) => setDraft((prev) => ({ ...prev, radiusKm: Number(val) }))}
          />

          <SearchablePicker
            label="Payment Method"
            searchPlaceholder="Search payment methods..."
            options={PAYMENT_OPTIONS}
            selectedValue={draft.paymentMethod}
            onSelect={(val) => setDraft((prev) => ({ ...prev, paymentMethod: val }))}
          />

          <SearchablePicker
            label="Amenities"
            searchPlaceholder="Search amenities..."
            options={AMENITY_OPTIONS}
            selectedValue={draft.amenity}
            onSelect={(val) => setDraft((prev) => ({ ...prev, amenity: val }))}
          />

          <View
            style={[
              styles.switchRow,
              { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.switchLabel, { color: colors.textPrimary }]}>Open 24/7 Only</Text>
            <Switch
              value={draft.only24Hours}
              onValueChange={(val) => setDraft((prev) => ({ ...prev, only24Hours: val }))}
              trackColor={{ false: colors.borderSubtle, true: colors.brandPrimary }}
            />
          </View>
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
          <Pressable
            onPress={() => {
              setDraft(DEFAULT_STATION_FILTERS);
              setRawSearch('');
            }}
            accessibilityRole="button"
            style={[styles.resetButton, { borderColor: colors.borderSubtle }]}
          >
            <RotateCcw size={16} color={colors.textPrimary} />
            <Text style={[styles.resetText, { color: colors.textPrimary }]}>Reset</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              onApply({ ...draft, searchQuery: rawSearch });
              onClose();
            }}
            accessibilityRole="button"
            style={[styles.applyButton, { backgroundColor: colors.brandPrimary }]}
          >
            <Text style={styles.applyText}>Apply Filters</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 16,
    gap: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  searchRow: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  switchRow: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
  },
  resetButton: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
  },
  applyButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
