import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDefaultProgress, DEFAULT_SETTINGS, HISTORY_LIMIT } from './defaults';
import {
  clearProgress,
  loadProgress,
  loadSettings,
  PROGRESS_KEY,
  saveProgress,
  saveSettings,
  SETTINGS_KEY,
} from './storage';

function createStorageMock(): Storage {
  const values = new Map<string, string>();

  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => {
      values.delete(key);
    },
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
}

describe('storage', () => {
  let storage: Storage;

  beforeEach(() => {
    storage = createStorageMock();
    vi.stubGlobal('localStorage', storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('round-trips settings', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      intervalMin: 60 as const,
      quietHours: { enabled: true, from: '23:00', to: '07:30' },
    };

    saveSettings(settings);

    expect(loadSettings()).toEqual(settings);
    expect(storage.getItem(SETTINGS_KEY)).toContain('"intervalMin":60');
  });

  it('returns defaults when settings are missing or corrupted', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    storage.setItem(SETTINGS_KEY, '{not json');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    storage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ ...DEFAULT_SETTINGS, intervalMin: 45 }),
    );
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('round-trips progress and bounds history', () => {
    const history = Array.from({ length: HISTORY_LIMIT + 10 }, (_, index) => ({
      wordId: `word-${index}`,
      shownAt: index,
      action: 'shown' as const,
    }));
    const progress = {
      nextWordAt: 123456,
      history,
      known: ['serendipity', 'serendipity', 'borrow'],
    };

    saveProgress(progress);
    const loaded = loadProgress();

    expect(loaded.nextWordAt).toBe(123456);
    expect(loaded.history).toHaveLength(HISTORY_LIMIT);
    expect(loaded.history[0].wordId).toBe('word-10');
    expect(loaded.known).toEqual(['serendipity', 'borrow']);
  });

  it('returns empty progress when data is missing or corrupted', () => {
    expect(loadProgress()).toEqual(createDefaultProgress());

    storage.setItem(PROGRESS_KEY, '[]');
    expect(loadProgress()).toEqual(createDefaultProgress());

    storage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ nextWordAt: 'soon', history: [], known: [] }),
    );
    expect(loadProgress()).toEqual(createDefaultProgress());
  });

  it('clears saved progress', () => {
    saveProgress({ nextWordAt: 1, history: [], known: ['borrow'] });
    clearProgress();

    expect(loadProgress()).toEqual(createDefaultProgress());
  });
});
