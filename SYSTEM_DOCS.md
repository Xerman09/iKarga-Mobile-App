# iKarga — Driver Mobile App System Documentation (`SYSTEM_DOCS.md`)

**Product:** iKarga (Powered by USIntellix)
**Current Version:** `1.0.0`
**Repository:** `https://github.com/Xerman09/iKarga-Mobile-App`

## 1. Architecture Overview

- **Framework:** React Native + Expo SDK 58 (TypeScript, strict mode)
- **Core Modules:** `react-native-safe-area-context`, `expo-updates`, `expo-secure-store`, `lucide-react-native`
- **Quality & Testing:** ESLint (`eslint-config-expo`), TypeScript (`tsc --noEmit`), Jest (`jest-expo` + `@testing-library/react-native`)

## 2. Design System & Theme Context

- Semantic USIntellix Blue Light & Dark tokens live in `src/theme/tokens.ts`.
- `ThemeProvider` and `useTheme()` (`src/theme/ThemeContext.tsx`) provide `light`, `dark`, and `system` modes.
- Root `App.tsx` wraps the tree in `<SafeAreaProvider>` from `react-native-safe-area-context`.

## 3. Reusable UI Primitives (`src/components/ui/`)

All interactive tap targets enforce `>= 44x44px`:
- `SafeScreen`: Safe-area wrapper using `react-native-safe-area-context` with explicit `edges`.
- `SearchablePicker`: Modal picker with embedded search input and clear empty state.
- `SkeletonCard`: Loading placeholder card.
- `EmptyState`: Dashed surface with Lucide icon and optional CTA button.
- `ErrorRetry`: Alert surface with Lucide icon and Retry callback button.
- `OfflineBanner`: Non-blocking offline indicator with optional retry trigger.

## 4. Android Release Optimization

Configured via Expo config plugin `plugins/withAndroidReleaseOptimization.js` and `eas.json`:
- ProGuard/R8 minification (`android.enableProguardInReleaseBuilds=true`)
- Resource shrinking (`android.enableShrinkResourcesInReleaseBuilds=true`)
- `arm64-v8a` ABI split (`reactNativeArchitectures=arm64-v8a`)

## 5. Driver Mobile App MVP Screens & Services (`v0.5.0`)

- **Auth & Preferences (`src/context/AuthContext.tsx`, `src/services/tokenStore.ts`):**
  - `LoginScreen`, `RegisterScreen` (explicit non-pre-checked RA 10173 consent checkboxes), and `ProfileSettingsScreen` connected to `/api/v1/auth/*` and `/api/v1/me/preferences`.
  - Sanctum bearer tokens stored exclusively in `expo-secure-store`.
  - Persistent Light/Dark Mode, Timezone, Currency, and Default Fuel Grade (`src/utils/formatters.ts`).
- **Geospatial Discovery & Station Detail:**
  - Foreground GPS (`src/services/locationService.ts`) with searchable City/Barangay fallback (`LocationSelectorBanner`).
  - `NearbyStationsScreen` (toggleable Map/List views, Lowest Nearby `--status-savings` badge, source badge, freshness timestamp, Net Savings badge), `StationFilterSheet` (`300ms` debounced search), and `StationDetailScreen` (Google Maps / Waze deep links + active PUV promos).
- **Refuel Logging, Savings & Advisories:**
  - `LogRefuelScreen` (`POST /api/v1/refuel-logs` with `Idempotency-Key`), `SavingsDashboardScreen` (Daily/Monthly/Annual KPIs), and `src/services/pushNotifications.ts` (Expo Push Notifications for Tuesday price advisories).
- **Offline-First & In-App OTA:**
  - `src/services/stationCache.ts` caches nearby & route stations offline.
  - `src/services/offlineRefuelQueue.ts` queues offline refuels and auto-syncs with exponential backoff.
  - `src/components/OtaUpdateBanner.tsx` handles in-app OTA downloads and `Updates.reloadAsync()` without external browser redirects.

## 6. RA 10173 Legal Compliance, Account Erasure & Maestro E2E (`v1.0.0`)

- **Legal Policies (`src/components/LegalDocumentsSection.tsx`, `src/data/legalDocuments.ts`):** Accessible in-app viewer for Privacy Policy (RA 10173 + DPO `dpo@ikarga.ph`), Terms of Service, Refund Policy, and Cookie & Storage Policy.
- **Self-Serve Account Erasure (`src/screens/ProfileSettingsScreen.tsx`):** Confirmation-guarded `Delete My Account & Data` flow invoking backend PII anonymization and token revocation.
- **Maestro E2E Suite (`.maestro/`):** `onboarding_and_nearby.yaml` and `photo_report_and_offline.yaml` covering onboarding, lowest-price nearby search, filters, photo submission, offline cache fallback, and RA 10173 settings.

## 7. Quality Gates

```bash
npm run lint
npx tsc --noEmit
npm test
```
