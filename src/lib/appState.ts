import type { HistoryAction, HistoryEntry, Progress, Settings, Word } from '../types';
import { createDefaultProgress, HISTORY_LIMIT } from './defaults';
import { decideShow, scheduleNext } from './scheduler';
import { isQuietHours, nextQuietEnd } from './time';
import { pickWord } from './words';

export interface AppState {
  settings: Settings;
  progress: Progress;
  currentWord: Word | null;
  now: number;
  visible: boolean;
  settingsOpen: boolean;
  initialized: boolean;
}

export type AppAction =
  | { type: 'tick'; now: number; visible: boolean; words: Word[]; random: number }
  | { type: 'next'; now: number; words: Word[]; random: number }
  | { type: 'know'; now: number; words: Word[]; random: number }
  | { type: 'togglePause'; now: number; random: number }
  | { type: 'updateSettings'; now: number; settings: Settings; random: number }
  | { type: 'restoreWord'; now: number; wordId: string; words: Word[]; random: number }
  | { type: 'resetProgress'; now: number; random: number }
  | { type: 'toggleSettings' };

function restoreCurrentWord(progress: Progress, words: Word[]): Word | null {
  const lastEntry = progress.history.at(-1);

  if (!lastEntry || lastEntry.action === 'known') {
    return null;
  }

  return words.find((word) => word.id === lastEntry.wordId) ?? null;
}

export function createInitialState(
  settings: Settings,
  progress: Progress,
  words: Word[] = [],
): AppState {
  return {
    settings,
    progress,
    currentWord: restoreCurrentWord(progress, words),
    now: Date.now(),
    visible: typeof document === 'undefined' || document.visibilityState === 'visible',
    settingsOpen: false,
    initialized: false,
  };
}

function appendHistory(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [...history, entry].slice(-HISTORY_LIMIT);
}

function showWord(
  state: AppState,
  words: Word[],
  action: HistoryAction,
  now: number,
  random: number,
): AppState {
  const word = pickWord(words, state.progress.history, state.progress.known, () => random);
  const history = word
    ? appendHistory(state.progress.history, { wordId: word.id, shownAt: now, action })
    : state.progress.history;

  return {
    ...state,
    currentWord: word,
    now,
    progress: {
      ...state.progress,
      history,
      nextWordAt: scheduleNext(
        now,
        state.settings.intervalMin,
        state.settings.jitterPct,
        () => random,
      ),
    },
  };
}

function knowCurrentWord(
  state: AppState,
  words: Word[],
  now: number,
  random: number,
): AppState {
  if (!state.currentWord) {
    return state;
  }

  const known = [...new Set([...state.progress.known, state.currentWord.id])];
  const historyWithKnown = appendHistory(state.progress.history, {
    wordId: state.currentWord.id,
    shownAt: now,
    action: 'known',
  });
  const nextWord = pickWord(words, historyWithKnown, known, () => random);
  const history = nextWord
    ? appendHistory(historyWithKnown, {
        wordId: nextWord.id,
        shownAt: now,
        action: 'shown',
      })
    : historyWithKnown;

  return {
    ...state,
    currentWord: nextWord,
    now,
    progress: {
      ...state.progress,
      known,
      history,
      nextWordAt: scheduleNext(
        now,
        state.settings.intervalMin,
        state.settings.jitterPct,
        () => random,
      ),
    },
  };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'tick': {
      const base: AppState = { ...state, now: action.now, visible: action.visible };

      if (!state.initialized) {
        const initialized = { ...base, initialized: true };

        if (state.progress.nextWordAt === null) {
          if (state.settings.paused) {
            return {
              ...initialized,
              progress: {
                ...state.progress,
                nextWordAt: scheduleNext(
                  action.now,
                  state.settings.intervalMin,
                  state.settings.jitterPct,
                  () => action.random,
                ),
              },
            };
          }

          if (!action.visible) {
            return {
              ...initialized,
              progress: { ...state.progress, nextWordAt: action.now },
            };
          }

          if (isQuietHours(new Date(action.now), state.settings.quietHours)) {
            return {
              ...initialized,
              progress: {
                ...state.progress,
                nextWordAt: nextQuietEnd(
                  new Date(action.now),
                  state.settings.quietHours,
                ).getTime(),
              },
            };
          }

          return showWord(initialized, action.words, 'shown', action.now, action.random);
        }

        const initialDecision = decideShow({
          now: action.now,
          nextWordAt: state.progress.nextWordAt,
          paused: state.settings.paused,
          quietHours: state.settings.quietHours,
          visible: action.visible,
        });

        if (initialDecision.action === 'show') {
          return showWord(initialized, action.words, 'shown', action.now, action.random);
        }

        if (initialDecision.action === 'defer') {
          return {
            ...initialized,
            progress: { ...state.progress, nextWordAt: initialDecision.until },
          };
        }

        return initialized;
      }

      const decision = decideShow({
        now: action.now,
        nextWordAt: state.progress.nextWordAt,
        paused: state.settings.paused,
        quietHours: state.settings.quietHours,
        visible: action.visible,
      });

      if (decision.action === 'show') {
        return showWord(base, action.words, 'shown', action.now, action.random);
      }

      if (decision.action === 'defer') {
        return {
          ...base,
          progress: { ...state.progress, nextWordAt: decision.until },
        };
      }

      return base;
    }

    case 'next':
      return showWord(state, action.words, 'next', action.now, action.random);

    case 'know':
      return knowCurrentWord(state, action.words, action.now, action.random);

    case 'togglePause': {
      const paused = !state.settings.paused;
      const nextWordAt = paused
        ? state.progress.nextWordAt
        : scheduleNext(
            action.now,
            state.settings.intervalMin,
            state.settings.jitterPct,
            () => action.random,
          );

      return {
        ...state,
        now: action.now,
        settings: { ...state.settings, paused },
        progress: { ...state.progress, nextWordAt },
      };
    }

    case 'updateSettings': {
      const intervalChanged =
        action.settings.intervalMin !== state.settings.intervalMin ||
        action.settings.jitterPct !== state.settings.jitterPct;

      return {
        ...state,
        now: action.now,
        settings: action.settings,
        progress: intervalChanged
          ? {
              ...state.progress,
              nextWordAt: scheduleNext(
                action.now,
                action.settings.intervalMin,
                action.settings.jitterPct,
                () => action.random,
              ),
            }
          : state.progress,
      };
    }

    case 'restoreWord': {
      const known = state.progress.known.filter((id) => id !== action.wordId);

      return {
        ...state,
        now: action.now,
        progress: {
          ...state.progress,
          known,
          nextWordAt: state.currentWord ? state.progress.nextWordAt : action.now,
        },
      };
    }

    case 'resetProgress':
      return {
        ...state,
        now: action.now,
        progress: createDefaultProgress(),
        currentWord: null,
        initialized: false,
      };

    case 'toggleSettings':
      return { ...state, settingsOpen: !state.settingsOpen };

    default:
      return state;
  }
}
