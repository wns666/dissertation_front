export function weightedPredict(values) {
  if (!values.length) return 0;
  if (values.length === 1) return values[0];
  if (values.length === 2) return Math.round(values[0] * 0.4 + values[1] * 0.6);

  const last3 = values.slice(-3);
  const result = last3[0] * 0.2 + last3[1] * 0.3 + last3[2] * 0.5;
  return Math.max(0, Math.min(100, Math.round(result)));
}
