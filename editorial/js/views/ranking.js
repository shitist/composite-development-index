// Ranking view: the distribution first, then the list. Selecting a row moves the
// highlight on the histogram, so the reader always sees where a country sits.

import { PREVIOUS_EDITION } from "../../../js/previous-edition.js";
import { esc, score } from "../format.js";
import { t } from "../i18n.js";
import { histogram } from "../stats.js";
import { histogramSvg } from "../charts.js";
import {
  DIMENSION_TONES,
  countryName,
  dimensionEntries,
  dimensionName,
  regionName,
  sortLocale
} from "../labels.js";
import { takeaway, track } from "./parts.js";

export function rankingPool(dataset, metric) {
  if (metric === "total") {
    return dataset.filter((country) => country.result.eligible).sort((a, b) => a.rank - b.rank);
  }
  return dataset
    .filter((country) => typeof country.result.availableDimensions?.[metric] === "number")
    .sort((a, b) => b.result.availableDimensions[metric] - a.result.availableDimensions[metric]);
}

function metricLabel(metric) {
  if (metric === "total") return t("cdiTotal");
  const meta = dimensionEntries.find(([key]) => key === metric)?.[1];
  return meta ? dimensionName(meta, true) : metric;
}

function readMetric(country, metric) {
  return metric === "total" ? country.result.total : (country.result.availableDimensions?.[metric] ?? null);
}

function deltaCell(country, metric) {
  if (metric !== "total") return `<span class="rankrow__delta"></span>`;
  const previous = PREVIOUS_EDITION.results[country.code];
  if (!previous) return `<span class="rankrow__delta">—</span>`;
  const delta = previous.rank - country.rank;
  if (delta === 0) return `<span class="rankrow__delta">0</span>`;
  const tone = delta > 0 ? " rankrow__delta--up" : " rankrow__delta--down";
  return `<span class="rankrow__delta${tone}">${delta > 0 ? "▲" : "▼"}${Math.abs(delta)}</span>`;
}

export function renderRanking({ dataset, ranked, stats, state, selected }) {
  const metric = state.rankingSort;
  const stat = stats[metric];
  const pool = rankingPool(dataset, metric);
  const rows = state.rankingRegion === "all" ? pool : pool.filter((country) => country.regionKey === state.rankingRegion);
  const selectedValue = readMetric(selected, metric);
  const selectedRank = metric === "total" ? selected.rank : (stat.rankByCode.get(selected.code) ?? null);
  const excluded = dataset.length - pool.length;

  const regions = [...new Set(dataset.map((country) => country.regionKey))].sort((a, b) =>
    regionName(a).localeCompare(regionName(b), sortLocale())
  );
  const bins = histogram(stat, 5);
  const peak = Math.max(1, ...bins.map((bin) => bin.count));

  const metricKeys = ["total", ...dimensionEntries.map(([key]) => key)];
  const sortOptions = metricKeys
    .map(
      (key) => `<option value="${key}"${key === metric ? " selected" : ""}>${esc(metricLabel(key))}</option>`
    )
    .join("");
  const regionOptions = [
    `<option value="all"${state.rankingRegion === "all" ? " selected" : ""}>${esc(t("allRegions"))}</option>`,
    ...regions.map(
      (key) => `<option value="${esc(key)}"${key === state.rankingRegion ? " selected" : ""}>${esc(regionName(key))}</option>`
    )
  ].join("");

  const list = rows
    .map((country) => {
      const value = readMetric(country, metric);
      const rank = metric === "total" ? country.rank : stat.rankByCode.get(country.code);
      const isSelected = country.code === selected.code;
      return `
        <div class="rankrow${isSelected ? " rankrow--selected" : ""}" data-row="${esc(country.code)}">
          <span class="rankrow__rank">${rank}</span>
          <span class="rankrow__name"><a href="#country/${esc(country.code)}" data-select="${esc(country.code)}">${esc(countryName(country))}</a><small>${esc(regionName(country.regionKey))}</small></span>
          <span class="rankrow__score">${score(value)}</span>
          <span class="rankrow__track">${track({
            value,
            thin: true,
            plain: true,
            tone: metric === "total" ? "" : DIMENSION_TONES[metric],
            label: `${countryName(country)} ${score(value)}`
          })}</span>
          ${deltaCell(country, metric)}
        </div>`;
    })
    .join("");

  const caption =
    typeof selectedValue === "number"
      ? t("histCaption", {
          median: score(stat.median),
          peak,
          name: countryName(selected),
          value: score(selectedValue),
          rank: selectedRank
        })
      : t("histCaptionNoData", { median: score(stat.median), peak, name: countryName(selected) });

  return `
  <header class="lede">
    <p class="kicker">${esc(t("ranking"))}</p>
    <h1 class="lede__title">${esc(t("rankingTitle"))}</h1>
    ${takeaway(t("rankingFinding", { count: stat.count, median: score(stat.median) }))}
  </header>

  <div class="controls">
    <label>${esc(t("sortBy"))}<select data-control="sort">${sortOptions}</select></label>
    <label>${esc(t("region"))}<select data-control="region">${regionOptions}</select></label>
  </div>

  <section class="hist">
    ${histogramSvg(bins, {
      highlight: typeof selectedValue === "number" ? selectedValue : null,
      label: t("histLabel", { metric: metricLabel(metric), count: stat.count })
    })}
    <p class="hist__caption">${esc(caption)}</p>
  </section>

  <div class="ranklist">
    <div class="rankrow rankrow--head">
      <span class="rankrow__rank">${esc(t("position"))}</span>
      <span class="rankrow__name">${esc(t("country"))}</span>
      <span class="rankrow__score">${esc(t("scoreColumn"))}</span>
      <span class="rankrow__track" aria-hidden="true"></span>
      <span class="rankrow__delta">${esc(t("sinceEditionColumn", { year: PREVIOUS_EDITION.year }))}</span>
    </div>
    ${list}
    <p class="ranklist__note">${esc(
      metric === "total"
        ? t("rankingNoteTotal", { count: excluded })
        : t("rankingNoteDimension", { count: pool.length })
    )}</p>
  </div>`;
}
