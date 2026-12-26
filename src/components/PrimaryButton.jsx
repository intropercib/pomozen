export function PrimaryButton({ label, onTap, variant = 'primary' }) {
  const containerClass =
    variant === 'secondary' ? 'secondary-btn' : 'primary-btn';
  const textClass =
    variant === 'secondary' ? 'secondary-btn-text' : 'primary-btn-text';

  return (
    <view className={containerClass} bindtap={onTap}>
      <text className={textClass}>{label}</text>
    </view>
  );
}
