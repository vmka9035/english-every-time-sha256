import { describe, expect, it } from 'vitest';
import { loadDeck, parseWord } from './deck';

const validWord = {
  id: 'serendipity',
  term: 'serendipity',
  transcription: '/ˌserənˈdɪpəti/',
  translation: 'счастливая случайность',
  example: 'Finding this cafe was pure serendipity.',
  level: 'B2',
};

describe('parseWord', () => {
  it('parses a valid word', () => {
    expect(parseWord(validWord)).toEqual(validWord);
  });

  it('rejects entries without required fields', () => {
    expect(parseWord({ ...validWord, translation: '' })).toBeNull();
    expect(parseWord({ ...validWord, level: 'Z9' })).toBeNull();
    expect(parseWord({ ...validWord, transcription: 42 })).toBeNull();
    expect(parseWord(null)).toBeNull();
  });

  it('treats transcription as optional', () => {
    const { transcription: _transcription, ...withoutTranscription } = validWord;
    expect(parseWord(withoutTranscription)).toEqual({
      ...withoutTranscription,
      transcription: undefined,
    });
  });
});

describe('loadDeck', () => {
  it('skips invalid entries and duplicate ids', () => {
    const result = loadDeck([
      validWord,
      { ...validWord, id: 'serendipity', term: 'duplicate' },
      { ...validWord, id: 'broken', example: '' },
      { ...validWord, id: 'borrow', term: 'borrow' },
    ]);

    expect(result.words.map((word) => word.id)).toEqual(['serendipity', 'borrow']);
    expect(result.invalid).toHaveLength(2);
  });

  it('returns an empty deck for a non-array value', () => {
    expect(loadDeck({ words: [] })).toEqual({ words: [], invalid: [] });
  });
});
