// Distribution statistics shared by every view: global context for each metric.
// Pure functions over the calculated dataset.

export const DIMENSION_KEYS = ["economy", "knowledge", "health", "infrastructure"];

export function median(sorted) {
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function quantile(sorted, q) {
  if (!sorted.length) return null;
  const position = (sorted.length - 1) * q;
  const low = Math.floor(position);
  const high = Math.ceil(position);
  return low === high ? sorted[low] : sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}

/**
 * For each metric (total + four dimensions) collect the countries that have a
 * value, then derive range, quartiles and a rank lookup.
 */
export function buildStats(dataset) {
  const pools = {
    total: new Map(),
    economy: new Map(),
    knowledge: new Map(),
    health: new Map(),
    infrastructure: new Map()
  };

  for (const country of dataset) {
    const { result } = country;
    if (result.eligible) pools.total.set(country.code, result.total);
    for (const key of DIMENSION_KEYS) {
      const value = result.availableDimensions?.[key];
      if (typeof value === "number") pools[key].set(country.code, value);
    }
  }

  const stats = {};
  for (const [key, pool] of Object.entries(pools)) {
    const entries = [...pool.entries()];
    const ascending = entries.map(([, value]) => value).sort((a, b) => a - b);
    const descending = [...entries].sort((a, b) => b[1] - a[1]);
    stats[key] = {
      key,
      count: entries.length,
      values: ascending,
      min: ascending[0] ?? null,
      max: ascending.at(-1) ?? null,
      median: median(ascending),
      q1: quantile(ascending, 0.25),
      q3: quantile(ascending, 0.75),
      valueByCode: pool,
      rankByCode: new Map(descending.map(([code], index) => [code, index + 1]))
    };
  }
  return stats;
}

/** Share of countries scoring strictly below `value`. */
export function percentileOf(stat, value) {
  if (!stat || typeof value !== "number" || !stat.count) return null;
  let below = 0;
  for (const candidate of stat.values) {
    if (candidate >= value) break;
    below += 1;
  }
  return below / stat.count;
}

export function histogram(stat, binSize = 5) {
  const bins = [];
  for (let from = 0; from < 100; from += binSize) bins.push({ from, to: from + binSize, count: 0 });
  for (const value of stat?.values ?? []) {
    const index = Math.min(bins.length - 1, Math.max(0, Math.floor(value / binSize)));
    bins[index].count += 1;
  }
  return bins;
}
