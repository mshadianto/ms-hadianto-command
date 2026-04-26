// ============================================================
// UTILITY HELPERS
// ============================================================

export function fadeColor(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function formatNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'k';
  return String(n);
}

export function formatCost(c) {
  return '$' + c.toFixed(2);
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function genSpark(seed = 1, points = 24) {
  const arr = [];
  let v = 0.5;
  for (let i = 0; i < points; i++) {
    v += (Math.sin(i * 0.5 + seed) + Math.random() - 0.5) * 0.15;
    v = clamp(v, 0.05, 0.95);
    arr.push(v);
  }
  return arr;
}

export function nowTimestamp() {
  const d = new Date();
  return `[${d.toTimeString().slice(0, 8)}]`;
}
