// Small SVG chart builders. Pure string output so views stay testable in Node.

import { esc } from "./format.js";

/**
 * Distribution of one metric across countries, with the selected country's
 * bin highlighted. The bin alone carries the meaning, so no extra marker.
 */
export function histogramSvg(bins, { highlight = null, label = "" } = {}) {
  const width = 760;
  const height = 172;
  const padLeft = 6;
  const padRight = 6;
  const padTop = 12;
  const padBottom = 26;
  const innerWidth = width - padLeft - padRight;
  const innerHeight = height - padTop - padBottom;
  const peak = Math.max(1, ...bins.map((bin) => bin.count));
  const slot = innerWidth / bins.length;
  const baseline = padTop + innerHeight;

  const bars = bins
    .map((bin, index) => {
      const barHeight = (bin.count / peak) * innerHeight;
      const x = padLeft + index * slot;
      const isHot =
        highlight !== null &&
        highlight >= bin.from &&
        (highlight < bin.to || (index === bins.length - 1 && highlight <= bin.to));
      return `<rect class="bar${isHot ? " bar--hot" : ""}" x="${x.toFixed(1)}" y="${(baseline - barHeight).toFixed(1)}" width="${Math.max(1, slot - 2).toFixed(1)}" height="${barHeight.toFixed(1)}" style="--i:${index}" />`;
    })
    .join("");

  const ticks = [0, 25, 50, 75, 100]
    .map((tick) => {
      const x = padLeft + (tick / 100) * innerWidth;
      const anchor = tick === 0 ? "start" : tick === 100 ? "end" : "middle";
      return `<line class="axis" x1="${x.toFixed(1)}" y1="${baseline}" x2="${x.toFixed(1)}" y2="${baseline + 4}" /><text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="${anchor}">${tick}</text>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="${esc(label)}">${bars}${ticks}</svg>`;
}
