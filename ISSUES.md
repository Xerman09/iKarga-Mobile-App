# Issues & Technical Log (`ISSUES.md`)

Tracks encountered bugs, workarounds, and pending fixes across sessions.

## Open Items

### [MOB-001] `lucide-react-native` ESM `.mjs` Resolution in Jest
- **Status:** Resolved (Workaround in place)
- **Details:** `lucide-react-native` v1.91 distributes ESM `.mjs` modules that `jest-expo` does not transform by default.
- **Resolution:** Added `__mocks__/lucide-react-native.js` mapped via `moduleNameMapper` in `jest.config.js`.

### [MOB-002] GitHub CLI (`gh`) Not Installed Locally
- **Status:** Open (Environment setup)
- **Details:** `gh` CLI is not currently in the local Windows `PATH` for triggering/watching GitHub Actions APK workflows directly from the terminal.
- **Workaround:** Workflows can be triggered via GitHub UI or tags (`git tag vX.Y.Z && git push origin --tags`) until `gh` is installed.

### [MOB-003] Delete My Account only logged the user out
- **Status:** Resolved (v1.0.5)
- **Details:** `App.tsx` never passed `onDeleteAccount` to `ProfileSettingsScreen`, which then fell back to `onLogout`. Users saw the erasure flow complete while their data stayed on the server (RA 10173 gap).
- **Resolution:** Added `apiClient.deleteAccount` and `AuthContext.deleteAccount`, wired the prop, removed the logout fallback, and covered it in `src/__tests__/accountAndReportWiring.test.tsx`.

### [MOB-004] Confirm Price no-op and unreachable price report screen
- **Status:** Resolved (v1.0.6)
- **Details:** `App.tsx` rendered `StationDetailScreen` without `onConfirmPrice` or `onOpenReportPrice`, so Confirm Price did nothing, Snap / Report was hidden, and `ReportPriceScreen` was never mounted. `offlinePriceReportQueue` was also never flushed.
- **Resolution:** Added `handleSubmitReport` / `handleConfirmPrice`, a report route state, and a queue flush in `fetchNearbyStations`.

### [MOB-005] Photo price reports never uploaded the photo
- **Status:** Resolved (v1.0.7)
- **Details:** `apiClient.submitPriceReport` always sent JSON (`mode`, `fuel_type`, `reported_price`), so photo reports reached `StorePriceReportRequest` with no `image` and failed validation.
- **Resolution:** Added `buildPriceReportBody` (multipart for photo reports, JSON otherwise) and multipart support in the request helper.
