import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuietHours } from '../types';
import { decideShow, scheduleNext } from './scheduler';

const quietOff: QuietHours = { enabled: false, from: '22:00', to: '08:00' };
const overnight: QuietHours = { enabled: true, from: '22:00', to: '08:00' };

describe('decideShow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits until the scheduled time', () => {
    const now = Date.now();
    const nextWordAt = now + 60_000;

    expect(
      decideShow({ now, nextWordAt, paused: false, quietHours: quietOff, visible: true }),
    ).toEqual({ action: 'wait' });

    vi.advanceTimersByTime(60_000);

    expect(
      decideShow({
        now: Date.now(),
        nextWordAt,
        paused: false,
        quietHours: quietOff,
        visible: true,
      }),
    ).toEqual({ action: 'show' });
  });

  it('does not show while the tab is hidden', () => {
    const now = Date.now();

    expect(
      decideShow({
        now,
        nextWordAt: now - 1,
        paused: false,
        quietHours: quietOff,
        visible: false,
      }),
    ).toEqual({ action: 'wait' });
  });

  it('shows exactly once when returning to a tab after a missed interval', () => {
    const now = Date.now();
    const nextWordAt = now - 60 * 60_000;

    expect(
      decideShow({ now, nextWordAt, paused: false, quietHours: quietOff, visible: false }),
    ).toEqual({ action: 'wait' });

    expect(
      decideShow({ now, nextWordAt, paused: false, quietHours: quietOff, visible: true }),
    ).toEqual({ action: 'show' });

    const rescheduled = scheduleNext(now, 30, 0, () => 0.5);

    expect(
      decideShow({
        now,
        nextWordAt: rescheduled,
        paused: false,
        quietHours: quietOff,
        visible: true,
      }),
    ).toEqual({ action: 'wait' });
  });

  it('does not show while paused', () => {
    const now = Date.now();

    expect(
      decideShow({
        now,
        nextWordAt: now - 1,
        paused: true,
        quietHours: quietOff,
        visible: true,
      }),
    ).toEqual({ action: 'wait' });
  });

  it('defers until the end of quiet hours', () => {
    vi.setSystemTime(new Date(2026, 0, 15, 23, 0, 0));
    const now = Date.now();

    expect(
      decideShow({
        now,
        nextWordAt: now - 1,
        paused: false,
        quietHours: overnight,
        visible: true,
      }),
    ).toEqual({
      action: 'defer',
      until: new Date(2026, 0, 16, 8, 0).getTime(),
    });
  });

  it('waits when there is no scheduled time', () => {
    expect(
      decideShow({
        now: Date.now(),
        nextWordAt: null,
        paused: false,
        quietHours: quietOff,
        visible: true,
      }),
    ).toEqual({ action: 'wait' });
  });
});

describe('scheduleNext', () => {
  it('adds an interval with jitter', () => {
    const now = 1_000_000;
    expect(scheduleNext(now, 30, 20, () => 0)).toBe(now + 24 * 60_000);
    expect(scheduleNext(now, 30, 20, () => 1)).toBe(now + 36 * 60_000);
    expect(scheduleNext(now, 30, 20, () => 0.5)).toBe(now + 30 * 60_000);
  });
});
