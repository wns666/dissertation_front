import { toDecimal, toPercentNumber } from './format';

export const GRADE_LEVELS = [
  { key: '优', min: 0.75, color: '#7add85', bg: 'rgba(122,221,133,.15)' },
  { key: '良', min: 0.6, color: '#4c79ff', bg: 'rgba(76,121,255,.14)' },
  { key: '中', min: 0.4, color: '#f2df00', bg: 'rgba(242,223,0,.18)' },
  { key: '差', min: 0, color: '#f39e90', bg: 'rgba(243,158,144,.18)' }
];

export function getGradeMeta(rawValue) {
  const value = toDecimal(rawValue);
  const percent = toPercentNumber(rawValue);
  const meta = GRADE_LEVELS.find((item) => value >= item.min) || GRADE_LEVELS.at(-1);
  return { ...meta, value, percent };
}

export function colorByValue(rawValue) {
  return getGradeMeta(rawValue).color;
}

export function bgByValue(rawValue) {
  return getGradeMeta(rawValue).bg;
}
