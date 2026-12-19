import { RefuelLogInput } from '../types/api';
import { secureQueueStorage } from './secureQueueStorage';

const OFFLINE_QUEUE_KEY = 'ikarga_offline_refuel_queue_v1';

export interface QueuedRefuelItem {
  payload: RefuelLogInput;
  attempts: number;
  nextRetryAtMs: number;
}

export interface FlushQueueResult {
  syncedCount: number;
  failedCount: number;
  remainingCount: number;
}

export function computeBackoffDelayMs(
  attempt: number,
  baseDelayMs = 2000,
  maxDelayMs = 300_000
): number {
  const safeAttempt = Math.max(1, attempt);
  const delay = baseDelayMs * Math.pow(2, safeAttempt - 1);
  return Math.min(delay, maxDelayMs);
}

export const offlineRefuelQueue = {
  async getAll(): Promise<QueuedRefuelItem[]> {
    try {
      const raw = await secureQueueStorage.getItem(OFFLINE_QUEUE_KEY);
      if (!raw) {
        return [];
      }
      return JSON.parse(raw) as QueuedRefuelItem[];
    } catch {
      return [];
    }
  },

  async saveAll(items: QueuedRefuelItem[]): Promise<void> {
    await secureQueueStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  },

  async enqueue(payload: RefuelLogInput, nowMs: number = Date.now()): Promise<QueuedRefuelItem[]> {
    const existing = await this.getAll();
    const alreadyQueued = existing.some(
      (item) => item.payload.idempotency_key === payload.idempotency_key
    );

    if (alreadyQueued) {
      return existing;
    }

    const updated: QueuedRefuelItem[] = [
      ...existing,
      {
        payload,
        attempts: 0,
        nextRetryAtMs: nowMs,
      },
    ];

    await this.saveAll(updated);
    return updated;
  },

  async flush(
    sender: (payload: RefuelLogInput) => Promise<unknown>,
    nowMs: number = Date.now()
  ): Promise<FlushQueueResult> {
    const queue = await this.getAll();
    if (queue.length === 0) {
      return { syncedCount: 0, failedCount: 0, remainingCount: 0 };
    }

    let syncedCount = 0;
    let failedCount = 0;
    const remaining: QueuedRefuelItem[] = [];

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
        const delayMs = computeBackoffDelayMs(nextAttempt);
        failedCount++;
        remaining.push({
          payload: item.payload,
          attempts: nextAttempt,
          nextRetryAtMs: nowMs + delayMs,
        });
      }
    }

    await this.saveAll(remaining);

    return {
      syncedCount,
      failedCount,
      remainingCount: remaining.length,
    };
  },
};
