import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Fuel, MapPin, TrendingDown, User } from 'lucide-react-native';
import { LocationSelectorBanner } from './src/components/LocationSelectorBanner';
import { OtaUpdateBanner } from './src/components/OtaUpdateBanner';
import { StationFilterSheet } from './src/components/StationFilterSheet';
import { SkeletonCard } from './src/components/ui';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import {
  CityBarangayPreset,
  DEFAULT_FALLBACK_LOCATION,
} from './src/data/philippineLocations';
import { LoginScreen } from './src/screens/LoginScreen';
import { LogRefuelScreen } from './src/screens/LogRefuelScreen';
import { NearbyStationsScreen } from './src/screens/NearbyStationsScreen';
import { ProfileSettingsScreen } from './src/screens/ProfileSettingsScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import {
  ReportPriceScreen,
  generateReportIdempotencyKey,
} from './src/screens/ReportPriceScreen';
import { SavingsDashboardScreen } from './src/screens/SavingsDashboardScreen';
import { StationDetailScreen } from './src/screens/StationDetailScreen';
import { ApiRequestError, apiClient } from './src/services/apiClient';
import {
  LocationResolution,
  requestForegroundCoordinates,
} from './src/services/locationService';
import { offlinePriceReportQueue } from './src/services/offlinePriceReportQueue';
import { offlineRefuelQueue } from './src/services/offlineRefuelQueue';
import {
  configureNotificationHandler,
  registerForTuesdayPriceAdvisories,
} from './src/services/pushNotifications';
import { stationCache } from './src/services/stationCache';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import {
  FuelGrade,
  PriceReportInput,
  RefuelLogInput,
  StationDetail,
  StationSummary,
} from './src/types/api';
import {
  DEFAULT_STATION_FILTERS,
  StationFilterState,
} from './src/utils/stationFilters';

configureNotificationHandler();

type TabKey = 'nearby' | 'refuel' | 'savings' | 'profile';

function AuthenticatedApp() {
  const { colors, isDark } = useTheme();
  const { token, user, updatePreferences, logout, deleteAccount } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>('nearby');
  const [filters, setFilters] = useState<StationFilterState>({
    ...DEFAULT_STATION_FILTERS,
    fuelGrade: user?.default_fuel_type ?? 'diesel',
  });
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const [location, setLocation] = useState<LocationResolution>({
    coordinates: {
      latitude: DEFAULT_FALLBACK_LOCATION.latitude,
      longitude: DEFAULT_FALLBACK_LOCATION.longitude,
    },
    source: 'manual_fallback',
    permissionDenied: false,
    label: DEFAULT_FALLBACK_LOCATION.label,
  });
  const [selectedPresetId, setSelectedPresetId] = useState(DEFAULT_FALLBACK_LOCATION.id);

  const [stations, setStations] = useState<StationSummary[]>([]);
  const [loadingStations, setLoadingStations] = useState(false);
  const [stationsError, setStationsError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  const [selectedDetail, setSelectedDetail] = useState<StationDetail | null>(null);
  const [reportStation, setReportStation] = useState<StationDetail | null>(null);
  const [refuelStationId, setRefuelStationId] = useState<number | null>(null);
  const [refuelLogs, setRefuelLogs] = useState<RefuelLogInput[]>([]);

  useEffect(() => {
    registerForTuesdayPriceAdvisories().catch(() => {});
  }, []);

  const fetchNearbyStations = useCallback(async () => {
    setLoadingStations(true);
    setStationsError(null);

    try {
      const response = await apiClient.getNearbyStations(
        {
          lat: location.coordinates.latitude,
          lng: location.coordinates.longitude,
          fuel_type: filters.fuelGrade,
          radius_km: filters.radiusKm,
          is_24_hours: filters.only24Hours ? true : undefined,
          payment_method: filters.paymentMethod || undefined,
          sort: filters.sortBy,
        },
        token
      );

      const nextStations = response.data ?? [];
      setStations(nextStations);
      setIsOffline(false);
      await stationCache.saveNearby(nextStations);

      if (token) {
        await offlineRefuelQueue.flush((payload) =>
          apiClient.createRefuelLog(token, payload)
        );
        await offlinePriceReportQueue.flush((payload) =>
          apiClient.submitPriceReport(token, payload)
        );
      }
    } catch (err) {
      const cached = await stationCache.loadNearby();
      if (cached && cached.stations.length > 0) {
        setStations(cached.stations);
        setIsOffline(true);
      } else {
        setStationsError(
          err instanceof Error ? err.message : 'Unable to load nearby stations.'
        );
      }
    } finally {
      setLoadingStations(false);
    }
  }, [location.coordinates, filters, token]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        fetchNearbyStations().catch(() => {});
      }
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchNearbyStations]);

  const handleRequestGps = useCallback(async () => {
    const resolved = await requestForegroundCoordinates();
    setLocation(resolved);
  }, []);

  const handleSelectPreset = useCallback((preset: CityBarangayPreset) => {
    setSelectedPresetId(preset.id);
    setLocation({
      coordinates: { latitude: preset.latitude, longitude: preset.longitude },
      source: 'manual_fallback',
      permissionDenied: false,
      label: preset.label,
    });
  }, []);

  const handleOpenStation = useCallback(
    async (station: StationSummary) => {
      try {
        const res = await apiClient.getStationDetail(station.id, token);
        if (res.data) {
          setSelectedDetail(res.data);
          return;
        }
      } catch {
        // Fallback to cached summary detail when offline
      }

      setSelectedDetail({
        id: station.id,
        google_place_id: station.google_place_id,
        name: station.name,
        brand: station.brand,
        address: station.address,
        city: station.city,
        province: station.province,
        latitude: station.latitude,
        longitude: station.longitude,
        is_partner_verified: station.is_partner_verified,
        is_24_hours: station.is_24_hours,
        amenities: station.amenities,
        payment_methods: station.payment_methods,
        price_source_label: station.price?.source_label ?? null,
        freshness_timestamp: station.price?.updated_at_human ?? null,
        fuel_prices: station.price ? { [station.price.fuel_type]: station.price } : {},
        active_promos: [],
      });
    },
    [token]
  );

  const handleSubmitReport = useCallback(
    async (
      payload: PriceReportInput
    ): Promise<{ queuedOffline: boolean; status: string; pointsAwarded: number }> => {
      if (!token) {
        await offlinePriceReportQueue.enqueue(payload);
        setIsOffline(true);
        return { queuedOffline: true, status: 'pending', pointsAwarded: 0 };
      }

      try {
        const res = await apiClient.submitPriceReport(token, payload);
        return {
          queuedOffline: false,
          status: res.data?.status ?? 'pending',
          pointsAwarded: res.data?.points_awarded ?? 0,
        };
      } catch (err) {
        // The server rejected the report (validation, rate limit): show the
        // reason instead of queueing a request that will keep failing.
        if (err instanceof ApiRequestError) {
          throw err;
        }
        await offlinePriceReportQueue.enqueue(payload);
        setIsOffline(true);
        return { queuedOffline: true, status: 'pending', pointsAwarded: 0 };
      }
    },
    [token]
  );

  const handleConfirmPrice = useCallback(
    async (station: StationDetail, fuelType: FuelGrade, price: number) => {
      const result = await handleSubmitReport({
        station_id: station.id,
        station_name: station.name,
        mode: 'confirm',
        fuel_type: fuelType,
        reported_price: price,
        idempotency_key: generateReportIdempotencyKey(),
        submitted_at_iso: new Date().toISOString(),
      });
      if (result.queuedOffline) {
        // StationDetailScreen shows its "queued for sync" note on rejection.
        throw new Error('Queued offline.');
      }
    },
    [handleSubmitReport]
  );

  const handleSubmitRefuel = useCallback(
    async (payload: RefuelLogInput): Promise<{ queuedOffline: boolean }> => {
      setRefuelLogs((prev) => [payload, ...prev]);

      if (!token) {
        await offlineRefuelQueue.enqueue(payload);
        setIsOffline(true);
        return { queuedOffline: true };
      }

      try {
        await apiClient.createRefuelLog(token, payload);
        return { queuedOffline: false };
      } catch {
        await offlineRefuelQueue.enqueue(payload);
        setIsOffline(true);
        return { queuedOffline: true };
      }
    },
    [token]
  );

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.shell, { backgroundColor: colors.bgCanvas }]}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.body}>
        {reportStation ? (
          <ReportPriceScreen
            station={reportStation}
            onBack={() => setReportStation(null)}
            onSubmitReport={handleSubmitReport}
          />
        ) : selectedDetail ? (
          <StationDetailScreen
            station={selectedDetail}
            onBack={() => setSelectedDetail(null)}
            onLogRefuel={(detail) => {
              setRefuelStationId(detail.id);
              setSelectedDetail(null);
              setActiveTab('refuel');
            }}
            onConfirmPrice={handleConfirmPrice}
            onOpenReportPrice={(detail) => setReportStation(detail)}
          />
        ) : activeTab === 'nearby' ? (
          <NearbyStationsScreen
            stations={stations}
            filters={filters}
            loading={loadingStations}
            error={stationsError}
            isOffline={isOffline}
            onRetry={fetchNearbyStations}
            onOpenFilters={() => setFilterSheetOpen(true)}
            onSelectStation={handleOpenStation}
            headerSlot={
              <LocationSelectorBanner
                locationLabel={location.label}
                source={location.source}
                permissionDenied={location.permissionDenied}
                selectedPresetId={selectedPresetId}
                onRequestGps={handleRequestGps}
                onSelectPreset={handleSelectPreset}
              />
            }
          />
        ) : activeTab === 'refuel' ? (
          <LogRefuelScreen
            stations={stations}
            initialStationId={refuelStationId}
            defaultFuelGrade={user.default_fuel_type}
            currency={user.currency}
            onSubmitRefuel={handleSubmitRefuel}
          />
        ) : activeTab === 'savings' ? (
          <SavingsDashboardScreen
            logs={refuelLogs}
            currency={user.currency}
            timezone={user.timezone}
            onLogFirstRefuel={() => setActiveTab('refuel')}
          />
        ) : (
          <ProfileSettingsScreen
            user={user}
            onSavePreferences={updatePreferences}
            onLogout={logout}
            onDeleteAccount={deleteAccount}
          />
        )}
      </View>

      <SafeAreaView
        edges={['bottom']}
        style={[
          styles.tabBar,
          { backgroundColor: colors.bgSurface, borderTopColor: colors.borderSubtle },
        ]}
      >
        {(
          [
            { key: 'nearby', label: 'Nearby', icon: MapPin },
            { key: 'refuel', label: 'Refuel', icon: Fuel },
            { key: 'savings', label: 'Savings', icon: TrendingDown },
            { key: 'profile', label: 'Profile', icon: User },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key && !selectedDetail && !reportStation;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                setSelectedDetail(null);
                setReportStation(null);
                setActiveTab(tab.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={styles.tabButton}
            >
              <Icon
                size={20}
                color={active ? colors.brandPrimary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: active ? colors.brandPrimary : colors.textSecondary },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </SafeAreaView>

      <StationFilterSheet
        visible={filterSheetOpen}
        filters={filters}
        onApply={setFilters}
        onClose={() => setFilterSheetOpen(false)}
      />
    </SafeAreaView>
  );
}

function RootRouter() {
  const { user, loading, login, register } = useAuth();
  const { colors, isDark } = useTheme();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  if (loading) {
    return (
      <SafeAreaView
        edges={['top', 'right', 'bottom', 'left']}
        style={[styles.loadingWrap, { backgroundColor: colors.bgCanvas }]}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <SkeletonCard lines={4} />
      </SafeAreaView>
    );
  }

  if (!user) {
    return authMode === 'login' ? (
      <LoginScreen
        onLogin={login}
        onNavigateRegister={() => setAuthMode('register')}
      />
    ) : (
      <RegisterScreen
        onRegister={register}
        onNavigateLogin={() => setAuthMode('login')}
      />
    );
  }

  return <AuthenticatedApp />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <RootRouter />
          <OtaUpdateBanner />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 6,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
