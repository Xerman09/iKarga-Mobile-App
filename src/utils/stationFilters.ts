import { FuelGrade, StationSummary } from '../types/api';

export interface StationFilterState {
  fuelGrade: FuelGrade;
  radiusKm: number;
  only24Hours: boolean;
  paymentMethod: string;
  amenity: string;
  searchQuery: string;
  sortBy: 'net_savings' | 'price' | 'distance';
}

export const DEFAULT_STATION_FILTERS: StationFilterState = {
  fuelGrade: 'diesel',
  radiusKm: 5,
  only24Hours: false,
  paymentMethod: '',
  amenity: '',
  searchQuery: '',
  sortBy: 'net_savings',
};

export function applyStationFilters(
  stations: StationSummary[],
  filters: StationFilterState
): StationSummary[] {
  const q = filters.searchQuery.trim().toLowerCase();

  const filtered = stations.filter((station) => {
    if (station.distance_km > filters.radiusKm) {
      return false;
    }

    if (filters.only24Hours && !station.is_24_hours) {
      return false;
    }

    if (
      filters.paymentMethod !== '' &&
      !station.payment_methods
        .map((m) => m.toLowerCase())
        .includes(filters.paymentMethod.toLowerCase())
    ) {
      return false;
    }

    if (
      filters.amenity !== '' &&
      !station.amenities
        .map((a) => a.toLowerCase())
        .includes(filters.amenity.toLowerCase())
    ) {
      return false;
    }

    if (q !== '') {
      const hay = `${station.name} ${station.brand} ${station.address} ${station.city}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'price') {
      return (a.price?.amount ?? Number.POSITIVE_INFINITY) - (b.price?.amount ?? Number.POSITIVE_INFINITY);
    }
    if (filters.sortBy === 'distance') {
      return a.distance_km - b.distance_km;
    }
    return (
      (b.detour_savings?.net_savings ?? Number.NEGATIVE_INFINITY) -
      (a.detour_savings?.net_savings ?? Number.NEGATIVE_INFINITY)
    );
  });
}
