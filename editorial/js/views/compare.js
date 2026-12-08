// Compare view: two to four countries, side by side.
// Dots show where each country sits on every metric; the table carries the raw inputs.

import { esc, score, num, clamp100 } from "../format.js";
import { t } from "../i18n.js";
import {
  DIMENSION_TONES,
  countryName,
  dimensionEntries,
  dimensionName,
  indicatorEntries,
  indicatorLabel,
  indicatorUnit,
  lpiStatus,
  statusLabel
} from "../labels.js";
import { picker } from "./parts.js";

function dumbbell(label, values, focusCode) {
  const present = values.filter((item) => typeof item.value === "number");
  if (!present.length) {
    return `<div class="dumbbell" role="img" aria-label="${esc(label)}：—"><span class="dumbbell__axis"></span></div>`;
  }
  const low = Math.min(...present.map((item) => item.value));
  const high = Math.max(...present.map((item) => item.value));
  // Stack label rows for neighbours that sit close together on the axis.
  const ordered = [...present].sort((a, b) => a.value - b.value);
  const rowByCode = new Map();
  const lastValueByRow = new Map();
  for (const item of ordered) {
    const row =
      ["below", "above", "below2"].find(
        (candidate) => !lastValueByRow.has(candidate) || item.value - lastValueByRow.get(candidate) >= 7
      ) ?? "below2";
    rowByCode.set(item.code, row);
    lastValueByRow.set(row, item.value);
  }
  const dots = values
    .map((item, index) => {
      if (typeof item.value !== "number") return "";
      const row = rowByCode.get(item.code);
      return `<span class="dumbbell__dot dumbbell__dot--${row}${item.code === focusCode ? " dumbbell__dot--focus" : ""}" style="--pos:${clamp100(item.value)};--i:${index}"><span>${esc(item.code)}</span></span>`;
    })
    .join("");
  const described = present.map((item) => `${item.name} ${score(item.value)}`).join("，");
  return `
    <div class="dumbbell" role="img" aria-label="${esc(label)}：${esc(described)}">
      <span class="dumbbell__axis"></span>
      <span class="dumbbell__span" style="--lo:${clamp100(low)};--hi:${clamp100(high)}"></span>
      ${dots}
    </div>`;
}

function metricRows(countries) {
  const focusCode = countries[0]?.code;
  const metrics = [
    {
      key: "total",
      label: t("cdiTotal"),
      note: "0–100",
      read: (country) => (country.result.eligible ? country.result.total : null)
    },
    ...dimensionEntries.map(([key, meta]) => ({
      key,
      label: dimensionName(meta),
      note: t("weightPct", { pct: Math.round(meta.weight * 100) }),
      tone: DIMENSION_TONES[key],
      read: (country) => country.result.availableDimensions?.[key] ?? null
    }))
  ];

  return metrics
    .map((metric, index) => {
      const values = countries.map((country) => ({
        code: country.code,
        name: countryName(country),
        value: metric.read(country)
      }));
      const present = values.filter((item) => typeof item.value === "number");
      const gap =
        present.length > 1
          ? Math.max(...present.map((item) => item.value)) - Math.min(...present.map((item) => item.value))
          : null;
      return `
        <div class="compare-grid${index === 0 ? " compare-grid--head" : ""}">
          <div class="compare-grid__label">
            ${metric.tone ? `<span class="dim__swatch" style="--tone:${metric.tone}" aria-hidden="true"></span>` : ""}
            ${esc(metric.label)}<small>${esc(metric.note)}</small>
          </div>
          ${dumbbell(metric.label, values, focusCode)}
          <div class="compare-grid__delta">${gap === null ? "—" : `${esc(t("gap"))} <b>${score(gap)}</b>`}</div>
        </div>`;
    })
    .join("");
}

function indicatorTable(countries) {
  const head = countries.map((country) => `<th scope="col" class="num">${esc(countryName(country))}</th>`).join("");
  const rows = indicatorEntries
    .map(([key, meta]) => {
      const cells = countries
        .map((country) => {
          const observation = country.observations[key] ?? {};
          const value = typeof observation.value === "number" ? num(observation.value, meta.decimals) : "—";
          const status = key === "lpi" ? lpiStatus(observation) : statusLabel(observation.status);
          return `<td class="num">${value}<span class="sub">${observation.year ?? "—"} · ${esc(status)}</span></td>`;
        })
        .join("");
      return `<tr><th scope="row">${esc(indicatorLabel(meta))}<span class="sub">${esc(indicatorUnit(meta))}</span></th>${cells}</tr>`;
    })
    .join("");

  return `
  <section class="block">
    <div class="block__head"><h2>${esc(t("indicatorDetail"))}</h2></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th scope="col">${esc(t("indicator"))}</th>${head}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

export function renderCompare({ countries, rankedCount, max }) {
  const chips = countries
    .map(
      (country, index) => `
      <button type="button" class="chip-country${index === 0 ? " chip-country--focus" : ""}" data-remove="${esc(country.code)}" aria-label="${esc(t("removeAria", { name: countryName(country) }))}">
        ${esc(countryName(country))} <span>${esc(country.code)}</span><i aria-hidden="true">×</i>
      </button>`
    )
    .join("");

  const cards = countries
    .map(
      (country, index) => `
      <div class="compare-card${index === 0 ? " compare-card--focus" : ""}">
        <p class="eyebrow">${index === 0 ? `${esc(t("benchmark"))} · ` : ""}${esc(countryName(country))}</p>
        <p class="bignum bignum--small num"${country.result.eligible ? ` data-countup="${country.result.total}"` : ""}>${country.result.eligible ? score(country.result.total) : "—"}</p>
        <p class="hero__calc">${esc(
          country.result.eligible ? t("rankOf", { rank: country.rank, count: rankedCount }) : t("notRankedShort")
        )}</p>
      </div>`
    )
    .join("");

  return `
  <header class="lede lede--split">
    <div>
      <p class="kicker">${esc(t("compare"))}</p>
      <h1 class="lede__title">${esc(t("compareTitle"))}</h1>
    </div>
    ${countries.length < max ? picker("picker-compare", { label: t("addCountry"), placeholder: t("filterCountries") }) : ""}
  </header>

  <section class="block">
    <div class="block__head">
      <h2>${esc(t("compareSet"))}</h2>
      <span class="block__actions">
        <span class="block__note">${esc(
          countries.length >= max ? t("limitReached", { max }) : t("limitMax", { max })
        )}</span>
        <button type="button" class="linkish" data-clear ${countries.length ? "" : "disabled"}>${esc(t("clear"))}</button>
      </span>
    </div>
    <div class="chips">${chips || `<span class="block__note">${esc(t("emptyCompare"))}</span>`}</div>
  </section>

  ${
    countries.length < 2
      ? `<section class="block"><p class="block__note">${esc(t("needTwo"))}</p></section>`
      : `
  <section class="block">
    <div class="compare-cards">${cards}</div>
  </section>

  <section class="block">
    <div class="block__head"><h2>${esc(t("metricsSection"))}</h2></div>
    ${metricRows(countries)}
  </section>
  ${indicatorTable(countries)}`
  }`;
}
