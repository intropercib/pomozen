import { useApp } from '../state/AppContext.jsx';
import { ModeSelector } from '../components/ModeSelector.jsx';
import { TimerRing } from '../components/TimerRing.jsx';
import { PrimaryButton } from '../components/PrimaryButton.jsx';
import { SecondaryLink } from '../components/SecondaryLink.jsx';
import { formatTime, getTimerPresentation } from '../domain/timerEngine.js';
import settingsIconDark from '../assets/icons/nav-settings-dark-inactive.png';
import settingsIconLight from '../assets/icons/nav-settings-light-inactive.png';
import './TimerScreen.css';

export function TimerScreen({ timer }) {
  const { resolvedTheme, navigate } = useApp();
  const {
    mode,
    status,
    remainingSeconds,
    progress,
    switchMode,
    handlePrimaryAction,
    handleSecondaryAction,
  } = timer;

  const presentation = getTimerPresentation(mode, status);
  const settingsIcon =
    resolvedTheme === 'dark' ? settingsIconDark : settingsIconLight;

  return (
    <view className="timer-screen">
      <view className="timer-top-group">
        <text className="timer-brand">pomozen</text>
        <ModeSelector activeMode={mode} onSelectMode={switchMode} />
      </view>

      <view className="timer-ring-section">
        <TimerRing
          timeText={formatTime(remainingSeconds)}
          statusText={presentation.statusText}
          statusMuted={presentation.statusMuted}
          progress={progress}
        />
      </view>

      <view className="timer-actions-section">
        <PrimaryButton
          label={presentation.primaryLabel}
          onTap={handlePrimaryAction}
        />
        <SecondaryLink
          label={presentation.secondaryLabel}
          onTap={handleSecondaryAction}
        />
      </view>

      <view className="timer-bottom-controls">
        <view
          className="timer-settings-trigger"
          bindtap={() => navigate('settings')}
        >
          <image src={settingsIcon} className="timer-settings-icon" />
        </view>
      </view>
    </view>
  );
}
