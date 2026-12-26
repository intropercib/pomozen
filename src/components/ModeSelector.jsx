import './ModeSelector.css';

const MODES = [
  { id: 'focus', label: 'Focus' },
  { id: 'shortBreak', label: 'Short break' },
  { id: 'longBreak', label: 'Long break' },
];

export function ModeSelector({ activeMode, onSelectMode }) {
  return (
    <view className="mode-selector">
      {MODES.map((m) => {
        const isActive = m.id === activeMode;
        return (
          <view
            key={m.id}
            className={`mode-tab ${isActive ? 'mode-tab-active' : ''}`}
            bindtap={() => onSelectMode(m.id)}
          >
            <text
              className={`mode-tab-text ${isActive ? 'mode-tab-text-active' : ''}`}
            >
              {m.label}
            </text>
          </view>
        );
      })}
    </view>
  );
}
