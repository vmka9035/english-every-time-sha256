import type { Settings, Word } from '../types';

interface SettingsPanelProps {
  open: boolean;
  settings: Settings;
  knownWords: Word[];
  onChange: (settings: Settings) => void;
  onRestoreWord: (wordId: string) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function SettingsPanel({
  open,
  settings,
  knownWords,
  onChange,
  onRestoreWord,
  onResetProgress,
  onClose,
}: SettingsPanelProps) {
  if (!open) {
    return null;
  }

  const update = (patch: Partial<Settings>) => {
    onChange({ ...settings, ...patch });
  };

  const updateQuietHours = (patch: Partial<Settings['quietHours']>) => {
    update({ quietHours: { ...settings.quietHours, ...patch } });
  };

  return (
    <aside className="settings-panel" id="settings-panel" aria-label="Настройки">
      <div className="settings-header">
        <h2>Настройки</h2>
        <button type="button" className="button button-ghost button-small" onClick={onClose}>
          Закрыть
        </button>
      </div>

      <div className="settings-grid">
        <label className="field">
          <span>Интервал показа</span>
          <select
            className="select"
            value={settings.intervalMin}
            onChange={(event) => {
              const value = Number(event.target.value);

              if (value === 15 || value === 30 || value === 60) {
                update({ intervalMin: value });
              }
            }}
          >
            <option value={15}>15 минут</option>
            <option value={30}>30 минут</option>
            <option value={60}>60 минут</option>
          </select>
        </label>

        <label className="field">
          <span>Случайный разброс, %</span>
          <input
            className="input"
            type="number"
            min={0}
            max={50}
            step={5}
            value={settings.jitterPct}
            onChange={(event) => {
              const value = Number(event.target.value);
              update({ jitterPct: Number.isFinite(value) ? clamp(value, 0, 50) : 0 });
            }}
          />
        </label>
      </div>

      <fieldset className="field-group">
        <legend>Тихие часы</legend>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={settings.quietHours.enabled}
            onChange={(event) => updateQuietHours({ enabled: event.target.checked })}
          />
          <span>Не показывать слова ночью</span>
        </label>

        <div className="time-range">
          <label className="field field-inline">
            <span>С</span>
            <input
              className="input"
              type="time"
              value={settings.quietHours.from}
              disabled={!settings.quietHours.enabled}
              onChange={(event) => updateQuietHours({ from: event.target.value })}
            />
          </label>
          <label className="field field-inline">
            <span>До</span>
            <input
              className="input"
              type="time"
              value={settings.quietHours.to}
              disabled={!settings.quietHours.enabled}
              onChange={(event) => updateQuietHours({ to: event.target.value })}
            />
          </label>
        </div>
      </fieldset>

      <section className="known-section" aria-labelledby="known-title">
        <h3 id="known-title">Известные слова</h3>
        {knownWords.length === 0 ? (
          <p className="muted">Пока пусто. Отмечайте слова кнопкой «Знаю».</p>
        ) : (
          <ul className="known-list">
            {knownWords.map((word) => (
              <li key={word.id}>
                <span>{word.term}</span>
                <button
                  type="button"
                  className="button button-ghost button-small"
                  onClick={() => onRestoreWord(word.id)}
                >
                  Вернуть
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className="button button-danger"
        onClick={() => {
          if (window.confirm('Сбросить прогресс? Известные слова и история будут удалены.')) {
            onResetProgress();
          }
        }}
      >
        Сбросить прогресс
      </button>
    </aside>
  );
}
