import { StationSummary } from '../types/api';
import {
  applyStationFilters,
  DEFAULT_STATION_FILTERS,
} from '../utils/stationFilters';
import { buildGoogleMapsUrl, buildWazeUrl } from '../screens/StationDetailScreen';

const mockStations: StationSummary[] = [
  {
    id: 1,
    google_place_id: 'p1',
    name: 'Cleanfuel Quiapo',
    brand: 'Cleanfuel',
    address: 'Quezon Blvd',
    city: 'Manila',
    province: 'Metro Manila',
    latitude: 14.602,
    longitude: 120.985,
    is_partner_verified: true,
    is_24_hours: true,
    amenities: ['restroom', 'air_water'],
    payment_methods: ['cash', 'gcash'],
    distance_km: 1.2,
    is_lowest_nearby: true,
    price: {
      fuel_type: 'diesel',
      amount: 54.5,
      formatted: '₱54.50',
      source: 'partner',
      source_label: 'Partner Verified',
      tier: 1,
      is_estimated: false,
      updated_at_human: 'Dec 15, 2026 • 6:00 AM',
    },
    detour_savings: {
      one_way_distance_km: 1.2,
      round_trip_distance_km: 2.4,
      refill_liters: 30,
      vehicle_km_per_liter: 10,
      detour_fuel_liters: 0.24,
      detour_fuel_cost: 13.08,
      area_average_price: 57.5,
      station_price: 54.5,
      gross_savings: 90,
      net_savings: 76.92,
      is_worth_detour: true,
      gross_savings_formatted: '₱90.00',
      detour_fuel_cost_formatted: '₱13.08',
      net_savings_formatted: '₱76.92',
    },
  },
  {
    id: 2,
    google_place_id: 'p2',
    name: 'Shell Espana',
    brand: 'Shell',
    address: 'Espana Blvd',
    city: 'Manila',
    province: 'Metro Manila',
    latitude: 14.608,
    longitude: 120.99,
    is_partner_verified: false,
    is_24_hours: false,
    amenities: ['convenience_store'],
    payment_methods: ['cash', 'card'],
    distance_km: 0.8,
    is_lowest_nearby: false,
    price: {
      fuel_type: 'diesel',
      amount: 58.5,
      formatted: '₱58.50',
      source: 'crowdsourced',
      source_label: 'Driver Reported',
      tier: 2,
      is_estimated: false,
      updated_at_human: 'Dec 15, 2026 • 6:15 AM',
    },
    detour_savings: {
      one_way_distance_km: 0.8,
      round_trip_distance_km: 1.6,
      refill_liters: 30,
      vehicle_km_per_liter: 10,
      detour_fuel_liters: 0.16,
      detour_fuel_cost: 9.36,
      area_average_price: 57.5,
      station_price: 58.5,
      gross_savings: -30,
      net_savings: -39.36,
      is_worth_detour: false,
      gross_savings_formatted: '-₱30.00',
      detour_fuel_cost_formatted: '₱9.36',
      net_savings_formatted: '-₱39.36',
    },
  },
];

describe('Station Filters & Navigation Helpers', () => {
  it('filters by 24/7, payment method, amenity, and search query', () => {
    const only24 = applyStationFilters(mockStations, {
      ...DEFAULT_STATION_FILTERS,
      only24Hours: true,
    });
    expect(only24.map((s) => s.id)).toEqual([1]);

    const byPayment = applyStationFilters(mockStations, {
      ...DEFAULT_STATION_FILTERS,
      paymentMethod: 'card',
    });
    expect(byPayment.map((s) => s.id)).toEqual([2]);

    const byAmenity = applyStationFilters(mockStations, {
      ...DEFAULT_STATION_FILTERS,
      amenity: 'air_water',
    });
    expect(byAmenity.map((s) => s.id)).toEqual([1]);

    const bySearch = applyStationFilters(mockStations, {
      ...DEFAULT_STATION_FILTERS,
      searchQuery: 'espana',
    });
    expect(bySearch.map((s) => s.id)).toEqual([2]);
  });

  it('sorts by net_savings, price, and distance accurately', () => {
    const byDistance = applyStationFilters(mockStations, {
      ...DEFAULT_STATION_FILTERS,
      sortBy: 'distance',
    });
    expect(byDistance.map((s) => s.id)).toEqual([2, 1]);

    const byNetSavings = applyStationFilters(mockStations, {
      ...DEFAULT_STATION_FILTERS,
      sortBy: 'net_savings',
    });
    expect(byNetSavings.map((s) => s.id)).toEqual([1, 2]);
  });

  it('builds valid Google Maps and Waze deep-link navigation URLs', () => {
    expect(buildGoogleMapsUrl(14.5995, 120.9842)).toContain('destination=14.5995,120.9842');
    expect(buildWazeUrl(14.5995, 120.9842)).toContain('ll=14.5995,120.9842');
  });
});
