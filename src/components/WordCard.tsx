import type { Word } from '../types';

interface WordCardProps {
  word: Word | null;
  emptyTitle: string;
  emptyText: string;
  onKnow: () => void;
  onNext: () => void;
}

export function WordCard({ word, emptyTitle, emptyText, onKnow, onNext }: WordCardProps) {
  return (
    <div className={word ? 'word-card' : 'word-card word-card-empty'}>
      <div className="word-content" aria-live="polite" aria-atomic="true">
        {word ? (
          <>
            <p className="word-level">{word.level}</p>
            <h2 className="word-term">{word.term}</h2>
            {word.transcription ? (
              <p className="word-transcription">{word.transcription}</p>
            ) : null}
            <p className="word-example">“{word.example}”</p>
            <p className="word-translation">{word.translation}</p>
          </>
        ) : (
          <div className="word-empty-content">
            <p className="empty-title">{emptyTitle}</p>
            <p className="empty-text">{emptyText}</p>
          </div>
        )}
      </div>

      {word ? (
        <div className="word-actions">
          <button type="button" className="button button-ghost" onClick={onKnow}>
            Знаю
          </button>
          <button type="button" className="button" onClick={onNext}>
            Дальше
          </button>
        </div>
      ) : null}
    </div>
  );
}
