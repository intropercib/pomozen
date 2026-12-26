import { useEffect, useRef } from '@lynx-js/react';
import { useApp } from '../state/AppContext.jsx';
import { audioAdapter } from '../services/audioAdapter.js';
import { hapticsAdapter } from '../services/hapticsAdapter.js';
import { SoundTile } from '../components/SoundTile.jsx';
import { VolumeSliderCard } from '../components/VolumeSliderCard.jsx';

import rainfallDark from '../assets/icons/sound-rainfall.png';
import forestDark from '../assets/icons/sound-forest.png';
import oceanDark from '../assets/icons/sound-ocean.png';
import cafeDark from '../assets/icons/sound-cafe.png';
import fireplaceDark from '../assets/icons/sound-fireplace.png';
import brownNoiseDark from '../assets/icons/sound-brown-noise.png';

import rainfallLight from '../assets/icons/sound-rainfall-light.png';
import forestLight from '../assets/icons/sound-forest-light.png';
import oceanLight from '../assets/icons/sound-ocean-light.png';
import cafeLight from '../assets/icons/sound-cafe-light.png';
import fireplaceLight from '../assets/icons/sound-fireplace-light.png';
import brownNoiseLight from '../assets/icons/sound-brown-noise-light.png';

import './AmbientSoundsScreen.css';

const SOUNDS = [
  {
    id: 'rainfall',
    label: 'Rainfall',
    dark: rainfallDark,
    light: rainfallLight,
  },
  { id: 'forest', label: 'Forest', dark: forestDark, light: forestLight },
  { id: 'ocean', label: 'Ocean', dark: oceanDark, light: oceanLight },
  { id: 'cafe', label: 'Café', dark: cafeDark, light: cafeLight },
  {
    id: 'fireplace',
    label: 'Fireplace',
    dark: fireplaceDark,
    light: fireplaceLight,
  },
  {
    id: 'brownNoise',
    label: 'Brown noise',
    dark: brownNoiseDark,
    light: brownNoiseLight,
  },
];

export function AmbientSoundsScreen({ isTimerRunning = false }) {
  const { settings, resolvedTheme, updateSettings } = useApp();
  const isDark = resolvedTheme === 'dark';

  const isTimerRunningRef = useRef(isTimerRunning);
  isTimerRunningRef.current = isTimerRunning;
  const isSoundPlayingRef = useRef(settings.isSoundPlaying);
  isSoundPlayingRef.current = settings.isSoundPlaying;

  // Stop preview playback when navigating away while timer is not running
  useEffect(() => {
    return () => {
      if (!isTimerRunningRef.current) {
        audioAdapter.pause();
        if (isSoundPlayingRef.current) {
          updateSettings({ isSoundPlaying: false });
        }
      }
    };
  }, [updateSettings]);

  const handleSelectNone = () => {
    hapticsAdapter.impact(settings.haptics, 'light');
    audioAdapter.pause();
    updateSettings({ selectedSound: null, isSoundPlaying: false });
  };

  const handleSelectSound = (soundId) => {
    hapticsAdapter.impact(settings.haptics, 'light');
    const isSame = settings.selectedSound === soundId;
    if (isSame && settings.isSoundPlaying) {
      audioAdapter.pause();
      updateSettings({ isSoundPlaying: false });
    } else {
      const started = audioAdapter.play(soundId, settings.soundVolume);
      updateSettings({ selectedSound: soundId, isSoundPlaying: started });
    }
  };

  const handleTogglePlay = () => {
    if (!settings.selectedSound) return;
    hapticsAdapter.impact(settings.haptics, 'light');
    if (settings.isSoundPlaying) {
      audioAdapter.pause();
      updateSettings({ isSoundPlaying: false });
    } else {
      const started = audioAdapter.play(
        settings.selectedSound,
        settings.soundVolume,
      );
      updateSettings({ isSoundPlaying: started });
    }
  };

  const handleVolumeChange = (nextVol) => {
    audioAdapter.setVolume(nextVol);
    updateSettings({ soundVolume: nextVol });
  };

  return (
    <scroll-view className="screen-scroll" scroll-y>
      <view className="screen-container">
        <text className="screen-title">Sounds</text>

        <view
          className={`sounds-none-pill ${settings.selectedSound === null ? 'sounds-none-pill-active' : ''}`}
          bindtap={handleSelectNone}
        >
          <text className="sounds-none-label">None</text>
          <text className="sounds-none-sub">Disable background music</text>
        </view>

        <view className="sounds-grid">
          {SOUNDS.map((s) => (
            <SoundTile
              key={s.id}
              label={s.label}
              icon={isDark ? s.dark : s.light}
              active={settings.selectedSound === s.id}
              onTap={() => handleSelectSound(s.id)}
            />
          ))}
        </view>

        <VolumeSliderCard
          volume={settings.soundVolume}
          isPlaying={settings.isSoundPlaying}
          disabled={settings.selectedSound === null}
          resolvedTheme={resolvedTheme}
          onTogglePlay={handleTogglePlay}
          onChangeVolume={handleVolumeChange}
        />
      </view>
    </scroll-view>
  );
}
