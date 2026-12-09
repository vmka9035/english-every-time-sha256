import { describe, expect, it } from 'vitest';
import type { QuietHours } from '../types';
import {
  formatCountdown,
  isQuietHours,
  nextQuietEnd,
  parseTimeToMinutes,
  withJitter,
} from './time';

const overnight: QuietHours = { enabled: true, from: '22:00', to: '08:00' };
const daytime: QuietHours = { enabled: true, from: '09:00', to: '17:00' };

describe('withJitter', () => {
  it('stays within the configured range', () => {
    expect(withJitter(600_000, 20, () => 0)).toBe(480_000);
    expect(withJitter(600_000, 20, () => 1)).toBe(720_000);
    expect(withJitter(600_000, 20, () => 0.5)).toBe(600_000);
  });

  it('clamps the percentage and keeps a minimum interval', () => {
    expect(withJitter(600_000, 200, () => 0)).toBe(1000);
    expect(withJitter(100, 0, () => 0)).toBe(1000);
  });
});

describe('parseTimeToMinutes', () => {
  it('parses valid times and rejects invalid ones', () => {
    expect(parseTimeToMinutes('00:00')).toBe(0);
    expect(parseTimeToMinutes('23:59')).toBe(1439);
    expect(parseTimeToMinutes('24:00')).toBeNull();
    expect(parseTimeToMinutes('9:00')).toBeNull();
  });
});

describe('isQuietHours', () => {
  it('handles a window that crosses midnight', () => {
    expect(isQuietHours(new Date(2026, 0, 15, 23, 0), overnight)).toBe(true);
    expect(isQuietHours(new Date(2026, 0, 15, 7, 59), overnight)).toBe(true);
    expect(isQuietHours(new Date(2026, 0, 15, 8, 0), overnight)).toBe(false);
    expect(isQuietHours(new Date(2026, 0, 15, 12, 0), overnight)).toBe(false);
  });

  it('handles a daytime window', () => {
    expect(isQuietHours(new Date(2026, 0, 15, 12, 0), daytime)).toBe(true);
    expect(isQuietHours(new Date(2026, 0, 15, 8, 59), daytime)).toBe(false);
    expect(isQuietHours(new Date(2026, 0, 15, 17, 0), daytime)).toBe(false);
  });

  it('is inactive when disabled or malformed', () => {
    expect(isQuietHours(new Date(2026, 0, 15, 23, 0), { ...overnight, enabled: false })).toBe(
      false,
    );
    expect(isQuietHours(new Date(2026, 0, 15, 23, 0), { ...overnight, from: '25:00' })).toBe(
      false,
    );
    expect(
      isQuietHours(new Date(2026, 0, 15, 23, 0), { enabled: true, from: '08:00', to: '08:00' }),
    ).toBe(false);
  });
});

describe('nextQuietEnd', () => {
  it('returns the same time when not quiet', () => {
    const date = new Date(2026, 0, 15, 12, 0);
    expect(nextQuietEnd(date, overnight).getTime()).toBe(date.getTime());
  });

  it('returns the next morning for a late-evening time', () => {
    const end = nextQuietEnd(new Date(2026, 0, 15, 23, 0), overnight);
    expect(end).toEqual(new Date(2026, 0, 16, 8, 0));
  });

  it('returns the same morning for an early-morning time', () => {
    const end = nextQuietEnd(new Date(2026, 0, 15, 7, 0), overnight);
    expect(end).toEqual(new Date(2026, 0, 15, 8, 0));
  });

  it('returns the same afternoon for a daytime window', () => {
    const end = nextQuietEnd(new Date(2026, 0, 15, 12, 0), daytime);
    expect(end).toEqual(new Date(2026, 0, 15, 17, 0));
  });
});

describe('formatCountdown', () => {
  it('formats seconds, minutes and hours', () => {
    expect(formatCountdown(0)).toBe('сейчас');
    expect(formatCountdown(-10)).toBe('сейчас');
    expect(formatCountdown(30_000)).toBe('0:30');
    expect(formatCountdown(90_000)).toBe('1:30');
    expect(formatCountdown(3_600_000)).toBe('1:00:00');
  });
});
