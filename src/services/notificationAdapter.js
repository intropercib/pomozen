/**
 * Local notification adapter for session completion alerts.
 * Delegates to Lynx NativeModules.NotificationModule when available.
 */

function getNativeNotifications() {
  try {
    if (
      typeof NativeModules !== 'undefined' &&
      NativeModules?.NotificationModule
    ) {
      return NativeModules.NotificationModule;
    }
  } catch {
    // Ignore
  }
  return null;
}

export const notificationAdapter = {
  scheduleSessionEnd(endTimestampMs, mode, enabled) {
    if (!enabled || !endTimestampMs) return;
    const native = getNativeNotifications();
    if (!native) return;
    const title = mode === 'focus' ? 'Focus complete' : 'Break complete';
    const body =
      mode === 'focus'
        ? 'Time to reflect or take a short break.'
        : 'Ready for your next focus session.';
    try {
      native.schedule?.({
        id: 'pomozen-session-end',
        triggerAtMs: endTimestampMs,
        title,
        body,
      });
    } catch {
      // Ignore native bridge errors
    }
  },

  cancelScheduled() {
    const native = getNativeNotifications();
    if (!native) return;
    try {
      native.cancel?.('pomozen-session-end');
    } catch {
      // Ignore
    }
  },
};
