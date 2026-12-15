import * as Location from 'expo-location';
import { DEFAULT_FALLBACK_LOCATION } from '../data/philippineLocations';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationResolution {
  coordinates: Coordinates;
  source: 'gps' | 'manual_fallback';
  permissionDenied: boolean;
  label: string;
}

export const GPS_RATIONALE_MESSAGE =
  'iKarga uses your foreground GPS location only to calculate exact distance and net detour fuel savings to nearby gas stations.';

export async function requestForegroundCoordinates(
  timeoutMs = 8000
): Promise<LocationResolution> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      return {
        coordinates: {
          latitude: DEFAULT_FALLBACK_LOCATION.latitude,
          longitude: DEFAULT_FALLBACK_LOCATION.longitude,
        },
        source: 'manual_fallback',
        permissionDenied: true,
        label: DEFAULT_FALLBACK_LOCATION.label,
      };
    }

    const position = await Promise.race([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('GPS lookup timed out')), timeoutMs)
      ),
    ]);

    return {
      coordinates: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
      source: 'gps',
      permissionDenied: false,
      label: 'Current GPS Location',
    };
  } catch {
    return {
      coordinates: {
        latitude: DEFAULT_FALLBACK_LOCATION.latitude,
        longitude: DEFAULT_FALLBACK_LOCATION.longitude,
      },
      source: 'manual_fallback',
      permissionDenied: false,
      label: DEFAULT_FALLBACK_LOCATION.label,
    };
  }
}
