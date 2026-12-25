/**
 * Pure timer engine helpers (zero framework dependencies).
 */

export const TRANSITION_SECONDS = 3;

export function formatTime(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const secs = String(clamped % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function computeRemainingSeconds(endTimestampMs, nowMs = Date.now()) {
  if (!endTimestampMs) return 0;
  const diffMs = endTimestampMs - nowMs;
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / 1000);
}

export function computeProgress(remainingSeconds, totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return 0;
  const ratio = remainingSeconds / totalSeconds;
  return Math.max(0, Math.min(1, ratio));
}

/**
 * Maps (mode, status) to exact Figma copy and action semantics across all 11 states.
 */
export function getTimerPresentation(mode, status) {
  if (status === 'transition') {
    return {
      statusText: 'Break starts in',
      statusMuted: false,
      primaryLabel: 'Start break',
      secondaryLabel: 'Skip break',
      secondaryAction: 'skipBreak',
    };
  }

  if (status === 'complete') {
    return {
      statusText: 'Complete',
      statusMuted: false,
      primaryLabel: mode === 'focus' ? 'Take a short break' : 'Start focus',
      secondaryLabel: 'Back to focus',
      secondaryAction: 'backToFocus',
    };
  }

  if (status === 'paused') {
    return {
      statusText: 'Paused',
      statusMuted: true,
      primaryLabel: 'Resume',
      secondaryLabel: mode === 'focus' ? 'End session' : 'End break',
      secondaryAction: 'endSession',
    };
  }

  if (status === 'running') {
    return {
      statusText: mode === 'focus' ? 'Focusing' : 'Resting',
      statusMuted: false,
      primaryLabel: 'Pause',
      secondaryLabel: mode === 'focus' ? 'Finish session' : 'End break',
      secondaryAction: mode === 'focus' ? 'finishSession' : 'endSession',
    };
  }

  // idle
  return {
    statusText: 'Ready',
    statusMuted: false,
    primaryLabel: mode === 'focus' ? 'Start' : 'Start break',
    secondaryLabel: mode === 'focus' ? 'Adjust duration' : 'Back to focus',
    secondaryAction: mode === 'focus' ? 'adjustDuration' : 'backToFocus',
  };
}
