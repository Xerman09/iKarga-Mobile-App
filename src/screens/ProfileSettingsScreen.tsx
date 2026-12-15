import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LogOut, Moon, Save, Sun } from 'lucide-react-native';
import { DriverRewardsCard } from '../components/DriverRewardsCard';
import { LegalDocumentsSection } from '../components/LegalDocumentsSection';
import { SafeScreen, SearchablePicker } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import {
  ContributionHistoryItem,
  CurrencyCode,
  FuelGrade,
  UserProfile,
} from '../types/api';

const TIMEZONE_OPTIONS = [
  { label: 'Asia/Manila (UTC+8)', value: 'Asia/Manila' },
  { label: 'Asia/Singapore (UTC+8)', value: 'Asia/Singapore' },
  { label: 'Asia/Tokyo (UTC+9)', value: 'Asia/Tokyo' },
  { label: 'UTC (UTC+0)', value: 'UTC' },
  { label: 'America/Los_Angeles (PST/PDT)', value: 'America/Los_Angeles' },
  { label: 'America/New_York (EST/EDT)', value: 'America/New_York' },
];

const CURRENCY_OPTIONS = [
  { label: 'Philippine Peso (PHP - ₱)', value: 'PHP' },
  { label: 'US Dollar (USD - $)', value: 'USD' },
  { label: 'Singapore Dollar (SGD - S$)', value: 'SGD' },
  { label: 'Euro (EUR - €)', value: 'EUR' },
];

const FUEL_GRADE_OPTIONS = [
  { label: 'Diesel', value: 'diesel' },
  { label: 'Unleaded 91', value: 'unleaded_91' },
  { label: 'Premium 95', value: 'premium_95' },
  { label: 'Premium 97', value: 'premium_97' },
  { label: 'Kerosene', value: 'kerosene' },
];

export interface ProfileSettingsScreenProps {
  user: UserProfile;
  rewardPoints?: number;
  contributions?: ContributionHistoryItem[];
  onSavePreferences: (prefs: {
    timezone: string;
    currency: CurrencyCode;
    default_fuel_type: FuelGrade;
  }) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ProfileSettingsScreen({
  user,
  rewardPoints,
  contributions = [],
  onSavePreferences,
  onLogout,
}: ProfileSettingsScreenProps) {
  const { colors, isDark, toggleTheme } = useTheme();
  const [timezone, setTimezone] = useState(user.timezone || 'Asia/Manila');
  const [currency, setCurrency] = useState<CurrencyCode>(user.currency || 'PHP');
  const [defaultFuelType, setDefaultFuelType] = useState<FuelGrade>(
    user.default_fuel_type || 'diesel'
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSave = async () => {
    setFeedback(null);
    setSaving(true);
    try {
      await onSavePreferences({
        timezone,
        currency,
        default_fuel_type: defaultFuelType,
      });
      setFeedback('Preferences saved.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeScreen scrollable contentContainerStyle={styles.container}>
      <DriverRewardsCard
        rewardPoints={rewardPoints ?? user.reward_points ?? 0}
        contributions={contributions}
        timezone={timezone}
      />

      <View
        style={[
          styles.card,
          { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
        ]}
      >
        <Text style={[styles.title, { color: colors.textPrimary }]}>{user.name}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{user.email}</Text>

        <View style={styles.section}>
          <SearchablePicker
            label="Timezone"
            searchPlaceholder="Search timezones..."
            options={TIMEZONE_OPTIONS}
            selectedValue={timezone}
            onSelect={setTimezone}
          />
        </View>

        <View style={styles.section}>
          <SearchablePicker
            label="Currency"
            searchPlaceholder="Search currencies..."
            options={CURRENCY_OPTIONS}
            selectedValue={currency}
            onSelect={(val) => setCurrency(val as CurrencyCode)}
          />
        </View>

        <View style={styles.section}>
          <SearchablePicker
            label="Default Fuel Grade"
            searchPlaceholder="Search fuel grades..."
            options={FUEL_GRADE_OPTIONS}
            selectedValue={defaultFuelType}
            onSelect={(val) => setDefaultFuelType(val as FuelGrade)}
          />
        </View>

        <Pressable
          onPress={toggleTheme}
          accessibilityRole="button"
          style={[
            styles.themeButton,
            { backgroundColor: colors.bgCanvas, borderColor: colors.borderSubtle },
          ]}
        >
          {isDark ? (
            <Sun size={18} color={colors.brandPrimary} />
          ) : (
            <Moon size={18} color={colors.brandPrimary} />
          )}
          <Text style={[styles.themeButtonText, { color: colors.textPrimary }]}>
            Appearance: {isDark ? 'Dark Mode' : 'Light Mode'} (Tap to toggle)
          </Text>
        </Pressable>

        {feedback ? (
          <Text style={[styles.feedback, { color: colors.statusSavings }]}>{feedback}</Text>
        ) : null}

        <Pressable
          onPress={handleSave}
          disabled={saving}
          accessibilityRole="button"
          style={[
            styles.primaryButton,
            { backgroundColor: colors.brandPrimary, opacity: saving ? 0.65 : 1 },
          ]}
        >
          <Save size={18} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            {saving ? 'Saving...' : 'Save Preferences'}
          </Text>
        </Pressable>

        <Pressable
          onPress={onLogout}
          accessibilityRole="button"
          style={[styles.logoutButton, { borderColor: colors.statusDanger }]}
        >
          <LogOut size={18} color={colors.statusDanger} />
          <Text style={[styles.logoutText, { color: colors.statusDanger }]}>Sign Out</Text>
        </Pressable>
      </View>

      <LegalDocumentsSection />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
    marginBottom: 16,
  },
  section: {
    marginBottom: 14,
  },
  themeButton: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  themeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  feedback: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: 12,
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
