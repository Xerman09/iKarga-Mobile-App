import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { offlinePriceReportQueue } from '../services/offlinePriceReportQueue';
import { offlineRefuelQueue } from '../services/offlineRefuelQueue';
import { secureQueueStorage, splitIntoChunks } from '../services/secureQueueStorage';

const secureMock = SecureStore as unknown as {
  __reset: () => void;
  __dump: () => Record<string, string>;
};

describe('Secure offline queue storage (VULN-031)', () => {
  beforeEach(async () => {
    secureMock.__reset();
    await AsyncStorage.clear();
  });

  it('keeps queued refuel logs out of plaintext AsyncStorage', async () => {
    await offlineRefuelQueue.enqueue({
      station_id: 7,
      fuel_type: 'diesel',
      liters: 30,
      price_per_liter: 55.25,
      baseline_price: 58.0,
      odometer_km: 120345,
      idempotency_key: 'secure-refuel-1',
      logged_at_iso: '2026-12-19T06:00:00Z',
    });

    expect(await AsyncStorage.getItem('ikarga_offline_refuel_queue_v1')).toBeNull();
    expect(JSON.stringify(secureMock.__dump())).toContain('secure-refuel-1');
    expect((await offlineRefuelQueue.getAll())[0].payload.odometer_km).toBe(120345);
  });

  it('migrates a legacy plaintext price report queue into secure storage', async () => {
    const legacy = [
      {
        payload: {
          station_id: 3,
          mode: 'manual',
          fuel_type: 'diesel',
          reported_price: 56.4,
          idempotency_key: 'legacy-report-1',
          submitted_at_iso: '2026-12-18T06:00:00Z',
        },
        attempts: 0,
        nextRetryAtMs: 0,
      },
    ];
    await AsyncStorage.setItem('ikarga_offline_price_reports_v1', JSON.stringify(legacy));

    const items = await offlinePriceReportQueue.getAll();

    expect(items[0].payload.idempotency_key).toBe('legacy-report-1');
    expect(await AsyncStorage.getItem('ikarga_offline_price_reports_v1')).toBeNull();
    expect(await secureQueueStorage.getItem('ikarga_offline_price_reports_v1')).toBe(JSON.stringify(legacy));
  });

  it('round-trips large values across chunks and drops stale chunks on shrink', async () => {
    const large = 'x'.repeat(2500) + 'Bagong Ilog \u{1F697} end';
    await secureQueueStorage.setItem('ikarga_test_queue', large);

    expect(await secureQueueStorage.getItem('ikarga_test_queue')).toBe(large);
    expect(secureMock.__dump()['ikarga_test_queue.chunks']).toBe('5');

    await secureQueueStorage.setItem('ikarga_test_queue', 'small');

    expect(await secureQueueStorage.getItem('ikarga_test_queue')).toBe('small');
    expect(secureMock.__dump()['ikarga_test_queue.1']).toBeUndefined();
  });

  it('never splits a surrogate pair across chunks', () => {
    const value = 'a'.repeat(599) + '\u{1F697}';
    const chunks = splitIntoChunks(value);

    expect(chunks).toEqual(['a'.repeat(599), '\u{1F697}']);
    expect(chunks.join('')).toBe(value);
  });
});
