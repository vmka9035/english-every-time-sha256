import { describe, expect, it } from 'vitest';
import type { Progress, Settings, Word } from '../types';
import { appReducer, createInitialState } from './appState';
import { createDefaultProgress, DEFAULT_SETTINGS } from './defaults';

const words: Word[] = [
  {
    id: 'one',
    term: 'one',
    translation: 'один',
    example: 'One example.',
    level: 'A2',
  },
  {
    id: 'two',
    term: 'two',
    translation: 'два',
    example: 'Two examples.',
    level: 'A2',
  },
  {
    id: 'three',
    term: 'three',
    translation: 'три',
    example: 'Three examples.',
    level: 'A2',
  },
];

const settings: Settings = { ...DEFAULT_SETTINGS, paused: false };

function makeState(progress: Partial<Progress> = {}, initialized = true) {
  const state = createInitialState(settings, { ...createDefaultProgress(), ...progress });
  return { ...state, initialized };
}

describe('appReducer', () => {
  it('shows the first word on the first tick', () => {
    const state = makeState({}, false);
    const next = appReducer(state, {
      type: 'tick',
      now: 1_000,
      visible: true,
      words,
      random: 0,
    });

    expect(next.currentWord?.id).toBe('one');
    expect(next.progress.history).toHaveLength(1);
    expect(next.progress.nextWordAt).toBeGreaterThan(1_000);
    expect(next.initialized).toBe(true);
  });

  it('keeps a future nextWordAt after a reload', () => {
    const state = makeState({ nextWordAt: 50_000 });
    const next = appReducer(state, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });

    expect(next.progress.nextWordAt).toBe(50_000);
    expect(next.currentWord).toBeNull();
    expect(next.progress.history).toHaveLength(0);
  });

  it('restores the last word and saved schedule on a real reload', () => {
    const history = [{ wordId: 'two', shownAt: 1, action: 'shown' as const }];
    const state = createInitialState(
      settings,
      { ...createDefaultProgress(), nextWordAt: 50_000, history },
      words,
    );

    expect(state.currentWord?.id).toBe('two');

    const next = appReducer(state, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });

    expect(next.progress.nextWordAt).toBe(50_000);
    expect(next.currentWord?.id).toBe('two');
    expect(next.progress.history).toHaveLength(1);
  });

  it('shows a word after a reload when the saved schedule is overdue', () => {
    const history = [{ wordId: 'two', shownAt: 1, action: 'shown' as const }];
    const state = createInitialState(
      settings,
      { ...createDefaultProgress(), nextWordAt: 1_000, history },
      words,
    );

    const next = appReducer(state, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });

    expect(next.progress.history).toHaveLength(2);
    expect(next.progress.nextWordAt).toBeGreaterThan(10_000);
  });

  it('defers the first show when quiet hours are active', () => {
    const quietSettings: Settings = {
      ...settings,
      quietHours: { enabled: true, from: '22:00', to: '08:00' },
    };
    const state = createInitialState(quietSettings, createDefaultProgress(), words);

    const next = appReducer(state, {
      type: 'tick',
      now: new Date(2026, 0, 15, 23, 0).getTime(),
      visible: true,
      words,
      random: 0,
    });

    expect(next.currentWord).toBeNull();
    expect(next.progress.nextWordAt).toBe(new Date(2026, 0, 16, 8, 0).getTime());
  });

  it('shows one overdue word and reschedules', () => {
    const state = makeState({ nextWordAt: 1_000 });
    const first = appReducer(state, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });
    const second = appReducer(first, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });

    expect(first.currentWord).not.toBeNull();
    expect(first.progress.history).toHaveLength(1);
    expect(second.progress.history).toHaveLength(1);
    expect(second.currentWord).toBe(first.currentWord);
  });

  it('waits while the tab is hidden and shows one word on return', () => {
    const state = makeState({ nextWordAt: 1_000 });
    const hidden = appReducer(state, {
      type: 'tick',
      now: 10_000,
      visible: false,
      words,
      random: 0,
    });

    expect(hidden.currentWord).toBeNull();
    expect(hidden.progress.history).toHaveLength(0);

    const visible = appReducer(hidden, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });
    const again = appReducer(visible, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });

    expect(visible.progress.history).toHaveLength(1);
    expect(again.progress.history).toHaveLength(1);
  });

  it('pauses and reschedules on resume', () => {
    const state = makeState({ nextWordAt: 1_000 });
    const paused = appReducer(state, {
      type: 'togglePause',
      now: 10_000,
      random: 0.5,
    });

    expect(paused.settings.paused).toBe(true);
    expect(paused.progress.nextWordAt).toBe(1_000);

    const resumed = appReducer(paused, {
      type: 'togglePause',
      now: 20_000,
      random: 0.5,
    });

    expect(resumed.settings.paused).toBe(false);
    expect(resumed.progress.nextWordAt).toBeGreaterThan(20_000);
  });

  it('marks the current word as known and shows another', () => {
    const state = makeState({ nextWordAt: 1_000 });
    const shown = appReducer(state, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });
    const known = appReducer(shown, {
      type: 'know',
      now: 11_000,
      words,
      random: 0,
    });

    expect(known.progress.known).toContain('one');
    expect(known.currentWord?.id).not.toBe('one');
    expect(known.progress.history.at(-1)?.action).toBe('shown');
  });

  it('resets progress and shows a word on the next tick', () => {
    const state = makeState({ nextWordAt: 1_000, known: ['one'] });
    const reset = appReducer(state, { type: 'resetProgress', now: 10_000, random: 0 });
    const next = appReducer(reset, {
      type: 'tick',
      now: 10_000,
      visible: true,
      words,
      random: 0,
    });

    expect(reset.progress.known).toEqual([]);
    expect(reset.currentWord).toBeNull();
    expect(next.currentWord).not.toBeNull();
  });
});
