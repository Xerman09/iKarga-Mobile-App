export type FuelGrade =
  | 'diesel'
  | 'unleaded_91'
  | 'premium_95'
  | 'premium_97'
  | 'kerosene';

export type CurrencyCode = 'PHP' | 'USD' | 'EUR' | 'SGD' | 'JPY' | 'GBP';

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  meta: Record<string, unknown>;
  error: ApiErrorPayload | null;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  timezone: string;
  currency: CurrencyCode;
  default_fuel_type: FuelGrade;
  reward_points: number;
  fleet_id: number | null;
  station_id: number | null;
  roles: string[];
  mfa_required: boolean;
  mfa_enabled: boolean;
  created_at_formatted: string | null;
}

export interface AuthPayload {
  token: string;
  token_type: 'Bearer';
  user: UserProfile;
}

export interface ResolvedPrice {
  fuel_type: FuelGrade;
  amount: number;
  formatted: string;
  source: string;
  source_label: string;
  tier: number;
  is_estimated: boolean;
  updated_at_human: string | null;
}

export interface DetourSavings {
  one_way_distance_km: number;
  round_trip_distance_km: number;
  refill_liters: number;
  vehicle_km_per_liter: number;
  detour_fuel_liters: number;
  detour_fuel_cost: number;
  area_average_price: number;
  station_price: number;
  gross_savings: number;
  net_savings: number;
  is_worth_detour: boolean;
  gross_savings_formatted: string;
  detour_fuel_cost_formatted: string;
  net_savings_formatted: string;
}

export interface StationSummary {
  id: number;
  google_place_id: string | null;
  name: string;
  brand: string;
  address: string;
  city: string;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  is_partner_verified: boolean;
  is_24_hours: boolean;
  amenities: string[];
  payment_methods: string[];
  distance_km: number;
  is_lowest_nearby: boolean;
  price: ResolvedPrice | null;
  detour_savings: DetourSavings | null;
}

export interface StationPromo {
  id: number;
  title: string;
  description: string | null;
  fuel_type: FuelGrade | null;
  discount_per_liter: number;
  discount_formatted: string;
  target_segment: string;
  starts_at_human: string | null;
  ends_at_human: string | null;
}

export interface StationDetail {
  id: number;
  google_place_id: string | null;
  name: string;
  brand: string;
  address: string;
  city: string;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  is_partner_verified: boolean;
  is_24_hours: boolean;
  amenities: string[];
  payment_methods: string[];
  price_source_label: string | null;
  freshness_timestamp: string | null;
  fuel_prices: Partial<Record<FuelGrade, ResolvedPrice>>;
  active_promos: StationPromo[];
}

export interface RefuelLogInput {
  station_id: number;
  station_name?: string;
  fuel_type: FuelGrade;
  liters: number;
  price_per_liter: number;
  baseline_price: number;
  odometer_km?: number | null;
  idempotency_key: string;
  logged_at_iso: string;
}

export interface PriceReportInput {
  station_id: number;
  station_name?: string;
  mode: 'confirm' | 'manual' | 'photo';
  fuel_type?: FuelGrade;
  reported_price?: number;
  image_uri?: string | null;
  image_mime_type?: string | null;
  idempotency_key: string;
  submitted_at_iso: string;
}

export interface ContributionHistoryItem {
  id: string;
  station_name: string;
  mode: 'confirm' | 'manual' | 'photo';
  fuel_type?: FuelGrade;
  reported_price?: number;
  status: 'pending' | 'approved' | 'quarantined' | 'rejected' | 'queued_offline';
  points_awarded: number;
  submitted_at_iso: string;
}
