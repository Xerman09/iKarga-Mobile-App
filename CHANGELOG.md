# Changelog

All notable changes to **iKarga-Mobile-App** are documented in this file.

## [0.1.0] - 2026-12-15

### Added
- Initialized Expo SDK 58 TypeScript app with `react-native-safe-area-context`, `expo-updates`, `expo-secure-store`, `lucide-react-native`, ESLint, and Jest.
- Wrapped root layout in `<SafeAreaProvider>` and implemented the USIntellix Blue Light/Dark `ThemeProvider` and `useTheme()` context.
- Built reusable mobile UI primitives (`SafeScreen`, `SearchablePicker`, `SkeletonCard`, `EmptyState`, `ErrorRetry`, `OfflineBanner`) with `>= 44x44px` tap targets and Jest unit/component tests.
- Configured Android release optimization config plugin (ProGuard/R8, `enableShrinkResourcesInReleaseBuilds`, `arm64-v8a` ABI split) and `eas.json` build profiles.
- Added starter `SYSTEM_DOCS.md`, `CHANGELOG.md`, and `ISSUES.md`.
