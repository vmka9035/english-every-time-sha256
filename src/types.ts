export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;

export type Level = (typeof LEVELS)[number];

export interface Word {
  id: string;
  term: string;
  transcription?: string;
  translation: string;
  example: string;
  level: Level;
}

export interface QuietHours {
  enabled: boolean;
  from: string;
  to: string;
}

export interface Settings {
  intervalMin: 15 | 30 | 60;
  jitterPct: number;
  quietHours: QuietHours;
  paused: boolean;
}

export type HistoryAction = 'shown' | 'next' | 'known';

export interface HistoryEntry {
  wordId: string;
  shownAt: number;
  action: HistoryAction;
}

export interface Progress {
  nextWordAt: number | null;
  history: HistoryEntry[];
  known: string[];
}
