import './TimerRing.css';

export function TimerRing({ timeText, statusText, statusMuted, progress }) {
  const clamped = Math.max(0, Math.min(1, progress));
  const deg = clamped * 360;

  // CSS dual half-circle rotation:
  // 0..180 deg fills right half; 180..360 deg fills left half
  const rightDeg = Math.min(deg, 180) - 135;
  const leftDeg = Math.max(0, deg - 180) - 135;

  return (
    <view className="timer-ring-wrapper">
      <view className="timer-well" />
      <view className="timer-track" />

      <view className="timer-progress-container">
        <view className="timer-half-clip timer-half-clip-right">
          <view
            className="timer-half-circle timer-half-right"
            style={{
              transform: `rotate(${rightDeg}deg)`,
              opacity: deg > 0 ? 1 : 0,
            }}
          />
        </view>
        <view className="timer-half-clip timer-half-clip-left">
          <view
            className="timer-half-circle timer-half-left"
            style={{
              transform: `rotate(${leftDeg}deg)`,
              opacity: deg > 180 ? 1 : 0,
            }}
          />
        </view>
      </view>

      <view className="timer-inner-mask">
        <text className="timer-digits">{timeText}</text>
        <text
          className={`timer-status ${statusMuted ? 'timer-status-muted' : ''}`}
        >
          {statusText}
        </text>
      </view>
    </view>
  );
}
