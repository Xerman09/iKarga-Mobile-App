# iKarga — Driver Mobile App System Documentation (`SYSTEM_DOCS.md`)

**Product:** iKarga (Powered by USIntellix)
**Current Version:** `0.1.0`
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

## 5. Quality Gates

```bash
npm run lint
npx tsc --noEmit
npm test
```
