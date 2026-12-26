/**
 * Pure adaptive focus recommendation logic based on recent focus sessions.
 */

export function computeAdaptiveRecommendation(sessions, currentFocusMin = 25) {
  const recentFocus = sessions.filter((s) => s.mode === 'focus').slice(-5);

  if (recentFocus.length < 3) {
    return null;
  }

  const scatteredCount = recentFocus.filter(
    (s) => s.feeling === 'scattered',
  ).length;
  const deepCount = recentFocus.filter((s) => s.feeling === 'deep').length;
  const earlyFinishCount = recentFocus.filter(
    (s) =>
      s.plannedDurationSec > 0 &&
      s.actualDurationSec < s.plannedDurationSec * 0.8,
  ).length;

  if (scatteredCount >= 3 || earlyFinishCount >= 3) {
    const suggested = Math.max(15, currentFocusMin - 5);
    if (suggested < currentFocusMin) {
      return {
        suggestedFocusMin: suggested,
        reason: 'Recent sessions felt scattered — try a shorter block.',
      };
    }
  }

  if (deepCount >= 3 && currentFocusMin < 45) {
    return {
      suggestedFocusMin: Math.min(45, currentFocusMin + 5),
      reason: 'Strong deep-focus streak — ready for a slightly longer block.',
    };
  }

  return null;
}
