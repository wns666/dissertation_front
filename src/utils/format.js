export function toPercentNumber(value) {
  if (value == null || Number.isNaN(Number(value))) return 0;
  const n = Number(value);
  if (n <= 1 && n >= 0) return Math.round(n * 100);
  return Math.round(n);
}

export function toDecimal(value) {
  if (value == null || Number.isNaN(Number(value))) return 0;
  const n = Number(value);
  if (n <= 1 && n >= 0) return Number(n.toFixed(2));
  return Number((n / 100).toFixed(2));
}

export function formatDecimal(value, digits = 2) {
  return Number(toDecimal(value)).toFixed(digits);
}

export function avg(values = []) {
  const list = values.filter((item) => Number.isFinite(Number(item))).map(Number);
  if (!list.length) return 0;
  return list.reduce((sum, item) => sum + item, 0) / list.length;
}

export function sum(values = []) {
  return values.filter((item) => Number.isFinite(Number(item))).map(Number).reduce((a, b) => a + b, 0);
}

export function buildWeekLabel(index) {
  return `第${index + 1}周`;
}

export function parseWeekNumber(label = '') {
  const matched = String(label).match(/第(\d+)(?:次评价|周)/);
  return matched ? Number(matched[1]) : 0;
}

export function getOrderedWeekEntries(map = {}) {
  return Object.entries(map || {}).sort((a, b) => parseWeekNumber(a[0]) - parseWeekNumber(b[0]));
}

export function getNonEmptyWeekCount(map = {}) {
  return getOrderedWeekEntries(map).filter(([, value]) => !isEmptyWeekValue(value)).length;
}

export function isEmptyWeekValue(value) {
  if (value == null) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

export function latestNonEmptyEntry(map = {}) {
  const entries = getOrderedWeekEntries(map).filter(([, value]) => !isEmptyWeekValue(value));
  return entries.at(-1) || [buildWeekLabel(0), {}];
}

export function flattenNestedMap(value, prefix = '') {
  const rows = [];
  Object.entries(value || {}).forEach(([key, val]) => {
    const name = prefix ? `${prefix} / ${key}` : key;
    if (val != null && typeof val === 'object' && !Array.isArray(val)) {
      const hasOnlyNumberLeaves = Object.values(val).every((item) => typeof item !== 'object' || item == null ? true : false);
      if (hasOnlyNumberLeaves) {
        Object.entries(val).forEach(([subKey, subVal]) => rows.push({ name: `${key} / ${subKey}`, value: Number(subVal) }));
      } else {
        rows.push(...flattenNestedMap(val, name));
      }
    } else {
      rows.push({ name, value: Number(val) });
    }
  });
  return rows.filter((item) => Number.isFinite(item.value));
}

export function averageOfMap(map = {}) {
  const values = Object.values(map || {}).map((item) => Number(item)).filter((item) => Number.isFinite(item));
  return avg(values);
}

export function extractTextItems(input, parentKey = '') {
  const result = [];
  if (input == null) return result;
  if (typeof input === 'string' || typeof input === 'number' || typeof input === 'boolean') {
    result.push({ key: parentKey, text: String(input) });
    return result;
  }
  if (Array.isArray(input)) {
    input.forEach((item, index) => {
      result.push(...extractTextItems(item, parentKey || `条目${index + 1}`));
    });
    return result;
  }
  Object.entries(input).forEach(([key, value]) => {
    if (value == null) return;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      result.push({ key, text: String(value) });
      return;
    }
    result.push(...extractTextItems(value, key));
  });
  return result;
}

export function uniqueBy(items = [], keyGetter = (item) => item) {
  const seen = new Set();
  return items.filter((item) => {
    const key = keyGetter(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function getTrendText(values = []) {
  const list = values.filter((item) => Number.isFinite(Number(item))).map(Number);
  if (list.length < 2) return '趋势稳定';
  const last = list.at(-1);
  const prev = list.at(-2);
  if (last > prev) return '趋势上升';
  if (last < prev) return '趋势下降';
  return '趋势稳定';
}


export function getAverage(values = []) {
  return avg(values);
}

export function getPeak(values = []) {
  const list = values.filter((item) => Number.isFinite(Number(item))).map(Number);
  if (!list.length) return 0;
  return Math.max(...list);
}
