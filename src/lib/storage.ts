import type { HistoryAction, HistoryEntry, Progress, QuietHours, Settings } from '../types';
import { createDefaultProgress, DEFAULT_SETTINGS, HISTORY_LIMIT } from './defaults';

export const SETTINGS_KEY = 'eet.settings.v1';
export const PROGRESS_KEY = 'eet.progress.v1';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const ACTIONS: HistoryAction[] = ['shown', 'next', 'known'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isInterval(value: unknown): value is Settings['intervalMin'] {
  return value === 15 || value === 30 || value === 60;
}

function isQuietHours(value: unknown): value is QuietHours {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.enabled === 'boolean' &&
    typeof value.from === 'string' &&
    TIME_PATTERN.test(value.from) &&
    typeof value.to === 'string' &&
    TIME_PATTERN.test(value.to)
  );
}

function isSettings(value: unknown): value is Settings {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isInterval(value.intervalMin) &&
    isFiniteNumber(value.jitterPct) &&
    value.jitterPct >= 0 &&
    value.jitterPct <= 100 &&
    isQuietHours(value.quietHours) &&
    typeof value.paused === 'boolean'
  );
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.wordId === 'string' &&
    value.wordId.length > 0 &&
    isFiniteNumber(value.shownAt) &&
    typeof value.action === 'string' &&
    ACTIONS.includes(value.action as HistoryAction)
  );
}

function isProgress(value: unknown): value is Progress {
  if (!isRecord(value)) {
    return false;
  }

  if (value.nextWordAt !== null && !isFiniteNumber(value.nextWordAt)) {
    return false;
  }

  if (!Array.isArray(value.history) || !value.history.every(isHistoryEntry)) {
    return false;
  }

  if (!Array.isArray(value.known) || !value.known.every((id) => typeof id === 'string')) {
    return false;
  }

  return true;
}

function getStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    return localStorage;
  } catch {
    return null;
  }
}

function cloneDefaultSettings(): Settings {
  return {
    ...DEFAULT_SETTINGS,
    quietHours: { ...DEFAULT_SETTINGS.quietHours },
  };
}

function normalizeProgress(progress: Progress): Progress {
  return {
    nextWordAt: progress.nextWordAt,
    history: progress.history.slice(-HISTORY_LIMIT),
    known: [...new Set(progress.known)],
  };
}

export function loadSettings(): Settings {
  const storage = getStorage();

  if (!storage) {
    return cloneDefaultSettings();
  }

  const raw = storage.getItem(SETTINGS_KEY);

  if (!raw) {
    return cloneDefaultSettings();
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return isSettings(parsed) ? parsed : cloneDefaultSettings();
  } catch {
    return cloneDefaultSettings();
  }
}

export function saveSettings(settings: Settings): void {
  const storage = getStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage can be unavailable or full; the app keeps working in memory.
  }
}

export function loadProgress(): Progress {
  const storage = getStorage();

  if (!storage) {
    return createDefaultProgress();
  }

  const raw = storage.getItem(PROGRESS_KEY);

  if (!raw) {
    return createDefaultProgress();
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return isProgress(parsed) ? normalizeProgress(parsed) : createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: Progress): void {
  const storage = getStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(normalizeProgress(progress)));
  } catch {
    // Storage can be unavailable or full; the app keeps working in memory.
  }
}

export function clearProgress(): void {
  const storage = getStorage();

  if (!storage) {
    return;
  }

  try {
    storage.removeItem(PROGRESS_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}
