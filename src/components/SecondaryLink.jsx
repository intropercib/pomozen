export function SecondaryLink({ label, onTap }) {
  return (
    <view className="secondary-link" bindtap={onTap}>
      <text className="secondary-link-text">{label}</text>
    </view>
  );
}
