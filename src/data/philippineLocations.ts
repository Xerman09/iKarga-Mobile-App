export interface CityBarangayPreset {
  id: string;
  label: string;
  city: string;
  barangay: string;
  latitude: number;
  longitude: number;
}

export const PHILIPPINE_LOCATION_PRESETS: CityBarangayPreset[] = [
  {
    id: 'manila-quiapo',
    label: 'Manila — Quiapo / Espana',
    city: 'Manila',
    barangay: 'Quiapo',
    latitude: 14.5995,
    longitude: 120.9842,
  },
  {
    id: 'qc-cubao',
    label: 'Quezon City — Cubao / EDSA',
    city: 'Quezon City',
    barangay: 'Cubao',
    latitude: 14.6195,
    longitude: 121.0511,
  },
  {
    id: 'makati-poblacion',
    label: 'Makati — Ayala / Poblacion',
    city: 'Makati',
    barangay: 'Poblacion',
    latitude: 14.5547,
    longitude: 121.0244,
  },
  {
    id: 'taguig-bgc',
    label: 'Taguig — Fort Bonifacio (BGC)',
    city: 'Taguig',
    barangay: 'Fort Bonifacio',
    latitude: 14.5508,
    longitude: 121.0503,
  },
  {
    id: 'pasig-ortigas',
    label: 'Pasig — San Antonio (Ortigas)',
    city: 'Pasig',
    barangay: 'San Antonio',
    latitude: 14.587,
    longitude: 121.0615,
  },
  {
    id: 'cebu-lahug',
    label: 'Cebu City — Lahug / IT Park',
    city: 'Cebu City',
    barangay: 'Lahug',
    latitude: 10.3304,
    longitude: 123.9064,
  },
  {
    id: 'davao-poblacion',
    label: 'Davao City — Poblacion District',
    city: 'Davao City',
    barangay: 'Poblacion',
    latitude: 7.0731,
    longitude: 125.6128,
  },
];

export const DEFAULT_FALLBACK_LOCATION = PHILIPPINE_LOCATION_PRESETS[0];
