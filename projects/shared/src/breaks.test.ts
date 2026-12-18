import { describe, it, expect } from 'vitest';
import {
  calculateLegalMinimumBreakMinutes,
  calculateManualBreaksMinutes,
  calculateAppliedBreakMinutes,
  grossTimeForNetTarget,
} from './breaks';
import type { BreakRecord } from './types';

describe('calculateLegalMinimumBreakMinutes (ArbZG sliding scale)', () => {
  it('requires no break under 6h gross', () => {
    expect(calculateLegalMinimumBreakMinutes(0)).toBe(0);
    expect(calculateLegalMinimumBreakMinutes(5 * 60)).toBe(0);
    expect(calculateLegalMinimumBreakMinutes(6 * 60)).toBe(0); // exactly 6h: still 0
  });

  it('slides 6:00 → 6:30 up to the 30 min zone-1 break', () => {
    expect(calculateLegalMinimumBreakMinutes(6 * 60 + 15)).toBe(15);
    expect(calculateLegalMinimumBreakMinutes(6 * 60 + 30)).toBe(30);
  });

  it('holds 30 min through the flat zone up to 9:30 gross (= 9h net)', () => {
    expect(calculateLegalMinimumBreakMinutes(8 * 60)).toBe(30);
    expect(calculateLegalMinimumBreakMinutes(9 * 60 + 30)).toBe(30);
  });

  it('slides 9:30 → 9:45 up to the 45 min zone-2 break', () => {
    expect(calculateLegalMinimumBreakMinutes(9 * 60 + 45)).toBe(45);
    expect(calculateLegalMinimumBreakMinutes(10 * 60)).toBe(45);
  });
});

describe('calculateManualBreaksMinutes', () => {
  it('sums completed break durations', () => {
    const breaks: BreakRecord[] = [
      { start: new Date('2026-06-03T12:00:00'), end: new Date('2026-06-03T12:30:00') },
      { start: new Date('2026-06-03T15:00:00'), end: new Date('2026-06-03T15:10:00') },
    ];
    expect(calculateManualBreaksMinutes(breaks)).toBe(40);
  });

  it('adds the running live break against a fixed "now"', () => {
    const now = new Date('2026-06-03T12:20:00');
    const liveStart = new Date('2026-06-03T12:00:00');
    expect(calculateManualBreaksMinutes([], liveStart, now)).toBe(20);
  });
});

describe('calculateAppliedBreakMinutes', () => {
  it('takes the larger of legal minimum and manual breaks', () => {
    // 8h gross → legal min 30. Manual smaller → legal wins.
    expect(calculateAppliedBreakMinutes(8 * 60, 10)).toBe(30);
    // Manual larger → manual wins.
    expect(calculateAppliedBreakMinutes(8 * 60, 45)).toBe(45);
  });
});

describe('grossTimeForNetTarget', () => {
  it('adds the 30 min zone-1 break for net targets up to 9h', () => {
    // Soll (456 net) with no manual break → +30 min gross.
    expect(grossTimeForNetTarget(456, 0)).toBe(486);
  });

  it('uses the manual break when it exceeds the legal minimum', () => {
    expect(grossTimeForNetTarget(456, 45)).toBe(501);
  });

  it('switches to the 45 min zone-2 break above 9h net', () => {
    expect(grossTimeForNetTarget(541, 0)).toBe(586);
  });

  it('adds no legal break when the net target is below the 6h threshold', () => {
    // Regression: daily max -2h03 → net target 333 min reached at 11:33 after a 06:00 start.
    expect(grossTimeForNetTarget(456 - 123, 0)).toBe(333);
    expect(grossTimeForNetTarget(360, 0)).toBe(360);
    // Manual breaks still extend the wall-clock finish time.
    expect(grossTimeForNetTarget(333, 10)).toBe(343);
  });

  it('always reaches the requested net target using the real break calculation', () => {
    for (const manual of [0, 10, 20, 30, 35, 45, 60]) {
      for (let target = 0; target <= 600; target++) {
        const gross = grossTimeForNetTarget(target, manual);
        const applied = calculateAppliedBreakMinutes(gross, manual);
        expect(Math.max(0, gross - applied)).toBe(target);
      }
    }
  });
});
