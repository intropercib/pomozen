import './SoundTile.css';

export function SoundTile({ label, icon, active, onTap }) {
  return (
    <view
      className={`sound-tile ${active ? 'sound-tile-active' : ''}`}
      bindtap={onTap}
    >
      <image src={icon} className="sound-tile-icon" />
      <text className="sound-tile-label">{label}</text>
    </view>
  );
}
