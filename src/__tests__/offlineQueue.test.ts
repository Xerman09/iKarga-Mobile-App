import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  computeBackoffDelayMs,
  offlineRefuelQueue,
} from '../services/offlineRefuelQueue';
import { RefuelLogInput } from '../types/api';

jest.mock('@react-native-async-storage/async-storage', () => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn(async (key: string) => store[key] ?? null),
    setItem: jest.fn(async (key: string, val: string) => {
      store[key] = val;
    }),
    removeItem: jest.fn(async (key: string) => {
      delete store[key];
    }),
    clear: jest.fn(async () => {
      store = {};
    }),
  };
});

const sampleLog: RefuelLogInput = {
  station_id: 10,
  fuel_type: 'diesel',
  liters: 30,
  price_per_liter: 55.25,
  baseline_price: 58.0,
  idempotency_key: 'idem-offline-001',
  logged_at_iso: '2026-12-15T06:00:00Z',
};

describe('Offline Refuel Queue & Exponential Backoff', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('computes exponential backoff delays with an upper cap', () => {
    expect(computeBackoffDelayMs(1, 2000, 300_000)).toBe(2000);
    expect(computeBackoffDelayMs(2, 2000, 300_000)).toBe(4000);
    expect(computeBackoffDelayMs(3, 2000, 300_000)).toBe(8000);
    expect(computeBackoffDelayMs(20, 2000, 300_000)).toBe(300_000);
  });

  it('deduplicates by idempotency_key, backs off on failure, and clears once synced', async () => {
    const startMs = 1_700_000_000_000;

    await offlineRefuelQueue.enqueue(sampleLog, startMs);
    await offlineRefuelQueue.enqueue(sampleLog, startMs);

    const queued = await offlineRefuelQueue.getAll();
    expect(queued).toHaveLength(1);

    // First flush fails -> schedules retry 2000ms later
    const failedResult = await offlineRefuelQueue.flush(async () => {
      throw new Error('Network offline');
    }, startMs);

    expect(failedResult).toEqual({
      syncedCount: 0,
      failedCount: 1,
      remainingCount: 1,
    });

    // Immediate retry before backoff expires skips sending
    const sender = jest.fn(async () => ({ id: 99 }));
    const skipped = await offlineRefuelQueue.flush(sender, startMs + 500);
    expect(sender).not.toHaveBeenCalled();
    expect(skipped.remainingCount).toBe(1);

    // Flush after backoff expires succeeds and drains queue
    const synced = await offlineRefuelQueue.flush(sender, startMs + 2500);
    expect(sender).toHaveBeenCalledTimes(1);
    expect(synced).toEqual({
      syncedCount: 1,
      failedCount: 0,
      remainingCount: 0,
    });
  });
});
