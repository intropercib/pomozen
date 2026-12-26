import navTimerDarkInactive from '../assets/icons/nav-timer-dark-inactive.png';
import navTimerLightInactive from '../assets/icons/nav-timer-light-inactive.png';
import navInsightsDarkActive from '../assets/icons/nav-insights-dark-active.png';
import navInsightsDarkInactive from '../assets/icons/nav-insights-dark-inactive.png';
import navInsightsLightActive from '../assets/icons/nav-insights-light-active.png';
import navInsightsLightInactive from '../assets/icons/nav-insights-light-inactive.png';
import navSettingsDarkActive from '../assets/icons/nav-settings-dark-active.png';
import navSettingsDarkInactive from '../assets/icons/nav-settings-dark-inactive.png';
import navSettingsLightActive from '../assets/icons/nav-settings-light-active.png';
import navSettingsLightInactive from '../assets/icons/nav-settings-light-inactive.png';

export function BottomNav({ activeTab, resolvedTheme, onNavigate }) {
  const isDark = resolvedTheme === 'dark';

  const timerIcon = isDark ? navTimerDarkInactive : navTimerLightInactive;
  const insightsIcon =
    activeTab === 'insights'
      ? isDark
        ? navInsightsDarkActive
        : navInsightsLightActive
      : isDark
        ? navInsightsDarkInactive
        : navInsightsLightInactive;
  const settingsIcon =
    activeTab === 'settings'
      ? isDark
        ? navSettingsDarkActive
        : navSettingsLightActive
      : isDark
        ? navSettingsDarkInactive
        : navSettingsLightInactive;

  return (
    <view className="bottom-nav">
      <view className="bottom-nav-tab" bindtap={() => onNavigate('timer')}>
        <image src={timerIcon} className="bottom-nav-icon" />
        <text
          className={`bottom-nav-label ${activeTab === 'timer' ? 'bottom-nav-label-active' : ''}`}
        >
          Timer
        </text>
      </view>

      <view className="bottom-nav-tab" bindtap={() => onNavigate('insights')}>
        <image src={insightsIcon} className="bottom-nav-icon" />
        <text
          className={`bottom-nav-label ${activeTab === 'insights' ? 'bottom-nav-label-active' : ''}`}
        >
          Insights
        </text>
      </view>

      <view className="bottom-nav-tab" bindtap={() => onNavigate('settings')}>
        <image src={settingsIcon} className="bottom-nav-icon" />
        <text
          className={`bottom-nav-label ${activeTab === 'settings' ? 'bottom-nav-label-active' : ''}`}
        >
          Settings
        </text>
      </view>
    </view>
  );
}
