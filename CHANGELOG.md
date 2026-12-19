# Changelog

All notable changes to **iKarga-Mobile-App** are documented in this file.

## [1.0.14] - 2026-12-19

### Security
- VULN-037: Pin the Let's Encrypt ISRG root keys (Root YR, X1, X2 backup) for ikarga.usintellix.com via react-native-ssl-public-key-pinning; fails open outside production, in Expo Go, when EXPO_PUBLIC_SSL_PINNING=off, or after 2028-06-30. Requires a new native build. (VULN-037)

## [1.0.13] - 2026-12-19

### Security
- VULN-040: Set expo.android.allowBackup to false so the Android manifest disables auto backup of app data. (VULN-040)

## [1.0.12] - 2026-12-19

### Security
- VULN-038: Added an npm override moving minimatch ^10 consumers (including @expo/fingerprint) to 11.0.19, closing the build-time ReDoS and escape() advisories. (VULN-038)

## [1.0.11] - 2026-12-19

### Security
- VULN-031: Offline refuel and price report queues now live in expo-secure-store (chunked, AFTER_FIRST_UNLOCK) instead of plaintext AsyncStorage, with one-time migration of legacy queues. (VULN-031)

## [1.0.10] - 2026-12-19

### Security
- VULN-030: Added an npm override forcing css-what ^8.1.0 under react-native-svg and lucide-react-native, closing the CSS selector injection and stack overflow advisories. (VULN-030)

## [1.0.9] - 2026-12-19

### Security
- VULN-009: `softprops/action-gh-release` in the Android APK release workflow is pinned to commit SHA (v2.6.2), and Dependabot keeps GitHub Actions pins current.

## [1.0.8] - 2026-12-19

### Security
- VULN-007: Delete My Account now asks for the current password and sends it with `DELETE /me`, matching the backend re-authentication requirement (iKarga-Landing-Page 1.0.8).

## [1.0.7] - 2026-12-19

### Fixed
- Photo price reports now upload the captured image as `multipart/form-data` (`image` field) so the Gemini OCR pipeline receives it. Previously every report was sent as JSON and the photo was dropped, leaving the server with neither an image nor a price.

## [1.0.6] - 2026-12-19

### Fixed
- Station Detail **Confirm Price** now submits a `confirm` price report (queued offline when disconnected) instead of silently doing nothing, and **Snap / Report** now appears and opens `ReportPriceScreen`, which was previously unreachable. Queued price reports now sync alongside queued refuel logs; server-rejected reports surface their error instead of being queued.

## [1.0.5] - 2026-12-19

### Fixed
- Delete My Account & Data now calls `DELETE /api/v1/me` with the `DELETE` confirmation and only signs out after the server confirms erasure. Previously the app never passed the delete handler, so "Erase Data" fell back to a plain logout and no data was anonymized. Erasure failures now show inside the confirmation modal.

## [1.0.0] - 2026-12-15

### Added
- Added accessible RA 10173 Privacy Policy, Terms of Service, Refund Policy, and Cookie & Storage Policy viewer (`LegalDocumentsSection`, `src/data/legalDocuments.ts`) with DPO contact (`dpo@ikarga.ph`) in `ProfileSettingsScreen`.
- Added self-serve **Delete My Account & Data** confirmation workflow in `ProfileSettingsScreen` connected to `DELETE /api/v1/me` PII anonymization and token revocation.
- Added Maestro E2E flows (`.maestro/onboarding_and_nearby.yaml`, `.maestro/photo_report_and_offline.yaml`) and Jest legal/privacy verification tests (`src/__tests__/legalAndE2eFlows.test.tsx`, 6 suites / 17 tests passing).

## [0.6.0] - 2026-12-15

### Added
- Added one-tap **Confirm Price** button on `StationDetailScreen` to refresh station price staleness timestamps.
- Built `ReportPriceScreen` ("Report / Snap Price Board") supporting camera/gallery capture via `expo-image-picker`, manual price entry, and offline queueing (`offlinePriceReportQueue`).
- Built `DriverRewardsCard` displaying driver reward points balance and contribution history in `ProfileSettingsScreen`.

## [0.5.0] - 2026-12-15

### Added
- Built `LoginScreen`, `RegisterScreen` (explicit RA 10173 opt-in consent), `ProfileSettingsScreen`, `apiClient`, and `AuthContext` storing Sanctum tokens strictly in `expo-secure-store`.
- Added currency & timezone formatters (`src/utils/formatters.ts`) and persistent Light/Dark theme selection.
- Implemented foreground GPS location (`locationService`) with searchable Philippine City/Barangay fallback (`LocationSelectorBanner`).
- Built `NearbyStationsScreen` (toggleable Map & List views, Lowest Nearby highlight, price source & Net Savings badges), `StationFilterSheet` (300ms debounced search), and `StationDetailScreen` (Google Maps & Waze deep links, active PUV promos).
- Built `LogRefuelScreen` (`Idempotency-Key` header), `SavingsDashboardScreen` (Daily/Monthly/Annual savings), and Expo Push Notifications for weekly Tuesday price advisories.
- Implemented offline station caching (`stationCache`), offline refuel queue with exponential backoff (`offlineRefuelQueue`), and in-app OTA updates (`OtaUpdateBanner` via `expo-updates`).
- Added Jest test suites for savings formatting, offline backoff queue retry, and station filter/navigation logic (5 suites, 14 tests passing).

## [0.1.0] - 2026-12-15

### Added
- Initialized Expo SDK 58 TypeScript app with `react-native-safe-area-context`, `expo-updates`, `expo-secure-store`, `lucide-react-native`, ESLint, and Jest.
- Wrapped root layout in `<SafeAreaProvider>` and implemented the USIntellix Blue Light/Dark `ThemeProvider` and `useTheme()` context.
- Built reusable mobile UI primitives (`SafeScreen`, `SearchablePicker`, `SkeletonCard`, `EmptyState`, `ErrorRetry`, `OfflineBanner`) with `>= 44x44px` tap targets and Jest unit/component tests.
- Configured Android release optimization config plugin (ProGuard/R8, `enableShrinkResourcesInReleaseBuilds`, `arm64-v8a` ABI split) and `eas.json` build profiles.
- Added starter `SYSTEM_DOCS.md`, `CHANGELOG.md`, and `ISSUES.md`.
