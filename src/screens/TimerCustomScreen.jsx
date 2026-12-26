import { useState } from '@lynx-js/react';
import { useApp } from '../state/AppContext.jsx';
import { GroupedCard, CardDivider } from '../components/GroupedCard.jsx';
import { Switch } from '../components/Switch.jsx';
import { DurationPickerModal } from '../components/DurationPickerModal.jsx';
import { hapticsAdapter } from '../services/hapticsAdapter.js';
import './TimerCustomScreen.css';

export function TimerCustomScreen() {
  const { settings, updateSettings } = useApp();
  const [activePicker, setActivePicker] = useState(null);

  const focusMin = Math.round(settings.durations.focus / 60);
  const shortMin = Math.round(settings.durations.shortBreak / 60);
  const longMin = Math.round(settings.durations.longBreak / 60);

  return (
    <view className="timer-custom-root">
      <scroll-view className="screen-scroll" scroll-y>
        <view className="screen-container">
          <text className="screen-title">Timer</text>

          <GroupedCard>
            <view className="card-row" bindtap={() => setActivePicker('focus')}>
              <text className="card-row-label">Focus</text>
              <view className="card-row-right">
                <text className="card-row-value-lg">{focusMin} min</text>
                <text className="card-row-chevron">›</text>
              </view>
            </view>
            <CardDivider />
            <view
              className="card-row"
              bindtap={() => setActivePicker('shortBreak')}
            >
              <text className="card-row-label">Short break</text>
              <view className="card-row-right">
                <text className="card-row-value-lg">{shortMin} min</text>
                <text className="card-row-chevron">›</text>
              </view>
            </view>
            <CardDivider />
            <view
              className="card-row"
              bindtap={() => setActivePicker('longBreak')}
            >
              <text className="card-row-label">Long break</text>
              <view className="card-row-right">
                <text className="card-row-value-lg">{longMin} min</text>
                <text className="card-row-chevron">›</text>
              </view>
            </view>
          </GroupedCard>

          <GroupedCard>
            <view
              className="card-row-compact"
              bindtap={() => setActivePicker('longBreakEvery')}
            >
              <text className="card-row-label">Long break every</text>
              <view className="card-row-right">
                <text className="card-row-value">
                  {settings.longBreakEvery} sessions
                </text>
                <text className="card-row-chevron">›</text>
              </view>
            </view>
            <CardDivider />
            <view className="card-row-compact">
              <text className="card-row-label">Auto-start breaks</text>
              <Switch
                checked={settings.autoStartBreaks}
                onChange={(val) => {
                  hapticsAdapter.impact(settings.haptics, 'light');
                  updateSettings({ autoStartBreaks: val });
                }}
              />
            </view>
            <CardDivider />
            <view className="card-row-compact">
              <text className="card-row-label">Auto-start focus</text>
              <Switch
                checked={settings.autoStartFocus}
                onChange={(val) => {
                  hapticsAdapter.impact(settings.haptics, 'light');
                  updateSettings({ autoStartFocus: val });
                }}
              />
            </view>
          </GroupedCard>
        </view>
      </scroll-view>

      {activePicker === 'focus' && (
        <DurationPickerModal
          title="Focus duration"
          value={focusMin}
          unit="min"
          min={1}
          max={90}
          step={5}
          presets={[1, 15, 25, 35, 50]}
          onConfirm={(v) => {
            updateSettings({ durations: { focus: v * 60 } });
            setActivePicker(null);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}

      {activePicker === 'shortBreak' && (
        <DurationPickerModal
          title="Short break duration"
          value={shortMin}
          unit="min"
          min={1}
          max={30}
          step={1}
          presets={[1, 3, 5, 10, 15]}
          onConfirm={(v) => {
            updateSettings({ durations: { shortBreak: v * 60 } });
            setActivePicker(null);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}

      {activePicker === 'longBreak' && (
        <DurationPickerModal
          title="Long break duration"
          value={longMin}
          unit="min"
          min={5}
          max={60}
          step={5}
          presets={[10, 15, 20, 30]}
          onConfirm={(v) => {
            updateSettings({ durations: { longBreak: v * 60 } });
            setActivePicker(null);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}

      {activePicker === 'longBreakEvery' && (
        <DurationPickerModal
          title="Long break every"
          value={settings.longBreakEvery}
          unit="sessions"
          min={2}
          max={8}
          step={1}
          presets={[2, 3, 4, 6]}
          onConfirm={(v) => {
            updateSettings({ longBreakEvery: v });
            setActivePicker(null);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}
    </view>
  );
}
