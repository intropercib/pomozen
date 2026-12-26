import { useState } from '@lynx-js/react';
import { PrimaryButton } from './PrimaryButton.jsx';
import { SecondaryLink } from './SecondaryLink.jsx';
import './DurationPickerModal.css';

export function DurationPickerModal({
  title,
  value,
  unit,
  min = 1,
  max = 90,
  step = 1,
  presets = [],
  onConfirm,
  onClose,
}) {
  const [draft, setDraft] = useState(value);

  const decrement = () => setDraft((v) => Math.max(min, v - step));
  const increment = () => setDraft((v) => Math.min(max, v + step));

  return (
    <view className="picker-backdrop" bindtap={onClose}>
      <view className="picker-sheet" catchtap={() => {}}>
        <text className="picker-title">{title}</text>

        <view className="picker-stepper">
          <view className="picker-step-btn" bindtap={decrement}>
            <text className="picker-step-btn-text">−</text>
          </view>
          <text className="picker-value">
            {draft} {unit}
          </text>
          <view className="picker-step-btn" bindtap={increment}>
            <text className="picker-step-btn-text">+</text>
          </view>
        </view>

        {presets.length > 0 && (
          <view className="picker-presets">
            {presets.map((p) => {
              const isSelected = p === draft;
              return (
                <view
                  key={p}
                  className={`picker-preset-chip ${isSelected ? 'picker-preset-chip-active' : ''}`}
                  bindtap={() => setDraft(p)}
                >
                  <text
                    className={`picker-preset-text ${isSelected ? 'picker-preset-text-active' : ''}`}
                  >
                    {p} {unit}
                  </text>
                </view>
              );
            })}
          </view>
        )}

        <PrimaryButton label="Done" onTap={() => onConfirm(draft)} />
        <SecondaryLink label="Cancel" onTap={onClose} />
      </view>
    </view>
  );
}
