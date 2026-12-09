import { useCallback, useEffect, useReducer } from 'react';
import type { Settings, Word } from '../types';
import { appReducer, createInitialState } from '../lib/appState';
import { loadProgress, loadSettings, saveProgress, saveSettings } from '../lib/storage';

export function useWordScheduler(words: Word[]) {
  const [state, dispatch] = useReducer(appReducer, undefined, () =>
    createInitialState(loadSettings(), loadProgress(), words),
  );

  useEffect(() => {
    saveSettings(state.settings);
  }, [state.settings]);

  useEffect(() => {
    saveProgress(state.progress);
  }, [state.progress]);

  useEffect(() => {
    const tick = () => {
      dispatch({
        type: 'tick',
        now: Date.now(),
        visible: document.visibilityState === 'visible',
        words,
        random: Math.random(),
      });
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [words]);

  const next = useCallback(() => {
    dispatch({ type: 'next', now: Date.now(), words, random: Math.random() });
  }, [words]);

  const know = useCallback(() => {
    dispatch({ type: 'know', now: Date.now(), words, random: Math.random() });
  }, [words]);

  const togglePause = useCallback(() => {
    dispatch({ type: 'togglePause', now: Date.now(), random: Math.random() });
  }, []);

  const updateSettings = useCallback((settings: Settings) => {
    dispatch({ type: 'updateSettings', now: Date.now(), settings, random: Math.random() });
  }, []);

  const restoreWord = useCallback(
    (wordId: string) => {
      dispatch({ type: 'restoreWord', now: Date.now(), wordId, words, random: Math.random() });
    },
    [words],
  );

  const resetProgress = useCallback(() => {
    dispatch({ type: 'resetProgress', now: Date.now(), random: Math.random() });
  }, []);

  const toggleSettings = useCallback(() => {
    dispatch({ type: 'toggleSettings' });
  }, []);

  return {
    ...state,
    actions: {
      next,
      know,
      togglePause,
      updateSettings,
      restoreWord,
      resetProgress,
      toggleSettings,
    },
  };
}
