import { useMemo, useState } from '@lynx-js/react';
import { useApp } from '../state/AppContext.jsx';
import { WeeklyBarChart } from '../components/WeeklyBarChart.jsx';
import { FiveWeekHeatmap } from '../components/FiveWeekHeatmap.jsx';
import {
  computeFiveWeekHeatmap,
  computeWeeklySummary,
  formatFiveWeekRangeLabel,
  formatFocusedDuration,
  formatWeekRangeLabel,
  getMondayOfWeek,
} from '../domain/analytics.js';
import './InsightsScreen.css';

export function InsightsScreen() {
  const { sessions } = useApp();
  const [weekOffset, setWeekOffset] = useState(0);

  const mondayDate = useMemo(
    () => getMondayOfWeek(new Date(), weekOffset),
    [weekOffset],
  );

  const summary = useMemo(
    () => computeWeeklySummary(sessions, mondayDate),
    [sessions, mondayDate],
  );

  const heatmapRows = useMemo(
    () => computeFiveWeekHeatmap(sessions, mondayDate),
    [sessions, mondayDate],
  );

  return (
    <scroll-view className="screen-scroll" scroll-y>
      <view className="screen-container">
        <text className="screen-title">Insights</text>

        <view className="week-selector">
          <view
            className="week-nav-btn"
            bindtap={() => setWeekOffset((w) => w - 1)}
          >
            <text className="week-nav-arrow">‹</text>
          </view>
          <text className="week-nav-label">
            {formatWeekRangeLabel(mondayDate)}
          </text>
          <view
            className="week-nav-btn"
            bindtap={() => setWeekOffset((w) => Math.min(0, w + 1))}
          >
            <text className="week-nav-arrow">›</text>
          </view>
        </view>

        <view className="insights-kpi-row">
          <view className="insights-kpi-left">
            <text className="insights-kpi-value">
              {formatFocusedDuration(summary.totalFocusSeconds)}
            </text>
            <text className="insights-kpi-label">Focused</text>
          </view>

          <view className="insights-kpi-right">
            <text className="insights-kpi-value">{summary.totalSessions}</text>
            <text className="insights-kpi-label">Sessions</text>
          </view>
        </view>

        <WeeklyBarChart dailyCounts={summary.dailyCounts} />

        <text className="insights-section-title">
          {formatFiveWeekRangeLabel(mondayDate)}
        </text>
        <FiveWeekHeatmap rows={heatmapRows} />
      </view>
    </scroll-view>
  );
}
