import './FiveWeekHeatmap.css';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function FiveWeekHeatmap({ rows }) {
  return (
    <view className="heatmap-card">
      <view className="heatmap-header-row">
        {DAY_LABELS.map((label, idx) => (
          <text key={idx} className="heatmap-day-label">
            {label}
          </text>
        ))}
      </view>

      {rows.map((row, rIdx) => (
        <view key={rIdx} className="heatmap-row">
          {row.map((cell) => (
            <view
              key={cell.key}
              className={`heatmap-cell heatmap-level-${cell.level}`}
            />
          ))}
        </view>
      ))}
    </view>
  );
}
