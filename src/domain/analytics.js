/**
 * Pure analytics aggregation helpers for Weekly Summary and 5-Week Heatmap.
 */

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function toLocalDateKey(dateInput) {
  const d = new Date(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getMondayOfWeek(referenceDate = new Date(), weekOffset = 0) {
  const d = new Date(referenceDate);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday + weekOffset * 7);
  return d;
}

export function formatWeekRangeLabel(mondayDate) {
  const sunday = new Date(mondayDate);
  sunday.setDate(sunday.getDate() + 6);
  const startMon = MONTHS_SHORT[mondayDate.getMonth()];
  const endMon = MONTHS_SHORT[sunday.getMonth()];
  const startDay = mondayDate.getDate();
  const endDay = sunday.getDate();
  const year = sunday.getFullYear();

  if (startMon === endMon) {
    return `${startMon} ${startDay}–${endDay}, ${year}`;
  }
  return `${startMon} ${startDay} – ${endMon} ${endDay}, ${year}`;
}

export function formatFiveWeekRangeLabel(mondayDate) {
  const start = new Date(mondayDate);
  start.setDate(start.getDate() - 28);
  const sunday = new Date(mondayDate);
  sunday.setDate(sunday.getDate() + 6);
  return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()} – ${MONTHS_SHORT[sunday.getMonth()]} ${sunday.getDate()}`;
}

export function formatFocusedDuration(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  if (clamped > 0 && clamped < 60) return `${clamped}s`;
  const totalMinutes = Math.floor(clamped / 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
}

export function computeWeeklySummary(sessions, mondayDate) {
  const dayKeys = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(mondayDate);
    d.setDate(d.getDate() + i);
    dayKeys.push(toLocalDateKey(d));
  }

  const dailyCounts = [0, 0, 0, 0, 0, 0, 0];
  let totalFocusSeconds = 0;
  let totalSessions = 0;

  for (const s of sessions) {
    if (s.mode !== 'focus' || !s.completedAt) continue;
    const key = toLocalDateKey(s.completedAt);
    const idx = dayKeys.indexOf(key);
    if (idx !== -1) {
      dailyCounts[idx] += 1;
      totalSessions += 1;
      totalFocusSeconds += s.actualDurationSec || s.plannedDurationSec || 0;
    }
  }

  return {
    totalFocusSeconds,
    totalSessions,
    dailyCounts,
  };
}

export function mapCountToIntensity(count) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

/**
 * Returns 5 rows × 7 columns (oldest week first, ending at the Sunday of mondayDate).
 */
export function computeFiveWeekHeatmap(sessions, mondayDate) {
  const countsByKey = new Map();
  for (const s of sessions) {
    if (s.mode !== 'focus' || !s.completedAt) continue;
    const key = toLocalDateKey(s.completedAt);
    countsByKey.set(key, (countsByKey.get(key) || 0) + 1);
  }

  const startMonday = new Date(mondayDate);
  startMonday.setDate(startMonday.getDate() - 28);

  const rows = [];
  for (let w = 0; w < 5; w += 1) {
    const row = [];
    for (let d = 0; d < 7; d += 1) {
      const cellDate = new Date(startMonday);
      cellDate.setDate(cellDate.getDate() + w * 7 + d);
      const key = toLocalDateKey(cellDate);
      const count = countsByKey.get(key) || 0;
      row.push({
        key,
        count,
        level: mapCountToIntensity(count),
      });
    }
    rows.push(row);
  }
  return rows;
}
