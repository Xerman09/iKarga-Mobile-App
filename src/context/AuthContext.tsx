import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../services/apiClient';
import { tokenStore } from '../services/tokenStore';
import { CurrencyCode, FuelGrade, UserProfile } from '../types/api';

interface AuthContextValue {
  token: string | null;
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => Promise<void>;
  updatePreferences: (prefs: {
    timezone: string;
    currency: CurrencyCode;
    default_fuel_type: FuelGrade;
  }) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const storedToken = await tokenStore.getToken();
        if (!storedToken) {
          return;
        }
        const me = await apiClient.getMe(storedToken);
        if (mounted && me.data) {
          setToken(storedToken);
          setUser(me.data);
        }
      } catch {
        await tokenStore.clearToken();
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiClient.login({
      email,
      password,
      device_name: 'ikarga-mobile-app',
    });
    if (!response.data) {
      throw new Error('Authentication response was empty.');
    }
    await tokenStore.setToken(response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
  }, []);

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      password_confirmation: string;
    }) => {
      const response = await apiClient.register({
        ...input,
        device_name: 'ikarga-mobile-app',
      });
      if (!response.data) {
        throw new Error('Registration response was empty.');
      }
      await tokenStore.setToken(response.data.token);
      setToken(response.data.token);
      setUser(response.data.user);
    },
    []
  );

  const updatePreferences = useCallback(
    async (prefs: {
      timezone: string;
      currency: CurrencyCode;
      default_fuel_type: FuelGrade;
    }) => {
      if (!token) {
        throw new Error('Not authenticated.');
      }
      const response = await apiClient.updatePreferences(token, prefs);
      if (response.data) {
        setUser(response.data);
      }
    },
    [token]
  );

  const logout = useCallback(async () => {
    try {
      if (token) {
        await apiClient.logout(token);
      }
    } catch {
      // Clear local token even if server is temporarily unreachable
    } finally {
      await tokenStore.clearToken();
      setToken(null);
      setUser(null);
    }
  }, [token]);

  const deleteAccount = useCallback(async (password: string) => {
    if (!token) {
      throw new Error('Not authenticated.');
    }
    // Errors propagate so the UI never reports an erasure that did not happen.
    await apiClient.deleteAccount(token, password);
    await tokenStore.clearToken();
    setToken(null);
    setUser(null);
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      loading,
      login,
      register,
      updatePreferences,
      logout,
      deleteAccount,
    }),
    [token, user, loading, login, register, updatePreferences, logout, deleteAccount]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
