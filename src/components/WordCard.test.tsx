import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Word } from '../types';
import { WordCard } from './WordCard';

const word: Word = {
  id: 'serendipity',
  term: 'serendipity',
  transcription: '/ˌserənˈdɪpəti/',
  translation: 'счастливая случайность',
  example: 'Finding this cafe was pure serendipity.',
  level: 'B2',
};

const noop = () => undefined;

describe('WordCard', () => {
  it('renders the word, transcription, example and translation', () => {
    const html = renderToStaticMarkup(
      <WordCard word={word} emptyTitle="" emptyText="" onKnow={noop} onNext={noop} />,
    );

    expect(html).toContain('serendipity');
    expect(html).toContain('/ˌserənˈdɪpəti/');
    expect(html).toContain('Finding this cafe was pure serendipity.');
    expect(html).toContain('счастливая случайность');
  });

  it('omits the transcription block when it is missing', () => {
    const { transcription: _transcription, ...withoutTranscription } = word;
    const html = renderToStaticMarkup(
      <WordCard
        word={withoutTranscription}
        emptyTitle=""
        emptyText=""
        onKnow={noop}
        onNext={noop}
      />,
    );

    expect(html).not.toContain('word-transcription');
  });

  it('renders an empty state without action buttons', () => {
    const html = renderToStaticMarkup(
      <WordCard
        word={null}
        emptyTitle="Здесь появится слово"
        emptyText="Оставьте вкладку открытой."
        onKnow={noop}
        onNext={noop}
      />,
    );

    expect(html).toContain('Здесь появится слово');
    expect(html).not.toContain('word-actions');
  });
});
