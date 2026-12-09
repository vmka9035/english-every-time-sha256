import { describe, expect, it } from 'vitest';
import type { HistoryEntry, Word } from '../types';
import { pickWord } from './words';

function makeWords(count: number): Word[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `word-${index}`,
    term: `word ${index}`,
    translation: `перевод ${index}`,
    example: `Example ${index}.`,
    level: 'A2',
  }));
}

function makeHistory(ids: string[]): HistoryEntry[] {
  return ids.map((wordId, index) => ({
    wordId,
    shownAt: index,
    action: 'shown',
  }));
}

describe('pickWord', () => {
  it('excludes the last 50 shown words', () => {
    const words = makeWords(60);
    const history = makeHistory(words.slice(0, 50).map((word) => word.id));
    const picked = pickWord(words, history, [], () => 0);

    expect(picked).not.toBeNull();
    expect(history.some((entry) => entry.wordId === picked?.id)).toBe(false);
  });

  it('falls back to recent words when every available word is recent', () => {
    const words = makeWords(3);
    const history = makeHistory(words.map((word) => word.id));
    const picked = pickWord(words, history, [], () => 0);

    expect(picked?.id).toBe('word-0');
  });

  it('excludes known words', () => {
    const words = makeWords(3);
    const picked = pickWord(words, [], ['word-0', 'word-1'], () => 0);

    expect(picked?.id).toBe('word-2');
  });

  it('returns null when every word is known', () => {
    const words = makeWords(2);
    expect(pickWord(words, [], words.map((word) => word.id))).toBeNull();
  });

  it('keeps the random index inside the pool', () => {
    const words = makeWords(2);
    expect(pickWord(words, [], [], () => 1)?.id).toBe('word-1');
  });
});
