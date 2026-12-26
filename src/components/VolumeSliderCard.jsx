import { useRef } from '@lynx-js/react';
import pauseDark from '../assets/icons/sound-pause.png';
import pauseLight from '../assets/icons/sound-pause-light.png';
import './VolumeSliderCard.css';

export function VolumeSliderCard({
  volume,
  isPlaying,
  disabled,
  resolvedTheme,
  onTogglePlay,
  onChangeVolume,
}) {
  const icon = resolvedTheme === 'dark' ? pauseDark : pauseLight;
  const trackBoundsRef = useRef({ left: 44, width: 272 });

  const updateFromTouch = (e) => {
    const touch = e?.touches?.[0] || e?.changedTouches?.[0] || e?.detail;
    const clientX = touch?.clientX ?? touch?.pageX ?? touch?.x;
    if (typeof clientX !== 'number') return;

    const applyRatio = (left, width) => {
      if (!width || width <= 0) return;
      const pct = Math.round(
        Math.max(0, Math.min(1, (clientX - left) / width)) * 100,
      );
      onChangeVolume(pct);
    };

    try {
      if (typeof lynx !== 'undefined' && lynx?.createSelectorQuery) {
        lynx
          .createSelectorQuery()
          .select('#volume-track')
          .boundingClientRect((rect) => {
            if (rect && rect.width > 0) {
              trackBoundsRef.current = { left: rect.left, width: rect.width };
              applyRatio(rect.left, rect.width);
            } else {
              applyRatio(
                trackBoundsRef.current.left,
                trackBoundsRef.current.width,
              );
            }
          })
          .exec();
        return;
      }
    } catch {
      // Fallback to cached bounds
    }
    applyRatio(trackBoundsRef.current.left, trackBoundsRef.current.width);
  };

  const clampedVol = Math.max(0, Math.min(100, volume));

  return (
    <view className="volume-card">
      <view className="volume-header">
        <text className="volume-title">Volume</text>
        <view className="volume-controls-right">
          <text className="volume-percent">{clampedVol}%</text>
          <view
            className="volume-play-btn"
            bindtap={disabled ? undefined : onTogglePlay}
          >
            {isPlaying && !disabled ? (
              <image src={icon} className="volume-play-icon" />
            ) : (
              <text className="volume-play-glyph">▶</text>
            )}
          </view>
        </view>
      </view>

      <view
        id="volume-track"
        className="volume-slider-hit"
        bindtap={updateFromTouch}
        bindtouchstart={updateFromTouch}
        bindtouchmove={updateFromTouch}
      >
        <view className="volume-track-bg">
          <view
            className="volume-track-fill"
            style={{ width: `${clampedVol}%` }}
          />
        </view>
        <view className="volume-thumb" style={{ left: `${clampedVol}%` }} />
      </view>
    </view>
  );
}
