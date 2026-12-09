import type { QuietHours } from '../types';
import { isQuietHours, nextQuietEnd, withJitter } from './time';

export interface ShowDecisionInput {
  now: number;
  nextWordAt: number | null;
  paused: boolean;
  quietHours: QuietHours;
  visible: boolean;
}

export type ShowDecision =
  | { action: 'wait' }
  | { action: 'show' }
  | { action: 'defer'; until: number };

export function decideShow(input: ShowDecisionInput): ShowDecision {
  const { now, nextWordAt, paused, quietHours, visible } = input;

  if (paused || nextWordAt === null || now < nextWordAt || !visible) {
    return { action: 'wait' };
  }

  if (isQuietHours(new Date(now), quietHours)) {
    return {
      action: 'defer',
      until: nextQuietEnd(new Date(now), quietHours).getTime(),
    };
  }

  return { action: 'show' };
}

export function scheduleNext(
  now: number,
  intervalMin: number,
  jitterPct: number,
  random: () => number = Math.random,
): number {
  return now + withJitter(intervalMin * 60_000, jitterPct, random);
}
