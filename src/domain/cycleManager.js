/**
 * Pure Pomodoro cycle progression rules.
 */

export function getNextBreakMode(completedFocusCount, longBreakEvery = 4) {
  const interval = Math.max(1, Number(longBreakEvery) || 4);
  if (completedFocusCount > 0 && completedFocusCount % interval === 0) {
    return 'longBreak';
  }
  return 'shortBreak';
}

export function getDurationForMode(mode, durations) {
  if (mode === 'shortBreak') return durations.shortBreak;
  if (mode === 'longBreak') return durations.longBreak;
  return durations.focus;
}
