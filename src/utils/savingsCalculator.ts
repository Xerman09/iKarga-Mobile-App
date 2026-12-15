import { RefuelLogInput } from '../types/api';

export interface SavingsSummary {
  dailySavings: number;
  monthlySavings: number;
  annualSavings: number;
  totalLiters: number;
  totalSpent: number;
}

export function computeRefuelSavings(log: RefuelLogInput): number {
  return Number(((log.baseline_price - log.price_per_liter) * log.liters).toFixed(2));
}

export function calculateSavingsSummary(
  logs: RefuelLogInput[],
  referenceDate: Date = new Date()
): SavingsSummary {
  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth();
  const refDay = referenceDate.getUTCDate();

  let dailySavings = 0;
  let monthlySavings = 0;
  let annualSavings = 0;
  let totalLiters = 0;
  let totalSpent = 0;

  for (const log of logs) {
    const logged = new Date(log.logged_at_iso);
    if (Number.isNaN(logged.getTime())) {
      continue;
    }

    const savings = computeRefuelSavings(log);
    totalLiters += log.liters;
    totalSpent += log.liters * log.price_per_liter;

    if (logged.getUTCFullYear() === refYear) {
      annualSavings += savings;

      if (logged.getUTCMonth() === refMonth) {
        monthlySavings += savings;

        if (logged.getUTCDate() === refDay) {
          dailySavings += savings;
        }
      }
    }
  }

  return {
    dailySavings: Number(dailySavings.toFixed(2)),
    monthlySavings: Number(monthlySavings.toFixed(2)),
    annualSavings: Number(annualSavings.toFixed(2)),
    totalLiters: Number(totalLiters.toFixed(2)),
    totalSpent: Number(totalSpent.toFixed(2)),
  };
}
