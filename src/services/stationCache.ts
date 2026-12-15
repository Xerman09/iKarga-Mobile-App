import AsyncStorage from '@react-native-async-storage/async-storage';
import { StationSummary } from '../types/api';

const NEARBY_CACHE_KEY = 'ikarga_cached_nearby_stations_v1';
const ROUTE_CACHE_KEY = 'ikarga_cached_route_stations_v1';

export interface CachedStationsPayload {
  stations: StationSummary[];
  syncedAtIso: string;
}

export const stationCache = {
  async saveNearby(stations: StationSummary[]): Promise<void> {
    const payload: CachedStationsPayload = {
      stations,
      syncedAtIso: new Date().toISOString(),
    };
    await AsyncStorage.setItem(NEARBY_CACHE_KEY, JSON.stringify(payload));
  },

  async loadNearby(): Promise<CachedStationsPayload | null> {
    try {
      const raw = await AsyncStorage.getItem(NEARBY_CACHE_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as CachedStationsPayload;
    } catch {
      return null;
    }
  },

  async saveRouteStations(stations: StationSummary[]): Promise<void> {
    const payload: CachedStationsPayload = {
      stations,
      syncedAtIso: new Date().toISOString(),
    };
    await AsyncStorage.setItem(ROUTE_CACHE_KEY, JSON.stringify(payload));
  },

  async loadRouteStations(): Promise<CachedStationsPayload | null> {
    try {
      const raw = await AsyncStorage.getItem(ROUTE_CACHE_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as CachedStationsPayload;
    } catch {
      return null;
    }
  },
};
