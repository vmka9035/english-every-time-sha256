import { WordCard } from './components/WordCard';
import { SettingsPanel } from './components/SettingsPanel';
import { deck } from './data';
import { useWordScheduler } from './hooks/useWordScheduler';
import { formatClock, formatCountdown, isQuietHours, nextQuietEnd } from './lib/time';

export default function App() {
  const {
    currentWord,
    settings,
    progress,
    now,
    settingsOpen,
    actions,
  } = useWordScheduler(deck.words);

  const knownSet = new Set(progress.known);
  const knownWords = deck.words.filter((word) => knownSet.has(word.id));
  const allKnown = deck.words.length > 0 && knownWords.length >= deck.words.length;

  const quietNow = isQuietHours(new Date(now), settings.quietHours);
  const quietEnd = quietNow ? nextQuietEnd(new Date(now), settings.quietHours) : null;

  let nextHint = 'Следующее слово скоро';

  if (settings.paused) {
    nextHint = 'Показ на паузе';
  } else if (quietEnd) {
    nextHint = `Тихие часы до ${formatClock(quietEnd)}`;
  } else if (progress.nextWordAt !== null) {
    nextHint = `Следующее слово через ${formatCountdown(progress.nextWordAt - now)}`;
  }

  const emptyTitle = settings.paused
    ? 'Показ на паузе'
    : allKnown
      ? 'Все слова отмечены как известные'
      : 'Здесь появится слово';

  const emptyText = settings.paused
    ? 'Нажмите «Продолжить», чтобы вернуться к практике.'
    : allKnown
      ? 'Верните слова в ротацию в настройках.'
      : 'Оставьте вкладку открытой — карточка будет меняться по расписанию.';

  return (
    <main className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            E
          </span>
          <div>
            <h1>EnglishEveryTime</h1>
            <p className="tagline">Одно слово за раз</p>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="button button-ghost"
            aria-pressed={settings.paused}
            onClick={actions.togglePause}
          >
            {settings.paused ? 'Продолжить' : 'Пауза'}
          </button>
          <button
            type="button"
            className="button"
            aria-expanded={settingsOpen}
            aria-controls="settings-panel"
            onClick={actions.toggleSettings}
          >
            Настройки
          </button>
        </div>
      </header>

      <section className="stage" aria-label="Карточка слова">
        <WordCard
          word={currentWord}
          emptyTitle={emptyTitle}
          emptyText={emptyText}
          onKnow={actions.know}
          onNext={actions.next}
        />
        <p className="next-hint">{nextHint}</p>
      </section>

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        knownWords={knownWords}
        onChange={actions.updateSettings}
        onRestoreWord={actions.restoreWord}
        onResetProgress={actions.resetProgress}
        onClose={actions.toggleSettings}
      />
    </main>
  );
}
