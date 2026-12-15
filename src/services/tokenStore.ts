import * as SecureStore from 'expo-secure-store';

const SANCTUM_TOKEN_KEY = 'ikarga_sanctum_bearer_token';

/**
 * Strictly stores and retrieves Sanctum bearer tokens via hardware-backed expo-secure-store.
 */
export const tokenStore = {
  async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync(SANCTUM_TOKEN_KEY);
  },

  async setToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(SANCTUM_TOKEN_KEY, token, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  },

  async clearToken(): Promise<void> {
    await SecureStore.deleteItemAsync(SANCTUM_TOKEN_KEY);
  },
};
