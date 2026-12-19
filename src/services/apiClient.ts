import {
  ApiEnvelope,
  AuthPayload,
  CurrencyCode,
  FuelGrade,
  PriceReportInput,
  RefuelLogInput,
  StationDetail,
  StationSummary,
  UserProfile,
} from '../types/api';
import { ensureSslPinning } from './sslPinning';

const DEFAULT_API_BASE = 'https://ikarga.usintellix.com/api/v1';

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  return configured && configured.trim().length > 0
    ? configured.replace(/\/+$/, '')
    : DEFAULT_API_BASE;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    token?: string | null;
    body?: unknown;
    headers?: Record<string, string>;
  } = {}
): Promise<ApiEnvelope<T>> {
  const isMultipart = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    // Multipart bodies let fetch set the boundary-bearing Content-Type itself.
    ...(isMultipart ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers ?? {}),
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  await ensureSslPinning(getApiBaseUrl());

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body:
      options.body === undefined
        ? undefined
        : isMultipart
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  });

  const payload = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !payload.success) {
    throw new ApiRequestError(
      payload.error?.message ?? 'Request failed. Please try again.',
      response.status,
      payload.error?.code ?? 'HTTP_ERROR'
    );
  }

  return payload;
}

export const apiClient = {
  register(input: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    timezone?: string;
    currency?: CurrencyCode;
    default_fuel_type?: FuelGrade;
    device_name?: string;
  }) {
    return request<AuthPayload>('/auth/register', {
      method: 'POST',
      body: input,
    });
  },

  login(input: { email: string; password: string; device_name?: string }) {
    return request<AuthPayload>('/auth/login', {
      method: 'POST',
      body: input,
    });
  },

  logout(token: string) {
    return request<{ revoked: boolean }>('/auth/logout', {
      method: 'POST',
      token,
    });
  },

  getMe(token: string) {
    return request<UserProfile>('/me', {
      method: 'GET',
      token,
    });
  },

  updatePreferences(
    token: string,
    prefs: Partial<{
      timezone: string;
      currency: CurrencyCode;
      default_fuel_type: FuelGrade;
    }>
  ) {
    return request<UserProfile>('/me/preferences', {
      method: 'PATCH',
      token,
      body: prefs,
    });
  },

  deleteAccount(token: string, password: string) {
    return request<{ erased: boolean; message: string }>('/me', {
      method: 'DELETE',
      token,
      body: { confirmation: 'DELETE', password },
    });
  },

  getNearbyStations(
    params: {
      lat: number;
      lng: number;
      fuel_type?: FuelGrade;
      radius_km?: number;
      is_24_hours?: boolean;
      payment_method?: string;
      brand?: string;
      sort?: 'price' | 'net_savings' | 'distance';
    },
    token?: string | null
  ) {
    const query = new URLSearchParams();
    query.set('lat', String(params.lat));
    query.set('lng', String(params.lng));
    if (params.fuel_type) query.set('fuel_type', params.fuel_type);
    if (params.radius_km) query.set('radius_km', String(params.radius_km));
    if (params.is_24_hours !== undefined) {
      query.set('is_24_hours', params.is_24_hours ? '1' : '0');
    }
    if (params.payment_method) query.set('payment_method', params.payment_method);
    if (params.brand) query.set('brand', params.brand);
    if (params.sort) query.set('sort', params.sort);

    return request<StationSummary[]>(`/stations/nearby?${query.toString()}`, {
      method: 'GET',
      token,
    });
  },

  getStationDetail(stationId: number, token?: string | null) {
    return request<StationDetail>(`/stations/${stationId}`, {
      method: 'GET',
      token,
    });
  },

  createRefuelLog(token: string, payload: RefuelLogInput) {
    return request<{ id: number }>('/refuel-logs', {
      method: 'POST',
      token,
      headers: {
        'Idempotency-Key': payload.idempotency_key,
      },
      body: {
        station_id: payload.station_id,
        fuel_type: payload.fuel_type,
        liters: payload.liters,
        price_per_liter: payload.price_per_liter,
        baseline_price: payload.baseline_price,
        odometer_km: payload.odometer_km ?? null,
      },
    });
  },

  submitPriceReport(token: string, payload: PriceReportInput) {
    return request<{
      id: number;
      status: 'pending' | 'approved' | 'quarantined' | 'rejected';
      points_awarded: number;
    }>(`/stations/${payload.station_id}/price-reports`, {
      method: 'POST',
      token,
      headers: {
        'Idempotency-Key': payload.idempotency_key,
      },
      body: buildPriceReportBody(payload),
    });
  },
};

/**
 * Photo reports must reach the server as multipart so the image file is
 * actually uploaded; manual and confirm reports stay JSON.
 */
export function buildPriceReportBody(payload: PriceReportInput): FormData | Record<string, unknown> {
  if (payload.mode === 'photo' && payload.image_uri) {
    const mimeType = payload.image_mime_type ?? 'image/jpeg';
    const extension = mimeType.split('/')[1] ?? 'jpg';
    const form = new FormData();
    form.append('mode', 'photo');
    // React Native's FormData accepts a { uri, name, type } file descriptor.
    form.append('image', {
      uri: payload.image_uri,
      name: `price-board-${payload.idempotency_key}.${extension}`,
      type: mimeType,
    } as unknown as Blob);
    return form;
  }

  return {
    mode: payload.mode,
    fuel_type: payload.fuel_type ?? null,
    reported_price: payload.reported_price ?? null,
  };
}
