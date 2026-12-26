import { useApp } from '../state/AppContext.jsx';
import { GroupedCard, CardDivider } from '../components/GroupedCard.jsx';
import { Switch } from '../components/Switch.jsx';
import { hapticsAdapter } from '../services/hapticsAdapter.js';
import './SettingsScreen.css';

const SOUND_LABELS = {
  rainfall: 'Rainfall',
  forest: 'Forest',
  ocean: 'Ocean',
  cafe: 'Café',
  fireplace: 'Fireplace',
  brownNoise: 'Brown noise',
};

export function SettingsScreen() {
  const { settings, updateSettings, navigate } = useApp();
  const { durations, selectedSound } = settings;

  const focusMin = Math.round(durations.focus / 60);
  const shortMin = Math.round(durations.shortBreak / 60);
  const longMin = Math.round(durations.longBreak / 60);

  return (
    <scroll-view className="screen-scroll" scroll-y>
      <view className="screen-container">
        <text className="screen-title">Settings</text>

        <view className="theme-card">
          <text className="theme-card-label">Appearance</text>
          <view className="theme-pills">
            {['dark', 'light', 'system'].map((option) => {
              const isActive = settings.theme === option;
              const label =
                option === 'dark'
                  ? 'Dark'
                  : option === 'light'
                    ? 'Light'
                    : 'System';
              return (
                <view
                  key={option}
                  className={`theme-pill ${isActive ? 'theme-pill-active' : ''}`}
                  bindtap={() => {
                    hapticsAdapter.impact(settings.haptics, 'light');
                    updateSettings({ theme: option });
                  }}
                >
                  <text
                    className={`theme-pill-text ${isActive ? 'theme-pill-text-active' : ''}`}
                  >
                    {label}
                  </text>
                </view>
              );
            })}
          </view>
        </view>

        <GroupedCard>
          <view
            className="card-row"
            bindtap={() => navigate('timerCustomization')}
          >
            <view className="settings-row-left">
              <text className="card-row-label">Timer</text>
              <text className="settings-row-sub">
                {focusMin} / {shortMin} / {longMin} min
              </text>
            </view>
            <text className="card-row-chevron">›</text>
          </view>
          <CardDivider />
          <view className="card-row" bindtap={() => navigate('ambientSounds')}>
            <view className="settings-row-left">
              <text className="card-row-label">Sounds</text>
              <text className="settings-row-sub">
                {selectedSound ? SOUND_LABELS[selectedSound] : 'None'}
              </text>
            </view>
            <text className="card-row-chevron">›</text>
          </view>
        </GroupedCard>

        <GroupedCard>
          <view className="card-row">
            <text className="card-row-label">Session alerts</text>
            <Switch
              checked={settings.sessionAlerts}
              onChange={(val) => {
                hapticsAdapter.impact(settings.haptics, 'light');
                updateSettings({ sessionAlerts: val });
              }}
            />
          </view>
          <CardDivider />
          <view className="card-row">
            <text className="card-row-label">Haptics</text>
            <Switch
              checked={settings.haptics}
              onChange={(val) => {
                hapticsAdapter.impact(val, 'light');
                updateSettings({ haptics: val });
              }}
            />
          </view>
        </GroupedCard>
      </view>
    </scroll-view>
  );
}
