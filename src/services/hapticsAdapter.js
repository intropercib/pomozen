/**
 * Haptics adapter gated by user's Haptics preference.
 */

let didWarnMissingHapticsModule = false;

function warnMissingHapticsModule() {
  if (didWarnMissingHapticsModule) return;
  didWarnMissingHapticsModule = true;
  try {
    console.warn(
      '[hapticsAdapter] No native haptics module found. Expected one of: HapticsModule, HapticModule, HapticsNativeModule, VibrationModule, VibrateModule, LynxHapticModule, LynxVibrationModule.',
    );
  } catch {
    // Ignore logging failures
  }
}

function triggerNativeHaptic(style) {
  try {
    const root =
      (typeof globalThis !== 'undefined' && globalThis.NativeModules) ||
      (typeof NativeModules !== 'undefined' ? NativeModules : null) ||
      (typeof globalThis !== 'undefined' && globalThis.lynx?.NativeModules) ||
      null;
    const native =
      root?.HapticsModule ||
      root?.HapticModule ||
      root?.HapticsNativeModule ||
      root?.VibrationModule ||
      root?.VibrateModule ||
      root?.LynxHapticModule ||
      root?.LynxVibrationModule;
    if (!native) {
      warnMissingHapticsModule();
      return;
    }

    if (typeof native.impact === 'function') {
      native.impact(style);
      return;
    }
    if (typeof native.trigger === 'function') {
      native.trigger('impact', style);
      return;
    }
    if (typeof native.selection === 'function') {
      native.selection();
      return;
    }
    if (typeof native.vibrate === 'function') {
      native.vibrate(style === 'heavy' ? 45 : 18);
      return;
    }
    native.vibrateByStyle?.({ style });
  } catch {
    // Ignore when unavailable
  }
}

export const hapticsAdapter = {
  impact(enabled, style = 'light') {
    if (!enabled) return;
    triggerNativeHaptic(style);
  },
};
