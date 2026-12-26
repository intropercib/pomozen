import './WeeklyBarChart.css';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MAX_BAR_HEIGHT = 112;

export function WeeklyBarChart({ dailyCounts }) {
  const maxCount = Math.max(1, ...dailyCounts);

  return (
    <view className="weekly-bars-card">
      {dailyCounts.map((count, idx) => {
        const barHeight =
          count === 0
            ? 3
            : Math.max(14, Math.round((count / maxCount) * MAX_BAR_HEIGHT));
        const isPeak = count > 0 && count === maxCount;

        return (
          <view key={idx} className="weekly-bar-col">
            <view
              className={`weekly-bar-rect ${isPeak ? 'weekly-bar-rect-peak' : ''}`}
              style={{ height: `${barHeight}px` }}
            />
            <text className="weekly-bar-label">{DAY_LABELS[idx]}</text>
          </view>
        );
      })}
    </view>
  );
}
