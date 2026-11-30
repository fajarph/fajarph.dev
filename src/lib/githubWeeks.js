/**
 * Group daily contributions into GitHub-style week columns.
 * Weeks start on Sunday and every column has exactly 7 cells.
 * Missing days become null so the heatmap grid stays aligned.
 */
export function toWeeks(days) {
  const byDate = new Map();
  for (const day of days) {
    if (!day || !day.date) continue;
    byDate.set(day.date, day);
  }
  if (byDate.size === 0) return [];

  const parse = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  };

  const sorted = [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  const start = parse(sorted[0].date);
  const end = parse(sorted[sorted.length - 1].date);

  // Pad back to the Sunday that opens the first visible column.
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const weeks = [];
  let week = [];

  while (start <= end) {
    const iso = start.toISOString().slice(0, 10);
    const day = byDate.get(iso);
    week.push(day ? { date: day.date, count: day.count || 0, level: day.level || 0 } : null);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
    start.setUTCDate(start.getUTCDate() + 1);
  }

  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  return weeks;
}

export function countDays(weeks) {
  return weeks.reduce((total, week) => total + week.filter(Boolean).length, 0);
}
