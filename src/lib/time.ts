import type { QuietHours } from '../types';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function withJitter(
  intervalMs: number,
  jitterPct: number,
  random: () => number = Math.random,
): number {
  const clampedPct = Math.max(0, Math.min(100, jitterPct));
  const factor = 1 + ((random() * 2 - 1) * clampedPct) / 100;

  return Math.max(1000, Math.round(intervalMs * factor));
}

export function parseTimeToMinutes(value: string): number | null {
  const match = TIME_PATTERN.exec(value);

  if (!match) {
    return null;
  }

  return Number(match[1]) * 60 + Number(match[2]);
}

function getMinutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function isActiveWindow(
  minutes: number,
  from: number,
  to: number,
): boolean {
  if (from === to) {
    return false;
  }

  if (from < to) {
    return minutes >= from && minutes < to;
  }

  return minutes >= from || minutes < to;
}

export function isQuietHours(date: Date, quiet: QuietHours): boolean {
  if (!quiet.enabled) {
    return false;
  }

  const from = parseTimeToMinutes(quiet.from);
  const to = parseTimeToMinutes(quiet.to);

  if (from === null || to === null) {
    return false;
  }

  return isActiveWindow(getMinutesOfDay(date), from, to);
}

export function nextQuietEnd(date: Date, quiet: QuietHours): Date {
  if (!quiet.enabled) {
    return new Date(date);
  }

  const from = parseTimeToMinutes(quiet.from);
  const to = parseTimeToMinutes(quiet.to);

  if (from === null || to === null) {
    return new Date(date);
  }

  const minutes = getMinutesOfDay(date);

  if (!isActiveWindow(minutes, from, to)) {
    return new Date(date);
  }

  const end = new Date(date);
  end.setHours(Math.floor(to / 60), to % 60, 0, 0);

  if (end.getTime() <= date.getTime()) {
    end.setDate(end.getDate() + 1);
  }

  return end;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) {
    return 'сейчас';
  }

  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${minutes}:${pad(seconds)}`;
}

export function formatClock(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
