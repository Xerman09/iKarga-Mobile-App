# Master AI Agent Checklist & Prompt-Ready Development Roadmap: iKarga (`AGENTS.md` / `CLAUDE.md`)

**Product:** iKarga (Powered by USIntellix)

**Domain:** Real-Time Fuel Price Intelligence, Detour Savings & Fleet Management Platform (Philippines)

**Target Release:** `v1.0.0` (Current Bootstrap: `v0.1.0`)

**Repositories:**

* **Web, Portals & API:** `https://github.com/Xerman09/iKarga-Landing-Page` (Laravel 13, PHP 8.3+, Tailwind CSS, Blade/Livewire, PostgreSQL + PostGIS, Redis/Horizon)

* **Driver Mobile App:** `https://github.com/Xerman09/iKarga-Mobile-App` (React Native + Expo SDK 58, TypeScript)

## AI Execution Protocol (Read Before Starting)

You are the autonomous engineering agent for **iKarga**. When instructed to execute this document (e.g., *"Start Phase 0"* or *"Execute 1.1"*):

1. **Work Strictly in Order:** Execute sub-phases and checklist items sequentially (`0.1` -> `0.2` -> `0.3` ... -> `7.4`). Never skip an item or leave `TODO` placeholders in production code.

2. **Branch per Phase:** Create or switch to the specified Git branch before writing code.

3. **Commit Every Item (Mandatory):** After completing **every single checklist item** (`- [ ]`), run the applicable lint/typecheck/tests, mark the item as done (`- [x]`) in this file, update `SYSTEM_DOCS.md`, `CHANGELOG.md`, and `ISSUES.md` as needed, and immediately stage and run `git commit` with a clear Conventional Commit message (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).

4. **Version & Push Every Phase (Mandatory):** At the end of each full Phase, run all Pre-Commit Quality Gates (Section 1), increment the Semantic Version (`MAJOR.MINOR.PATCH`) in `package.json` / `app.json`, commit the phase release, and execute `git push -u origin <branch>` to push the completed phase to the remote repository.

5. **Zero Emojis:** Never output Unicode emojis in code, UI, commits, or docs. Use Lucide icons exclusively.

## 0. Granular Phased Development Roadmap (Prompt-Ready)

### Phase 0: Repository Bootstrap, Design System & CI/CD Foundation (`v0.1.0`)

**Branch:** `chore/phase-0-bootstrap`

#### 0.1 Laravel 13 Core Setup (`iKarga-Landing-Page`)

* [x] Initialize Laravel 13 (PHP 8.3+) with Vite, Tailwind CSS, Livewire 3, and `blade-lucide-icons`. *(Commit upon completion)*

* [x] Install dev quality tools: `laravel/pint`, `larastan/larastan`, and `pestphp/pest`. *(Commit upon completion)*

* [x] Set `'timezone' => 'Asia/Manila'` in `config/app.php`. *(Commit upon completion)*

* [x] Configure strict `.gitignore` (excluding `.env`, `.env.local`, `/vendor`, `/node_modules`, `/public/build`, `/public/hot`, `/storage/*.key`). *(Commit upon completion)*

* [x] Create `.env.example` with dummy placeholders (`DB_CONNECTION=pgsql`, `REDIS_HOST`, `GOOGLE_MAPS_API_KEY`, `GEMINI_API_KEY`, `TURNSTILE_SECRET_KEY`, `SENTRY_DSN`). *(Commit upon completion)*

* [x] Create `GET /api/health` returning HTTP 200 JSON verifying PostgreSQL, Redis cache, and queue connectivity. *(Commit upon completion)*

#### 0.2 USIntellix Blue Design System & Base Layouts (`iKarga-Landing-Page`)

* [x] Define all USIntellix Blue semantic CSS variables (Section 3) for **Universal Light & Dark Mode** in `resources/css/app.css`. *(Commit upon completion)*

* [x] Configure typography: `Plus Jakarta Sans` (headings/KPIs), `Inter` (body/controls), `JetBrains Mono` with `tabular-nums` (prices, liters, coordinates). *(Commit upon completion)*

* [x] Build reusable Blade/Livewire base components:

  * [x] Theme toggle (Light/Dark persistence). *(Commit upon completion)*

  * [x] Searchable dropdown/select component (embedded filter input). *(Commit upon completion)*

  * [x] Standard UI state components: Skeleton Loader, Empty State (with CTA), and Error State (with Retry button). *(Commit upon completion)*

#### 0.3 Expo Mobile App Bootstrap (`iKarga-Mobile-App`)

* [x] Initialize Expo (SDK 58, TypeScript) with `react-native-safe-area-context`, `expo-updates`, `expo-secure-store`, `lucide-react-native`, ESLint, and Jest. *(Commit upon completion)*

* [x] Wrap root layout in `<SafeAreaProvider>` and implement the shared USIntellix Blue Light/Dark theme context. *(Commit upon completion)*

* [x] Build reusable mobile UI primitives: `SafeScreen`, `SearchablePicker`, `SkeletonCard`, `EmptyState`, `ErrorRetry`, and `OfflineBanner` (all tap targets `>= 44x44px`). *(Commit upon completion)*

* [x] Configure Android release optimization in `android/app/build.gradle` / EAS config: ProGuard/R8 minification, `enableShrinkResourcesInReleaseBuilds = true`, and `arm64-v8a` ABI split. *(Commit upon completion)*

#### 0.4 Documentation & CI/CD Pipelines (Both Repos)

* [x] Create starter `SYSTEM_DOCS.md`, `CHANGELOG.md`, and `ISSUES.md` in both repositories. *(Commit upon completion)*

* [x] Add GitHub Actions workflows:

  * [x] `iKarga-Landing-Page`: Pint, PHPStan, Pest, Vite build, `composer audit`, `npm audit`. *(Commit upon completion)*

  * [x] `iKarga-Mobile-App`: ESLint, `tsc --noEmit`, Jest, and manual/tag-triggered Android APK release workflow. *(Commit upon completion)*

* [x] **Phase 0 Exit Gate:** All CI checks pass, `/api/health` returns 200, commit `v0.1.0`, and run `git push -u origin chore/phase-0-bootstrap`.

### Phase 1: Core Database, Authentication, RBAC & Localization (`v0.2.0`)

**Branch:** `feat/phase-1-core-auth-db`

#### 1.1 PostgreSQL + PostGIS Schema & Auditable Soft Deletes (`iKarga-Landing-Page`)

* [x] Enable PostGIS extension in migration (`CREATE EXTENSION IF NOT EXISTS postgis;`). *(Commit upon completion)*

* [x] Create `App\Traits\AuditableSoftDeletes` automatically managing `is_deleted`, `deleted_at`, `deleted_by`, `created_by`, `updated_by`, `created_at`, and `updated_at` (blocking hard deletes on core models). *(Commit upon completion)*

* [x] Create backward-compatible migrations (each with a tested `down()` rollback) for:

  * [x] `users` (with `timezone`, `currency`, `default_fuel_type`, `reward_points`). *(Commit upon completion)*

  * [x] `fleets` & `vehicles` (linked to `fleet_id`, `plate_number`, `fuel_type`, `expected_km_per_liter`). *(Commit upon completion)*

  * [x] `stations` (`google_place_id`, `name`, `brand`, `address`, `city`, `province`, `location` `GEOGRAPHY(POINT, 4326)`, `is_partner_verified`, `is_24_hours`, `amenities_json`, `payment_methods_json`). *(Commit upon completion)*

  * [x] `fuel_prices` (`station_id`, `fuel_type`, `price` `NUMERIC(10,2)`, `source`, `verified_at`, `expires_at`). *(Commit upon completion)*

  * [x] `price_reports` (crowdsourced & OCR submissions with `status`: `pending`, `approved`, `quarantined`, `rejected`). *(Commit upon completion)*

  * [x] `refuel_logs` (`user_id`, `fleet_id`, `vehicle_id`, `station_id`, `fuel_type`, `liters` `NUMERIC(10,2)`, `price_per_liter` `NUMERIC(10,2)`, `total_amount` `NUMERIC(10,2)`, `baseline_price` `NUMERIC(10,2)`, `savings_amount` `NUMERIC(10,2)`, `odometer_km`, `receipt_path`, `idempotency_key`). *(Commit upon completion)*

  * [x] `station_promos`, `doe_baselines`, and `audit_logs`. *(Commit upon completion)*

* [x] Add PostGIS `GIST` index on `stations(location)` and composite indexes on `fuel_prices(station_id, fuel_type, is_deleted, updated_at DESC)` and `refuel_logs(fleet_id, vehicle_id, created_at DESC)`. *(Commit upon completion)*

#### 1.2 Authentication, Sessions & Security Controls (`iKarga-Landing-Page`)

* [x] Configure **Laravel Sanctum**: `HttpOnly`, `Secure`, `SameSite=Lax` cookies for web portals; revocable personal access tokens for `iKarga-Mobile-App`. *(Commit upon completion)*

* [x] Enforce `Argon2id` password hashing in `config/hashing.php`. *(Commit upon completion)*

* [x] Configure **Laravel Fortify** with mandatory Multi-Factor Authentication (MFA/2FA) for `fleet_manager`, `pilot_viewer`, and `super_admin` roles. *(Commit upon completion)*

* [x] Apply strict rate limiting (`throttle:auth`) on login, registration, password reset, and OTP endpoints. *(Commit upon completion)*

#### 1.3 Role-Based Access Control (RBAC) & Tenant Policies (`iKarga-Landing-Page`)

* [x] Install and seed **Spatie Laravel Permission** roles: `driver`, `station_staff`, `fleet_manager`, `pilot_viewer`, `super_admin`. *(Commit upon completion)*

* [x] Write Laravel Policies enforcing strict record ownership:

  * [x] Drivers can only view/edit their own `refuel_logs` and `price_reports`. *(Commit upon completion)*

  * [x] `station_staff` can only manage their assigned `station_id`. *(Commit upon completion)*

  * [x] `fleet_manager` can only access resources scoped to their `fleet_id`. *(Commit upon completion)*

#### 1.4 Standardized API Contract & Localization Helpers (`iKarga-Landing-Page`)

* [x] Build `App\Support\ApiResponse` returning `{ success, data, meta, error }` with consistent HTTP status codes and cursor/offset pagination metadata. *(Commit upon completion)*

* [x] Build `CurrencyFormatter` (`PHP` -> `₱1,250.00`, `USD` -> `$1,250.00`) and `DateFormatter` (converting UTC `TIMESTAMPTZ` to user's selected timezone, e.g., `Dec 15, 2026 • 6:00 AM`). *(Commit upon completion)*

* [x] Build Auth & Profile API endpoints (`POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/me`, `PATCH /api/v1/me/preferences`) using dedicated `FormRequest` classes. *(Commit upon completion)*

#### 1.5 Phase 1 Testing & Verification

* [x] Write Pest/PHPUnit tests covering registration, login, token revocation, MFA enforcement, RBAC/tenant isolation, soft-delete audit columns, and currency/timezone formatting. *(Commit upon completion)*

* [x] **Phase 1 Exit Gate:** All tests pass, migrations roll back and re-run cleanly, commit `v0.2.0`, and run `git push -u origin feat/phase-1-core-auth-db`.

### Phase 2: Hybrid Fuel Price Engine & Geospatial Discovery (`v0.3.0`)

**Branch:** `feat/phase-2-fuel-price-engine`

#### 2.1 Google Maps Places API (New) Station Seeder (`iKarga-Landing-Page`)

* [x] Build `GooglePlacesStationService` calling `POST https://places.googleapis.com/v1/places:searchNearby` with field mask `places.id,places.displayName,places.formattedAddress,places.location,places.fuelOptions`. *(Commit upon completion)*

* [x] Create Artisan command `php artisan ikarga:sync-stations --lat= --lng= --radius=` to upsert stations into PostgreSQL and opportunistically store `fuelOptions` prices (`source = 'google_places'`). *(Commit upon completion)*

* [x] Ensure mobile clients NEVER call Google Places directly for map pans—all queries read from the local PostGIS cache. *(Commit upon completion)*

#### 2.2 DOE Weekly Baseline & Tuesday Auto-Adjust Engine (`iKarga-Landing-Page`)

* [x] Build `DoeBaselineService` and admin upload/import command for weekly DOE prevailing retail prices by city, brand, and fuel grade (`diesel`, `unleaded_91`, `premium_95`, `premium_97`, `kerosene`). *(Commit upon completion)*

* [x] Create `ApplyTuesdayPriceAdjustmentJob` (queued via Redis/Horizon) that applies announced uniform weekly deltas (e.g., Diesel `-₱4.00`, Gasoline `-₱0.40`) to stations without a fresher Tier 1–2 update, tagging them `source = 'estimated_tuesday_delta'`. *(Commit upon completion)*

* [x] Schedule the Tuesday adjustment check in `routes/console.php` at `06:00` with `->timezone('Asia/Manila')`. *(Commit upon completion)*

#### 2.3 4-Tier Price Resolution & Net-Savings Detour Calculator (`iKarga-Landing-Page`)

* [x] Build `FuelPriceResolver` enforcing strict precedence (`partner` -> `ocr_verified`/`crowdsourced` -> `google_places` -> `estimated_tuesday_delta`/`doe_baseline`). *(Commit upon completion)*

* [x] Build `DetourSavingsCalculator`: given driver GPS, station GPS, tank refill liters (default `30L`), and vehicle efficiency (default `10 km/L`), calculate round-trip detour distance/fuel cost, gross savings vs. area average, and **Net Savings** (`gross_savings - detour_fuel_cost`). *(Commit upon completion)*

#### 2.4 Geospatial Nearby Stations API & Tests (`iKarga-Landing-Page`)

* [x] Build `GET /api/v1/stations/nearby` using PostGIS `ST_DWithin` and `ST_Distance`, supporting filters (`fuel_type`, `radius_km`, `is_24_hours`, `payment_method`, `brand`, `sort=price|net_savings|distance`) with pagination. *(Commit upon completion)*

* [x] Build `GET /api/v1/stations/{station}` returning full station details, all fuel grades, active promos, price source label, and human-readable freshness timestamp. *(Commit upon completion)*

* [x] Write Pest/PHPUnit tests verifying PostGIS radius queries, Tier 1–4 precedence, Tuesday cron math, and DetourSavingsCalculator edge cases. *(Commit upon completion)*

* [x] **Phase 2 Exit Gate:** All tests pass, `EXPLAIN ANALYZE` confirms `GIST` index usage, commit `v0.3.0`, and run `git push -u origin feat/phase-2-fuel-price-engine`.

### Phase 3: Public Landing Page & Station Partner Console (`v0.4.0`)

**Branch:** `feat/phase-3-landing-and-partners`

#### 3.1 Public Landing Page (`iKarga-Landing-Page`)

* [x] Build responsive marketing landing page (`/`) branded **iKarga — Powered by USIntellix** using the USIntellix Blue palette (Light & Dark Mode). *(Commit upon completion)*

* [x] Include sections: Hero with live savings estimator widget, Driver & PUV Benefits, Fleet Operator ROI Calculator (1 to 500+ vehicles), Station Partner Program, DOTr/LGU Pilot Proposition, and Partner/Demo Request Form (protected by Cloudflare Turnstile). *(Commit upon completion)*

* [x] Verify WCAG AA color contrast, semantic HTML, descriptive `alt` text, and keyboard navigation. *(Commit upon completion)*

#### 3.2 Station Partner Console — Live Pricing (`iKarga-Landing-Page`)

* [x] Build authenticated `/partner` portal (restricted to `station_staff` & `super_admin`). *(Commit upon completion)*

* [x] Implement **Instant Price Publishing** form (Livewire): update per-liter prices for all fuel grades in real time, immediately promoting the station to Tier 1 (`source = 'partner'`, `is_partner_verified = true`) and logging an `audit_logs` entry. *(Commit upon completion)*

* [x] Display historical price change log with human-readable timestamps in the partner's selected timezone. *(Commit upon completion)*

#### 3.3 Station Partner Console — Promos & Local Benchmarking (`iKarga-Landing-Page`)

* [x] Build **Fleet & PUV Promo Manager**: create/pause targeted per-liter rebates or off-peak discounts for registered PUV cooperatives and fleets. *(Commit upon completion)*

* [x] Build **Anonymized Competitive Benchmarking** widget: compare the partner's current prices against anonymized min/avg/max prices of neighboring stations within a `3 km`–`5 km` radius. *(Commit upon completion)*

#### 3.4 Phase 3 QA & Visual Verification

* [x] Verify all dropdowns (City, Brand, Fuel Grade) are searchable and all Livewire views handle Loading, Empty, and Error states. *(Commit upon completion)*

* [x] Write Pest feature tests for partner price publishing, promo CRUD, and cross-station authorization isolation. *(Commit upon completion)*

* [x] Verify responsive layout at `1440px`, `768px`, and `375px` in Light and Dark modes. *(Commit upon completion)*

* [x] **Phase 3 Exit Gate:** All tests and visual checks pass, commit `v0.4.0`, and run `git push -u origin feat/phase-3-landing-and-partners`.

### Phase 4: Driver Mobile App MVP (`v0.5.0`)

**Branch:** `feat/phase-4-driver-mobile-mvp`

#### 4.1 Mobile Auth, Onboarding & Preferences (`iKarga-Mobile-App`)

* [x] Build Login, Register (with explicit opt-in consent checkboxes), and Profile Settings screens connected to `/api/v1/auth/*` and `/api/v1/me/preferences`. *(Commit upon completion)*

* [x] Store Sanctum bearer tokens strictly in `expo-secure-store`. *(Commit upon completion)*

* [x] Implement user-selectable **Timezone**, **Currency**, **Default Fuel Grade**, and **Light/Dark Mode** toggle. *(Commit upon completion)*

#### 4.2 Nearby Fuel Price Map, List & Detour Calculator (`iKarga-Mobile-App`)

* [ ] Implement foreground GPS location request with clear rationale and a manual City/Barangay searchable fallback if GPS is denied or unavailable. *(Commit upon completion)*

* [ ] Build **Nearby Stations** screen with toggleable Map View and List View (highlighting Lowest Nearby with `--status-savings`, price source badge, freshness timestamp, and Net Savings badge). *(Commit upon completion)*

* [ ] Add searchable filter sheet: Fuel Grade, Radius, 24/7 Open, Payment Methods, and Amenities (debounce search inputs by `300ms`). *(Commit upon completion)*

* [ ] Build **Station Detail** screen with one-tap navigation launch (Google Maps / Waze) and active PUV promos. *(Commit upon completion)*

#### 4.3 Personal Refuel Log, Savings Tracker & Price Alerts (`iKarga-Mobile-App`)

* [ ] Build **Log Refuel** screen (station, fuel grade, liters, price/L, odometer) calling `POST /api/v1/refuel-logs` with an `Idempotency-Key` header. *(Commit upon completion)*

* [ ] Build **My Savings Dashboard** showing Daily, Monthly, and Annual savings vs. area average formatted cleanly in user's currency. *(Commit upon completion)*

* [ ] Integrate Expo Push Notifications for weekly Tuesday price hike/rollback advisories. *(Commit upon completion)*

#### 4.4 Offline-First Caching & In-App OTA Updates (`iKarga-Mobile-App`)

* [ ] Cache latest synced nearby stations and regular route stations in local storage (SQLite/MMKV) so prices remain readable offline. *(Commit upon completion)*

* [ ] Queue offline refuel logs locally, show non-blocking `OfflineBanner`, and auto-sync with exponential backoff when connectivity returns. *(Commit upon completion)*

* [ ] Implement silent/in-app OTA updates via `expo-updates` (in-app banner -> download -> `Updates.reloadAsync()`; never redirect to external browser). *(Commit upon completion)*

#### 4.5 Phase 4 Testing & Test APK Build

* [ ] Write Jest unit/component tests for savings formatting, offline queue retry, and filter logic. *(Commit upon completion)*

* [ ] Trigger GitHub Actions Android APK workflow, monitor via `gh run watch`, and verify APK size optimization (`arm64-v8a` + R8). *(Commit upon completion)*

* [ ] **Phase 4 Exit Gate:** All Jest tests pass, APK builds cleanly, commit `v0.5.0`, and run `git push -u origin feat/phase-4-driver-mobile-mvp`.

### Phase 5: Crowdsourcing, AI Vision OCR & Moderation (`v0.6.0`)

**Branch:** `feat/phase-5-ocr-crowdsourcing`

#### 5.1 Mobile Price Reporting & Camera Capture (`iKarga-Mobile-App`)

* [ ] Add one-tap **"Confirm Price"** button on Station Detail screen to refresh staleness timestamp. *(Commit upon completion)*

* [ ] Add **"Report / Snap Price Board"** flow allowing drivers to enter manual prices or capture a photo of a roadside price pylon or fuel receipt (queued offline if disconnected). *(Commit upon completion)*

* [ ] Display driver reward points balance and contribution history. *(Commit upon completion)*

#### 5.2 Laravel 13 AI SDK (Gemini OCR) Async Pipeline (`iKarga-Landing-Page`)

* [ ] Build `POST /api/v1/stations/{station}/price-reports` with strict file validation (`image/jpeg`, `image/png`, `image/webp`, max `5 MB`), rate limiting, and server-side EXIF metadata stripping. *(Commit upon completion)*

* [ ] Dispatch `ProcessPriceBoardOcrJob` to **Laravel Horizon (Redis)** with exponential retry and dead-letter failed-job logging. *(Commit upon completion)*

* [ ] Use **Laravel 13 AI SDK (Gemini provider)** to extract structured JSON (`diesel`, `unleaded_91`, `premium_95`, `premium_97`, `kerosene`, `confidence_score`) from the uploaded image. *(Commit upon completion)*

#### 5.3 Outlier Quarantine & Moderation Queue (`iKarga-Landing-Page`)

* [ ] Implement automated sanity guardrails: any submitted or OCR-extracted price deviating by more than plus or minus `PHP 8.00–10.00` from the active city DOE baseline is automatically marked `status = 'quarantined'` instead of publishing live. *(Commit upon completion)*

* [ ] Valid reports auto-publish as Tier 2 (`ocr_verified` / `crowdsourced`) and credit driver reward points idempotently. *(Commit upon completion)*

* [ ] Build Admin Moderation Queue (`/admin/moderation`) to review quarantined photos, approve/reject reports, and ban abusive accounts. *(Commit upon completion)*

#### 5.4 Phase 5 Testing

* [ ] Write Pest integration tests mocking Gemini OCR responses (valid JSON, unreadable image, outlier price quarantine, invalid MIME rejection). *(Commit upon completion)*

* [ ] **Phase 5 Exit Gate:** All backend and mobile tests pass, commit `v0.6.0`, and run `git push -u origin feat/phase-5-ocr-crowdsourcing`.

### Phase 6: B2B Fleet Operator Portal & Institutional Pilot Module (`v0.7.0`)

**Branch:** `feat/phase-6-fleet-and-pilot`

#### 6.1 Fleet Onboarding & Multi-Vehicle Savings Dashboard (`iKarga-Landing-Page`)

* [ ] Build authenticated `/fleet` portal (scoped to `fleet_manager` + MFA required). *(Commit upon completion)*

* [ ] Implement Vehicle CRUD (plate number, vehicle type, fuel grade, assigned driver, expected `km/L`). *(Commit upon completion)*

* [ ] Build **Multi-Vehicle Savings Dashboard** aggregating actual spend vs. city baseline spend per unit and across the entire fleet (10 to 500+ units). *(Commit upon completion)*

#### 6.2 Route-Aligned Station Whitelisting & Anomaly Alerts (`iKarga-Landing-Page`)

* [ ] Build **Route Corridor Whitelisting**: let operators pin approved, lowest-cost stations along fixed PUV franchises or delivery routes and push them to assigned drivers' mobile apps. *(Commit upon completion)*

* [ ] Build `DetectFuelAnomalyJob` flagging abnormal refuel frequency, off-route refueling outside whitelisted stations, or sudden `km/L` efficiency drops (`--status-danger`). *(Commit upon completion)*

#### 6.3 Digital Fuel Allowances, Liquidation & Exports (`iKarga-Landing-Page`)

* [ ] Build **Fuel Allowance & Receipt Liquidation** module (prepaid voucher codes or photo-receipt approval workflow). *(Commit upon completion)*

* [ ] Enforce mandatory `Idempotency-Key` header on all allowance disbursement and liquidation mutation endpoints. *(Commit upon completion)*

* [ ] Build exportable weekly/monthly **PDF and CSV** financial audit reports (queued generation for large fleets). *(Commit upon completion)*

#### 6.4 Institutional & Pilot Evaluation Module (`iKarga-Landing-Page`)

* [ ] Build `/pilot` analytics workspace (scoped to `pilot_viewer` & `super_admin`) for structured 30-, 60-, and 90-day pilot programs with transport cooperatives or DOTr/LGU partners. *(Commit upon completion)*

* [ ] Implement **Anonymized Regional Price Transparency Heatmaps** displaying city/corridor price spreads without exposing individual driver PII. *(Commit upon completion)*

#### 6.5 Phase 6 Testing

* [ ] Write Pest tests verifying strict multi-tenant fleet isolation, idempotent financial ledgers, anomaly detection rules, and CSV/PDF exports. *(Commit upon completion)*

* [ ] **Phase 6 Exit Gate:** All tests pass, zero N+1 queries verified on fleet dashboards, commit `v0.7.0`, and run `git push -u origin feat/phase-6-fleet-and-pilot`.

### Phase 7: Security Hardening, Legal Compliance, E2E QA & Production Release (`v1.0.0`)

**Branch:** `release/v1.0.0`

#### 7.1 Legal, Privacy & RA 10173 Compliance (Both Repos)

* [ ] Publish accessible Privacy Policy, Terms of Service, Refund Policy, and Cookie Policy pages in both Web and Mobile settings. *(Commit upon completion)*

* [ ] Add web cookie consent banner, NPC-compliant Data Privacy notices (with DPO contact details), explicit opt-in checkboxes, and working one-click email unsubscribe links. *(Commit upon completion)*

* [ ] Implement self-serve **Delete My Account & Data** workflow performing PII anonymization / cryptographic erasure. *(Commit upon completion)*

#### 7.2 Security Hardening & Infrastructure Audit (`iKarga-Landing-Page`)

* [ ] Configure strict HTTP security headers middleware (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`). *(Commit upon completion)*

* [ ] Verify PostgreSQL Row-Level Security (RLS) policies, HMAC-SHA256 webhook signature verification, centralized tamper-evident audit logs, and PII redaction in error logs (Sentry + `correlation_id`). *(Commit upon completion)*

* [ ] Document and verify automated encrypted off-site backups (`RPO <= 1h`, `RTO <= 4h`) and incident response playbook (aligned with NPC 72-hour breach reporting). *(Commit upon completion)*

* [ ] Run `composer audit` and `npm audit` and resolve all high/critical vulnerabilities. *(Commit upon completion)*

#### 7.3 End-to-End (E2E) & Visual Regression Suite (Both Repos)

* [ ] Run **Playwright** E2E suite on `iKarga-Landing-Page`: Auth + MFA, partner price update, fleet allowance liquidation, and report export. *(Commit upon completion)*

* [ ] Run **Maestro** E2E suite on `iKarga-Mobile-App`: onboarding, nearby lowest-price search, route filter, photo price submission, and offline cache fallback. *(Commit upon completion)*

* [ ] Verify zero overlapping elements, clipped currency figures, or broken grids across `1440px`, `768px`, and `375px` in Light and Dark modes. *(Commit upon completion)*

#### 7.4 Production Release (`v1.0.0`)

* [ ] Bump versions to `1.0.0`, finalize `SYSTEM_DOCS.md` and `CHANGELOG.md`, and verify `ISSUES.md` has zero open blockers. *(Commit upon completion)*

* [ ] Trigger final GitHub Actions Android APK release workflow, monitor via `gh run watch`, and output the direct GitHub Release download URL. *(Commit upon completion)*

* [ ] **Phase 7 Exit Gate:** Run `git push -u origin release/v1.0.0` and prepare the production release tag.

## 1. Agent Behavior & Workflow

* **Communication:** Answer concisely. Skip conversational filler.

* **System Documentation & Versioning:** Maintain `SYSTEM_DOCS.md`, `CHANGELOG.md`, and Semantic Versioning (`MAJOR.MINOR.PATCH` in `package.json`, `app.json`, and Git tags). Always increment the version and update both docs after every feature, refactor, or bug fix before finishing a task.

* **Version Control (Per-Item Commit & Per-Phase Push):**
  * Stage and `git commit` with Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`) after completing **every individual checklist item**.
  * Execute `git push -u origin <branch>` automatically after completing **every full Phase Exit Gate**.

* **Branch Isolation & Pre-Commit Checks:** Isolate each phase on its dedicated branch and run all mandatory quality gates before committing and pushing:

  * **Laravel (`iKarga-Landing-Page`):** `./vendor/bin/pint --test`, `./vendor/bin/phpstan analyse`, `php artisan test`, `npm run build`, `composer audit && npm audit`.

  * **Mobile (`iKarga-Mobile-App`):** `npm run lint`, `npx tsc --noEmit`, `npm test`.

* **Issue & Bug Tracker Log:** Maintain `ISSUES.md` logging encountered bugs, workarounds, and pending fixes so context is never lost across sessions.

## 2. Database, Backend & Localization Standards

* **Soft Deletes & Audit Trails:** Never run hard `DELETE` queries on core tables. Every primary table MUST include `is_deleted`, `deleted_at`, `deleted_by`, `created_by`, `created_at`, `updated_by`, and `updated_at`.

* **Timezone Standardization & Selection:** Default server, database, and cron schedules to `Asia/Manila` (UTC+8). Provide a user-selectable timezone setting that converts and displays all timestamps in the user's chosen timezone.

* **Currency Selection & Locale Formatting:** Store monetary values in `DECIMAL(10, 2)` / `NUMERIC(10, 2)` (never floats). Provide a selectable currency setting (`PHP`, `USD`, etc.) and format all amounts cleanly with thousand separators, decimals, and currency symbols (e.g., `₱1,250.00`).

* **Strict `.gitignore` & Environment Hygiene:** Exclude `.env`, `.env.local`, `/vendor`, `/node_modules`, `/public/build`, `/public/hot`, `.expo/`, and `*.apk` in `.gitignore`. Keep `.env.example` updated with dummy keys.

## 3. UI/UX & Frontend Standards (USIntellix Blue Design System)

| Token | Light Mode | Dark Mode | Usage |
| ----- | ----- | ----- | ----- |
| `--brand-primary` | `#1D4ED8` | `#3B82F6` | Primary CTAs, active nav, map pin highlight |
| `--brand-navy` | `#0F294D` | `#091930` | Portal sidebars, institutional headers, splash |
| `--brand-accent` | `#0284C7` | `#38BDF8` | Route lines, fuel-grade pills, chart series |
| `--brand-tint` | `#EFF6FF` | `#172554` | Savings summary banners, active row hover |
| `--bg-canvas` | `#F8FAFC` | `#0B1220` | Primary app/dashboard background |
| `--bg-surface` | `#FFFFFF` | `#111C30` | Station price cards, modals, tables |
| `--text-primary` | `#0F172A` | `#F8FAFC` | Pump prices, station titles, KPI figures |
| `--text-secondary` | `#475569` | `#94A3B8` | Addresses, distances, update timestamps |
| `--status-savings` | `#10B981` | `#34D399` | Lowest Nearby badge, peso savings |
| `--status-alert` | `#F59E0B` | `#FBBF24` | Price hike alerts, estimated/stale tags |
| `--status-danger` | `#EF4444` | `#F87171` | High price alerts, fleet fuel anomalies |

* **Theme Support:** Universal Light & Dark Mode across all screens using semantic tokens.

* **Iconography:** Never use Unicode emojis anywhere in UI, code, commits, or documentation. Use Lucide icons exclusively.

* **Human-Readable Dates:** Never display raw ISO timestamps. Format cleanly in the user's selected timezone (e.g., `Dec 15, 2026 • 6:00 AM`).

* **Searchable Dropdowns:** Every dropdown, select menu, or picker must include a built-in search/filter input bar.

* **Complete UI States:** Every data-fetching screen must handle Loading (skeletons), Empty (clear CTA), and Error (retry button) states.

* **Responsiveness:** Mobile-first web layouts and minimum `44x44px` tap targets on mobile screens.

## 4. Mobile App Standards (React Native / Expo)

* **Safe Area Handling:** NEVER import `SafeAreaView` from `react-native`. Wrap root in `<SafeAreaProvider>` and import `SafeAreaView` (with explicit `edges`) or `useSafeAreaInsets()` from `react-native-safe-area-context`.

* **In-App Auto-Updates (OTA):** Use `expo-updates` to notify, download, and reload updates inside the app—never redirect to an external browser link.

* **APK Size Optimization:** Enable ProGuard/R8 minification, resource shrinking (`enableShrinkResourcesInReleaseBuilds`), and ABI splits (`arm64-v8a`).

* **CI/CD APK Delivery:** Trigger the GitHub Actions release workflow, monitor via `gh run watch` until completion, and output the direct GitHub Release / Artifact download link.

* **Offline-First & Network Resilience:** Cache routes/prices locally, queue mutations offline, and show clear offline banners with automatic retry.

## 5. Legal & Compliance Checklist (Pre-Launch Audit)

* **Policies:** Accessible Privacy Policy, Terms of Service, Refund Policy, and Cookie Policy.

* **Consent & Preferences:** Cookie consent banner, explicit opt-in checkboxes (no pre-checked boxes), age-gate if accessible to minors, and working one-click email unsubscribe links.

* **Data Minimization:** Collect only strictly necessary data; provide self-serve account/data deletion.

* **Third-Party Audit:** Audit all SDKs/trackers (Google Maps, Expo, Gemini, payments) for compliance.

* **Ethical UX & Pricing:** Zero dark patterns, zero hidden fees, accurate business contact details, clear price-source labels, and no fake reviews.

* **Accessibility & Media:** Descriptive `alt` text, WCAG AA contrast, keyboard navigation, and verified commercial licenses.

* **Philippine Data Privacy Act (RA 10173):** NPC-compliant Data Privacy notices, explicit consent wording, DPO contact details, and breach-logging hooks.

## 6. Security Hardening Checklist (Pre-Launch Audit)

* **Secrets Management:** Keep private keys in server-side `.env`, purge leaked secrets from Git history, and restrict client map keys.

* **Database & Encryption:** Enable Row-Level Security (RLS), encrypt sensitive fields at rest, and use parameterized queries/Eloquent bindings exclusively.

* **Authentication & Sessions:** Enforce server-side auth checks, lock record ownership, use Laravel `FormRequest` validation to block mass assignment, enforce `HttpOnly`/`Secure`/`SameSite` cookies, and hash passwords with `Argon2id`.

* **Abuse & Input Protection:** Rate-limit auth and reporting endpoints, add Turnstile/reCAPTCHA, sanitize payloads, escape UGC, and restrict upload MIME types/sizes.

* **Network & Dependencies:** Trim sensitive fields from API responses, configure strict security headers (CSP, HSTS, X-Frame-Options), enforce HTTPS, and run `composer audit` / `npm audit`.

* **Access Governance & RBAC (Annex A.5 & A.8):** Least-privilege RBAC, mandatory MFA for privileged roles, and immediate credential revocation upon offboarding.

* **Centralized Audit Logging & SIEM (Annex A.8):** Tamper-evident centralized logs with NTP-synchronized timestamps.

* **Automated Backups & DR (Annex A.8):** Encrypted off-site backups with defined RPO/RTO targets and periodic restore tests.

* **Vulnerability & Patch Management (Annex A.8):** Enforced patching SLAs for OS, runtime, container, and dependency CVEs.

* **Environment Separation & Change Management (Annex A.8):** Strict Dev / Staging / Production isolation (no raw prod data in dev/staging) and mandatory PR peer review.

* **Data Classification, DLP & Disposal (Annex A.5 & A.8):** Classify data (`Public`, `Internal`, `Confidential`, `Restricted`), redact PII in logs, and enforce cryptographic erasure.

* **Supplier Risk, Incident Response & Endpoint Security (Annex A.5, A.6, A.7):** Verify SOC 2 / ISO 27001 & DPAs, maintain an incident response playbook, and enforce workstation encryption/screen locks.

## 7. Automated Testing & Shift-Left Quality Assurance

* **Unit & Integration Tests:** Mandatory Pest/PHPUnit (Laravel) and Jest (Mobile) tests for every endpoint, service, and bug fix.

* **E2E Coverage:** Playwright (Web/Portals) and Maestro (Mobile) covering auth, station updates, fleet allowances, and core CRUD flows.

* **Visual Regression:** Verify zero overlapping elements, clipped text, or broken grids at `1440px`, `768px`, and `375px` in Light and Dark modes.

## 8. API Design, Performance & Scalability

* **Standardized API Contracts & Pagination:** Enforce `{ success, data, meta, error }`, strict HTTP status codes, and cursor/offset pagination on all list endpoints.

* **Indexing & N+1 Prevention:** PostGIS `GIST` spatial indexes, composite indexes on `fuel_prices` and `refuel_logs`, eager loading (`with()`), and `EXPLAIN ANALYZE` checks.

* **Idempotency & Rate Limiting:** Require `Idempotency-Key` headers on financial/allowance/liquidation endpoints.

* **Frontend Performance:** Lazy-load heavy routes/charts, serve WebP/AVIF images with explicit dimensions, and debounce search inputs (`300ms`).

## 9. DevOps, CI/CD & Observability

* **Zero-Downtime Migrations:** Backward-compatible migrations with tested `down()` rollbacks.

* **Health Checks:** `GET /api/health` checking DB, Redis, and queue workers for Uptime Kuma.

* **Structured Error Tracking:** Capture unhandled exceptions with `correlation_id` and PII-stripped context (never silent `console.log` swallowing).

## 10. Hardware, Serial & External Integration Standards

* **Graceful Hardware Fallbacks:** Strict timeouts, auto-reconnect loops, and manual-entry fallback UIs for GPS, barcode/QR scanners, telematics, or POS/dispenser connections.

* **Webhook Verification & Queueing:** Validate HMAC-SHA256 signatures on all incoming webhooks and process asynchronously via Laravel Horizon queues with dead-letter retry handling.
