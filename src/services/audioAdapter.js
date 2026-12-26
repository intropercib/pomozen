/**
 * Ambient sound playback adapter.
 * Maps sound IDs to bundled MP3 assets and delegates playback to native audio.
 */

export const SOUND_ASSET_MAP = {
  rainfall: 'src/assets/music/rainfall.mp3',
  forest: 'src/assets/music/forest.mp3',
  ocean: 'src/assets/music/ocean.mp3',
  cafe: 'src/assets/music/cafe.mp3',
  fireplace: 'src/assets/music/fireplace.mp3',
  brownNoise: 'src/assets/music/brownnoise.mp3',
};

let didWarnMissingAudioModule = false;

function warnMissingAudioModule() {
  if (didWarnMissingAudioModule) return;
  didWarnMissingAudioModule = true;
  try {
    console.warn(
      '[audioAdapter] No native audio module found. Expected one of: AudioModule, AudioNativeModule, AudioPlayerModule, AudioPlayer, AudioManagerModule, LynxAudioModule.',
    );
  } catch {
    // Ignore logging failures
  }
}

function getNativeAudio() {
  try {
    const root =
      (typeof globalThis !== 'undefined' && globalThis.NativeModules) ||
      (typeof NativeModules !== 'undefined' ? NativeModules : null) ||
      (typeof globalThis !== 'undefined' && globalThis.lynx?.NativeModules) ||
      null;
    return (
      root?.AudioModule ||
      root?.AudioNativeModule ||
      root?.AudioPlayerModule ||
      root?.AudioPlayer ||
      root?.AudioManagerModule ||
      root?.LynxAudioModule
    );
  } catch {
    // Ignore
  }
  return null;
}

export function resolveSoundAssetPath(soundId) {
  return SOUND_ASSET_MAP[soundId] || null;
}

export function isNativeAudioAvailable() {
  return Boolean(getNativeAudio());
}

export const audioAdapter = {
  play(soundId, volume = 60) {
    const assetPath = resolveSoundAssetPath(soundId);
    if (!assetPath) return false;
    const normalizedVolume = Math.max(0, Math.min(1, volume / 100));

    const native = getNativeAudio();
    if (!native) {
      warnMissingAudioModule();
      return false;
    }

    try {
      if (typeof native.playLoop === 'function') {
        native.playLoop({
          soundId,
          assetPath,
          volume: normalizedVolume,
        });
        return true;
      }

      if (typeof native.startLoop === 'function') {
        native.startLoop(assetPath, normalizedVolume);
        return true;
      }

      if (typeof native.play === 'function') {
        native.play({
          soundId,
          assetPath,
          volume: normalizedVolume,
          loop: true,
        });
        return true;
      }

      if (typeof native.start === 'function') {
        native.start({
          source: assetPath,
          assetPath,
          loop: true,
          volume: normalizedVolume,
        });
        return true;
      }

      if (typeof native.open === 'function') {
        native.open(assetPath);
        native.setLoop?.(true);
        if (typeof native.setVolume === 'function') {
          native.setVolume(normalizedVolume);
        }
        native.play?.();
        return true;
      }
    } catch {
      // Ignore bridge errors
    }
    return false;
  },

  pause() {
    const native = getNativeAudio();
    if (!native) {
      warnMissingAudioModule();
      return;
    }
    try {
      if (typeof native.pause === 'function') {
        native.pause();
        return;
      }
      if (typeof native.stopLoop === 'function') {
        native.stopLoop();
        return;
      }
      native.stop?.();
    } catch {
      // Ignore
    }
  },

  setVolume(volume) {
    const normalizedVolume = Math.max(0, Math.min(1, volume / 100));
    const native = getNativeAudio();
    if (!native) {
      warnMissingAudioModule();
      return;
    }
    try {
      if (typeof native.setVolume === 'function') {
        native.setVolume(normalizedVolume);
        return;
      }
      if (typeof native.volume === 'function') {
        native.volume(normalizedVolume);
        return;
      }
      native.updateVolume?.(normalizedVolume);
    } catch {
      // Ignore
    }
  },
};
