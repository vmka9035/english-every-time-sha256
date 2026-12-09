import type { HistoryEntry, Word } from '../types';
import { RECENT_LIMIT } from './defaults';

export function pickWord(
  words: Word[],
  history: HistoryEntry[],
  known: string[],
  random: () => number = Math.random,
): Word | null {
  const knownSet = new Set(known);
  const available = words.filter((word) => !knownSet.has(word.id));

  if (available.length === 0) {
    return null;
  }

  const recentIds = new Set(
    history.slice(-RECENT_LIMIT).map((entry) => entry.wordId),
  );
  const fresh = available.filter((word) => !recentIds.has(word.id));
  const pool = fresh.length > 0 ? fresh : available;
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));

  return pool[index] ?? null;
}
