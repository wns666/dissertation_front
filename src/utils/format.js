export function toPercentNumber(value) {
  if (value == null || Number.isNaN(Number(value))) return 0;
  const n = Number(value);
  if (n <= 1 && n >= 0) return Math.round(n * 100);
  return Math.round(n);
}

export function getAverage(values) {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, item) => sum + item, 0) / values.length);
}

export function getPeak(values) {
  return values.length ? Math.max(...values) : 0;
}

export function getTrendText(values) {
  if (values.length < 2) return '趋势: 稳定';
  const last = values[values.length - 1];
  const prev = values[values.length - 2];
  if (last > prev) return '趋势: 上升中 ↑';
  if (last < prev) return '趋势: 下降中 ↓';
  return '趋势: 稳定 →';
}

export function buildWeekLabel(index) {
  return `第${index + 1}周`;
}

export function parseWeekNumber(label = '') {
  const matched = String(label).match(/第(\d+)(?:次评价|周)/);
  return matched ? Number(matched[1]) : 0;
}

export function getOrderedWeekEntries(map = {}) {
  return Object.entries(map).sort((a, b) => parseWeekNumber(a[0]) - parseWeekNumber(b[0]));
}

export function getNonEmptyWeekCount(map = {}) {
  return getOrderedWeekEntries(map).filter(([, value]) => {
    if (!value) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  }).length;
}
