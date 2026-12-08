// Markup fragments shared by several views.

import { esc, clamp100 } from "../format.js";
import { t } from "../i18n.js";

/** Searchable country combobox; behaviour is wired in main.js. */
export function picker(id, { label, placeholder, value = "" }) {
  return `
    <div class="picker" data-picker>
      <label class="picker__label" for="${id}">${esc(label)}</label>
      <div class="picker__control">
        <input id="${id}" class="picker__input" type="text" role="combobox" aria-expanded="false" aria-controls="${id}-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" value="${esc(value)}" placeholder="${esc(placeholder)}" data-picker-input />
        <button class="picker__toggle" type="button" data-picker-toggle aria-label="${esc(t("expandList"))}">▾</button>
      </div>
      <ul class="picker__list" id="${id}-list" role="listbox" hidden data-picker-list></ul>
    </div>`;
}

/**
 * A 0–100 bar. With `stat` it also carries the worldwide median as a tick.
 * `plain` drops that mark, for lists where it would only add noise.
 */
export function track({ value, stat = null, tone = "", hatched = false, thin = false, plain = false, label = "" }) {
  const hasValue = typeof value === "number";
  const style = [
    `--value:${clamp100(value)}`,
    plain ? "" : `--median:${clamp100(stat?.median ?? 50)}`,
    tone ? `--tone:${tone}` : ""
  ]
    .filter(Boolean)
    .join(";");
  const context = plain ? "" : '<span class="track__median"></span>';
  const fill = hasValue
    ? `<span class="track__fill${hatched ? " track__fill--hatched" : ""}"></span>`
    : "";
  const classes = ["track", thin ? "track--thin" : "", plain ? "track--plain" : ""].filter(Boolean).join(" ");
  return `<div class="${classes}" style="${style}" role="img" aria-label="${esc(label)}">${context}${fill}</div>`;
}

export function trackLegend() {
  return `
    <div class="legend">
      <span><i class="swatch swatch--tick"></i>${esc(t("legendMedian"))}</span>
      <span><i class="swatch swatch--hatch"></i>${esc(t("legendHatch"))}</span>
    </div>`;
}

export function statusBadge(status, text, note = "") {
  const kind = status === "observed" ? "" : status === "missing" || status === "invalid" ? " badge--miss" : " badge--warn";
  const title = note ? ` title="${esc(note)}"` : "";
  return `<span class="badge${kind}"${title}>${esc(text)}</span>`;
}

/** One-sentence finding under the standfirst, so the page leads with the takeaway. */
export function takeaway(html) {
  return `<p class="lede__takeaway">${html}</p>`;
}
