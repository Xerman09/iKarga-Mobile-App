export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface ThemeTokens {
  brandPrimary: string;
  brandNavy: string;
  brandAccent: string;
  brandTint: string;
  bgCanvas: string;
  bgSurface: string;
  textPrimary: string;
  textSecondary: string;
  statusSavings: string;
  statusAlert: string;
  statusDanger: string;
  borderSubtle: string;
}

export const LIGHT_TOKENS: ThemeTokens = {
  brandPrimary: '#1D4ED8',
  brandNavy: '#0F294D',
  brandAccent: '#0284C7',
  brandTint: '#EFF6FF',
  bgCanvas: '#F8FAFC',
  bgSurface: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  statusSavings: '#10B981',
  statusAlert: '#F59E0B',
  statusDanger: '#EF4444',
  borderSubtle: '#E2E8F0',
};

export const DARK_TOKENS: ThemeTokens = {
  brandPrimary: '#3B82F6',
  brandNavy: '#091930',
  brandAccent: '#38BDF8',
  brandTint: '#172554',
  bgCanvas: '#0B1220',
  bgSurface: '#111C30',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  statusSavings: '#34D399',
  statusAlert: '#FBBF24',
  statusDanger: '#F87171',
  borderSubtle: '#1E293B',
};
