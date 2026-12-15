import { formatCurrency, formatHumanDateTime } from '../utils/formatters';
import { calculateSavingsSummary, computeRefuelSavings } from '../utils/savingsCalculator';
import { RefuelLogInput } from '../types/api';

describe('Currency & Timezone Formatters', () => {
  it('formats PHP and USD amounts cleanly with thousand separators and 2 decimals', () => {
    expect(formatCurrency(1250, 'PHP')).toBe('₱1,250.00');
    expect(formatCurrency(1250.5, 'USD')).toBe('$1,250.50');
    expect(formatCurrency(-45.25, 'PHP')).toBe('-₱45.25');
  });

  it('converts UTC ISO timestamps into human-readable user timezone format', () => {
    // 2026-12-14T22:00:00Z === Dec 15, 2026 6:00 AM Asia/Manila
    expect(formatHumanDateTime('2026-12-14T22:00:00Z', 'Asia/Manila')).toBe(
      'Dec 15, 2026 • 6:00 AM'
    );
  });
});

describe('Savings Calculator', () => {
  it('aggregates Daily, Monthly, and Annual savings vs area average', () => {
    const refDate = new Date('2026-12-15T10:00:00Z');
    const logs: RefuelLogInput[] = [
      {
        station_id: 1,
        fuel_type: 'diesel',
        liters: 30,
        price_per_liter: 55.0,
        baseline_price: 58.0, // +90.00 today
        idempotency_key: 'k1',
        logged_at_iso: '2026-12-15T08:00:00Z',
      },
      {
        station_id: 2,
        fuel_type: 'diesel',
        liters: 40,
        price_per_liter: 56.0,
        baseline_price: 58.0, // +80.00 earlier this month
        idempotency_key: 'k2',
        logged_at_iso: '2026-12-03T08:00:00Z',
      },
      {
        station_id: 3,
        fuel_type: 'diesel',
        liters: 50,
        price_per_liter: 54.0,
        baseline_price: 56.0, // +100.00 earlier this year
        idempotency_key: 'k3',
        logged_at_iso: '2026-08-10T08:00:00Z',
      },
    ];

    expect(computeRefuelSavings(logs[0])).toBe(90);

    const summary = calculateSavingsSummary(logs, refDate);
    expect(summary.dailySavings).toBe(90);
    expect(summary.monthlySavings).toBe(170);
    expect(summary.annualSavings).toBe(270);
    expect(summary.totalLiters).toBe(120);
  });
});
