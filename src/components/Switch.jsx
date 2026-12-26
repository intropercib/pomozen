export function Switch({ checked, onChange }) {
  return (
    <view
      className={`switch-track ${checked ? 'switch-track-on' : 'switch-track-off'}`}
      bindtap={() => onChange(!checked)}
    >
      <view
        className={`switch-thumb ${checked ? 'switch-thumb-on' : 'switch-thumb-off'}`}
      />
    </view>
  );
}
