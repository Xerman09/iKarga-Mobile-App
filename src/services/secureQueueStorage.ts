import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

/**
 * Stores offline queue payloads in expo-secure-store (Keychain / Android Keystore)
 * instead of plaintext AsyncStorage.
 *
 * SecureStore values are capped near 2048 bytes on some platforms, so a value is split
 * into chunks of at most CHUNK_CHARS UTF-16 units (at most 3 UTF-8 bytes each) plus a
 * chunk-count entry.
 */
const CHUNK_CHARS = 600;

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};

const countKey = (key: string): string => `${key}.chunks`;
const chunkKey = (key: string, index: number): string => `${key}.${index}`;

export function splitIntoChunks(value: string, size: number = CHUNK_CHARS): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < value.length) {
    let end = Math.min(start + size, value.length);
    // Never split a surrogate pair across two chunks.
    const last = value.charCodeAt(end - 1);
    if (end < value.length && last >= 0xd800 && last <= 0xdbff) {
      end -= 1;
    }
    chunks.push(value.slice(start, end));
    start = end;
  }
  return chunks;
}

async function readChunkCount(key: string): Promise<number | null> {
  const raw = await SecureStore.getItemAsync(countKey(key), OPTIONS);
  if (raw === null) {
    return null;
  }
  const count = Number.parseInt(raw, 10);
  return Number.isFinite(count) && count >= 0 ? count : null;
}

export const secureQueueStorage = {
  async getItem(key: string): Promise<string | null> {
    const count = await readChunkCount(key);

    if (count === null) {
      // One-time migration of queues written by older builds to plaintext AsyncStorage.
      const legacy = await AsyncStorage.getItem(key);
      if (legacy === null) {
        return null;
      }
      await this.setItem(key, legacy);
      await AsyncStorage.removeItem(key);
      return legacy;
    }

    const parts: string[] = [];
    for (let index = 0; index < count; index++) {
      const part = await SecureStore.getItemAsync(chunkKey(key, index), OPTIONS);
      if (part === null) {
        return null;
      }
      parts.push(part);
    }
    return parts.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const previousCount = (await readChunkCount(key)) ?? 0;
    const chunks = splitIntoChunks(value);

    for (let index = 0; index < chunks.length; index++) {
      await SecureStore.setItemAsync(chunkKey(key, index), chunks[index], OPTIONS);
    }
    await SecureStore.setItemAsync(countKey(key), String(chunks.length), OPTIONS);

    for (let index = chunks.length; index < previousCount; index++) {
      await SecureStore.deleteItemAsync(chunkKey(key, index), OPTIONS);
    }
  },
};
