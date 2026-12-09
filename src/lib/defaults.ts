import type { Progress, Settings } from '../types';

export const DEFAULT_SETTINGS: Settings = {
  intervalMin: 30,
  jitterPct: 20,
  quietHours: {
    enabled: false,
    from: '22:00',
    to: '08:00',
  },
  paused: false,
};

export function createDefaultProgress(): Progress {
  return {
    nextWordAt: null,
    history: [],
    known: [],
  };
}

export const HISTORY_LIMIT = 200;
export const RECENT_LIMIT = 50;
