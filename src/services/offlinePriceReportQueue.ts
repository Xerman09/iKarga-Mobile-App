import { PriceReportInput } from '../types/api';
import { computeBackoffDelayMs } from './offlineRefuelQueue';
import { secureQueueStorage } from './secureQueueStorage';

const OFFLINE_PRICE_REPORTS_KEY = 'ikarga_offline_price_reports_v1';

export interface QueuedPriceReport {
  payload: PriceReportInput;
  attempts: number;
  nextRetryAtMs: number;
}

export const offlinePriceReportQueue = {
  async getAll(): Promise<QueuedPriceReport[]> {
    try {
      const raw = await secureQueueStorage.getItem(OFFLINE_PRICE_REPORTS_KEY);
      if (!raw) {
        return [];
      }
      return JSON.parse(raw) as QueuedPriceReport[];
    } catch {
      return [];
    }
  },

  async saveAll(items: QueuedPriceReport[]): Promise<void> {
    await secureQueueStorage.setItem(OFFLINE_PRICE_REPORTS_KEY, JSON.stringify(items));
  },

  async enqueue(
    payload: PriceReportInput,
    nowMs: number = Date.now()
  ): Promise<QueuedPriceReport[]> {
    const existing = await this.getAll();
    if (existing.some((item) => item.payload.idempotency_key === payload.idempotency_key)) {
      return existing;
    }

    const updated: QueuedPriceReport[] = [
      ...existing,
      { payload, attempts: 0, nextRetryAtMs: nowMs },
    ];
    await this.saveAll(updated);
    return updated;
  },

  async flush(
    sender: (payload: PriceReportInput) => Promise<unknown>,
    nowMs: number = Date.now()
  ): Promise<{ syncedCount: number; failedCount: number; remainingCount: number }> {
    const queue = await this.getAll();
    if (queue.length === 0) {
      return { syncedCount: 0, failedCount: 0, remainingCount: 0 };
    }

    let syncedCount = 0;
    let failedCount = 0;
    const remaining: QueuedPriceReport[] = [];

    for (const item of queue) {
      if (item.nextRetryAtMs > nowMs) {
        remaining.push(item);
        continue;
      }

      try {
        await sender(item.payload);
        syncedCount++;
      } catch {
        const nextAttempt = item.attempts + 1;
        failedCount++;
        remaining.push({
          payload: item.payload,
          attempts: nextAttempt,
          nextRetryAtMs: nowMs + computeBackoffDelayMs(nextAttempt),
        });
      }
    }

    await this.saveAll(remaining);
    return { syncedCount, failedCount, remainingCount: remaining.length };
  },
};
