import { LEVELS, type Level, type Word } from '../types';

const LEVEL_SET = new Set<string>(LEVELS);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function parseWord(value: unknown): Word | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;
  const { id, term, transcription, translation, example, level } = record;

  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(term) ||
    !isNonEmptyString(translation) ||
    !isNonEmptyString(example) ||
    !isNonEmptyString(level) ||
    !LEVEL_SET.has(level)
  ) {
    return null;
  }

  if (transcription !== undefined && typeof transcription !== 'string') {
    return null;
  }

  return {
    id: id.trim(),
    term: term.trim(),
    transcription: transcription?.trim() || undefined,
    translation: translation.trim(),
    example: example.trim(),
    level: level as Level,
  };
}

export interface DeckLoadResult {
  words: Word[];
  invalid: unknown[];
}

export function loadDeck(raw: unknown): DeckLoadResult {
  if (!Array.isArray(raw)) {
    return { words: [], invalid: [] };
  }

  const words: Word[] = [];
  const invalid: unknown[] = [];
  const seenIds = new Set<string>();

  for (const entry of raw) {
    const word = parseWord(entry);

    if (!word || seenIds.has(word.id)) {
      invalid.push(entry);
      continue;
    }

    seenIds.add(word.id);
    words.push(word);
  }

  return { words, invalid };
}
