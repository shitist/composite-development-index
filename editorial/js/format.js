// Formatting and escaping helpers. Pure functions, no DOM.

export function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const formatter = (decimals) =>
  new Intl.NumberFormat("zh-CN", { maximumFractionDigits: decimals, minimumFractionDigits: 0 });

/** CDI-style score, always two decimals. */
export function score(value) {
  return typeof value === "number" ? value.toFixed(2) : "—";
}

/** Raw indicator value with the indicator's own precision. */
export function num(value, decimals = 2) {
  return typeof value === "number" ? formatter(decimals).format(value) : "—";
}

export function int(value) {
  return typeof value === "number" ? formatter(0).format(Math.round(value)) : "—";
}

/** Signed delta using a true minus sign, which the numeral font covers. */
export function signed(value, decimals = 2) {
  if (typeof value !== "number") return "—";
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return sign + Math.abs(value).toFixed(decimals);
}

export function share(value, decimals = 0) {
  return typeof value === "number" ? `${(value * 100).toFixed(decimals)}%` : "—";
}

export function clamp100(value) {
  return Math.max(0, Math.min(100, Number(value) || 0));
}
