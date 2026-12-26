import './styles/tokens.css';
import './styles/global.css';
import { AppProvider, useApp } from './state/AppContext.jsx';
import { useTimer } from './state/useTimer.js';
import { BottomNav } from './components/BottomNav.jsx';
import { TimerScreen } from './screens/TimerScreen.jsx';
import { InsightsScreen } from './screens/InsightsScreen.jsx';
import { SettingsScreen } from './screens/SettingsScreen.jsx';
import { TimerCustomScreen } from './screens/TimerCustomScreen.jsx';
import { AmbientSoundsScreen } from './screens/AmbientSoundsScreen.jsx';

function getActiveBottomTab(screen) {
  if (screen === 'insights') return 'insights';
  if (
    screen === 'settings' ||
    screen === 'timerCustomization' ||
    screen === 'ambientSounds'
  ) {
    return 'settings';
  }
  return 'timer';
}

function PomozenShell() {
  const { activeScreen, resolvedTheme, navigate } = useApp();
  const timer = useTimer();

  const themeClass = resolvedTheme === 'light' ? 'theme-light' : 'theme-dark';
  const rootBg = resolvedTheme === 'light' ? '#fff8f5' : '#191b27';
  const showBottomNav = activeScreen !== 'timer';

  return (
    <view
      className={`app-root ${themeClass}`}
      style={{ backgroundColor: rootBg }}
    >
      {activeScreen === 'timer' && <TimerScreen timer={timer} />}
      {activeScreen === 'insights' && <InsightsScreen />}
      {activeScreen === 'settings' && <SettingsScreen />}
      {activeScreen === 'timerCustomization' && <TimerCustomScreen />}
      {activeScreen === 'ambientSounds' && (
        <AmbientSoundsScreen isTimerRunning={timer.status === 'running'} />
      )}

      {showBottomNav && (
        <BottomNav
          activeTab={getActiveBottomTab(activeScreen)}
          resolvedTheme={resolvedTheme}
          onNavigate={navigate}
        />
      )}
    </view>
  );
}

export function App() {
  return (
    <AppProvider>
      <PomozenShell />
    </AppProvider>
  );
}
