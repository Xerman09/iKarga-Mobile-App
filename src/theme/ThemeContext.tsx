import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK_TOKENS, LIGHT_TOKENS, ResolvedTheme, ThemeMode, ThemeTokens } from './tokens';

const THEME_STORAGE_KEY = 'ikarga_theme_mode';

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  colors: ThemeTokens;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  initialMode?: ThemeMode;
  persist?: boolean;
  children: React.ReactNode;
}

export function ThemeProvider({
  initialMode = 'system',
  persist = true,
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(initialMode);

  useEffect(() => {
    if (!persist) {
      return;
    }

    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (active && (stored === 'light' || stored === 'dark' || stored === 'system')) {
          setModeState(stored);
        }
      })
      .catch(() => {
        // Ignore storage errors and keep default
      });

    return () => {
      active = false;
    };
  }, [persist]);

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      setModeState(nextMode);
      if (persist) {
        AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch(() => {});
      }
    },
    [persist]
  );

  const resolvedTheme: ResolvedTheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const isDark = resolvedTheme === 'dark';

  const toggleTheme = useCallback(() => {
    const current = mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;
    setMode(current === 'dark' ? 'light' : 'dark');
  }, [mode, systemScheme, setMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      isDark,
      colors: isDark ? DARK_TOKENS : LIGHT_TOKENS,
      setMode,
      toggleTheme,
    }),
    [mode, resolvedTheme, isDark, setMode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
