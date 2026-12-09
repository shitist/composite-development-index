// Country view: one country's score, its four dimensions against the world,
// the nine indicators with their provenance, and the resource adjustment.

import { INDICATORS, SNAPSHOT } from "../../../js/data.js";
import { PREVIOUS_EDITION } from "../../../js/previous-edition.js";
import { esc, score, num, signed, share } from "../format.js";
import { isEnglish, t } from "../i18n.js";
import { percentileOf } from "../stats.js";
import {
  DIMENSION_TONES,
  countryAltName,
  countryLabel,
  countryName,
  dimensionEntries,
  dimensionName,
  dimensionOfIndicator,
  incomeName,
  indicatorEntries,
  indicatorLabel,
  indicatorMethod,
  indicatorUnit,
  isDerived,
  lpiStatus,
  regionName,
  sourceName,
  statusLabel
} from "../labels.js";
import { picker, statusBadge, track, trackLegend } from "./parts.js";

const STATUS_KEYS = {
  fully_observed: "statusFullyObserved",
  calculated_with_substitution_or_inference: "statusSubstituted",
  insufficient_data: "statusInsufficient"
};

const joinList = (items) => items.join(isEnglish() ? ", " : "、");

function changeChips(previous, country) {
  const scoreDelta = Number((country.result.total - previous.score).toFixed(2));
  const rankDelta = previous.rank - country.rank;
  const rankText =
    rankDelta === 0
      ? t("rankUnchanged")
      : rankDelta > 0
        ? t("rankUp", { n: Math.abs(rankDelta) })
        : t("rankDown", { n: Math.abs(rankDelta) });
  const rankTone = rankDelta > 0 ? " chip--up" : rankDelta < 0 ? " chip--down" : "";
  const scoreTone = scoreDelta > 0 ? " chip--up" : scoreDelta < 0 ? " chip--down" : "";
  return `
    <div>
      <p class="eyebrow">${esc(t("sinceEdition", { year: PREVIOUS_EDITION.year }))}</p>
      <p><span class="chip${rankTone}">${esc(rankText)}</span> <span class="chip${scoreTone}"><b>${signed(scoreDelta)}</b> ${esc(t("pointsUnit"))}</span></p>
    </div>`;
}

function hero(country, rankedCount) {
  const { result } = country;
  const eligible = result.eligible;
  const previous = PREVIOUS_EDITION.results[country.code];
  const missing = result.missing.map((key) =>
    key === "resourceRent" ? t("rentName") : INDICATORS[key] ? indicatorLabel(INDICATORS[key]) : key
  );
  const statusTone =
    country.scoreStatus === "insufficient_data"
      ? " badge--miss"
      : country.scoreStatus === "fully_observed"
        ? ""
        : " badge--warn";
  const statusWord = t(STATUS_KEYS[country.scoreStatus] ?? country.scoreStatus);

  const identity = `
    <div class="hero__identity">
      <p class="eyebrow">${esc(country.code)} · ${esc(regionName(country.regionKey))}</p>
      <h2 id="country-name">${esc(countryName(country))}</h2>
      ${isEnglish() ? "" : `<p class="hero__latin">${esc(countryAltName(country))}</p>`}
      <p class="hero__meta">
        <b>${esc(incomeName(country.income))}</b> · ${esc(t("dataUpdated"))} ${esc(SNAPSHOT.accessed)}<br />
        <span class="badge${statusTone}">${esc(statusWord)}</span>
      </p>
    </div>`;

  const scoreBlock = eligible
    ? `
    <div class="hero__score">
      <p class="eyebrow">${esc(t("cdiTotal"))}</p>
      <p class="bignum num" data-countup="${result.total}">${score(result.total)}</p>
      <p class="hero__calc">${esc(t("baseScore"))} <b>${score(result.baseTotal)}</b> − ${esc(t("adjustmentShort"))} <b>${score(result.adjustment.points)}</b></p>
    </div>`
    : `
    <div class="hero__score">
      <p class="eyebrow">${esc(t("cdiTotal"))}</p>
      <p class="bignum bignum--na">${esc(t("noScore"))}</p>
      <p class="hero__calc">${esc(t("missingLabel"))}<b>${esc(joinList(missing))}</b></p>
    </div>`;

  const rankBlock = eligible
    ? `
    <div class="hero__rank">
      <div>
        <p class="eyebrow">${esc(t("cdiRank"))}</p>
        <p class="ranknum num">${country.rank}<small> / ${rankedCount}</small></p>
      </div>
      ${previous ? changeChips(previous, country) : ""}
    </div>`
    : `
    <div class="hero__rank">
      <div>
        <p class="eyebrow">${esc(t("cdiRank"))}</p>
        <p class="statusword">${esc(t("incomplete"))}</p>
      </div>
      <p class="hero__calc">${esc(t("notRanked"))}</p>
    </div>`;

  return `<section class="hero">${identity}${scoreBlock}${rankBlock}</section>`;
}

function dimensions(country, stats) {
  const { result } = country;
  const observations = country.observations;

  const rows = dimensionEntries
    .map(([key, meta]) => {
      const value = result.availableDimensions?.[key];
      const stat = stats[key];
      const has = typeof value === "number";
      const derived = meta.indicators.some((indicator) => isDerived(observations[indicator]?.status));
      const rank = has ? stat.rankByCode.get(country.code) : null;
      const percentile = has ? percentileOf(stat, value) : null;
      const lacking = meta.indicators
        .filter((indicator) => !Number.isFinite(country.data[indicator]))
        .map((indicator) => indicatorLabel(INDICATORS[indicator]));

      const context = has
        ? `<p class="dim__ctx">${esc(
            t("dimContext", {
              rank,
              count: stat.count,
              median: score(stat.median),
              share: share(percentile)
            })
          )}</p>`
        : `<p class="dim__ctx">${esc(t("dimMissing", { list: joinList(lacking) || "—" }))}</p>`;

      return `
      <article class="dim" style="--tone:${DIMENSION_TONES[key]}">
        <div class="dim__label">
          <span class="dim__swatch" aria-hidden="true"></span>
          <h3 class="dim__name">${esc(dimensionName(meta))}</h3>
          <span class="dim__weight">${esc(t("weightPct", { pct: Math.round(meta.weight * 100) }))}</span>
        </div>
        <div class="dim__measure">
          ${track({
            value,
            stat,
            hatched: derived,
            label: t("dimAria", {
              name: dimensionName(meta),
              value: score(value),
              rank: rank ?? "—",
              count: stat.count,
              median: score(stat.median)
            })
          })}
          ${context}
        </div>
        <div class="dim__score">
          <strong>${score(value)}</strong>
          <span>${has ? esc(t("contributionPts", { value: score(value * meta.weight) })) : "—"}</span>
        </div>
      </article>`;
    })
    .join("");

  return `
  <section class="block">
    <div class="block__head"><h2>${esc(t("fourDimensions"))}</h2></div>
    <div class="dims">${rows}</div>
    ${trackLegend()}
  </section>`;
}

function indicators(country) {
  const { result } = country;
  const observations = country.observations;

  const rows = indicatorEntries
    .map(([key, meta]) => {
      const observation = observations[key] ?? {};
      const dimensionKey = dimensionOfIndicator(key);
      const dimensionMeta = dimensionEntries.find(([id]) => id === dimensionKey)?.[1];
      const normalized = result.availableIndicators?.[key];
      const derived = isDerived(observation.status);
      const statusText = key === "lpi" ? lpiStatus(observation) : statusLabel(observation.status);
      const valueCell =
        typeof observation.value === "number"
          ? `${num(observation.value, meta.decimals)}<span class="sub">${esc(indicatorUnit(meta))}</span>`
          : "—";
      const sourceCell = observation.source
        ? `<a href="${esc(observation.source)}" target="_blank" rel="noopener">${esc(sourceName(observation.source))}</a>`
        : "—";

      return `
        <tr>
          <th scope="row">
            ${esc(indicatorLabel(meta))}
            <span class="sub">${esc(dimensionName(dimensionMeta, true))}<span class="sub-method"> · ${esc(indicatorMethod(meta))}</span></span>
          </th>
          <td class="num">${valueCell}</td>
          <td class="num">${observation.year ?? "—"}</td>
          <td>${derived ? '<span class="hatch-swatch" aria-hidden="true"></span>' : ""}${statusBadge(observation.status, statusText, observation.note)}</td>
          <td class="num">${score(normalized)}</td>
          <td>${sourceCell}</td>
        </tr>`;
    })
    .join("");

  return `
  <section class="block">
    <div class="block__head">
      <h2>${esc(t("indicatorsTitle"))}</h2>
      <p class="block__note">${esc(t("hoverNote"))}</p>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead>
          <tr>
            <th scope="col">${esc(t("indicator"))}</th>
            <th scope="col" class="num">${esc(t("rawValue"))}</th>
            <th scope="col" class="num">${esc(t("year"))}</th>
            <th scope="col">${esc(t("status"))}</th>
            <th scope="col" class="num">${esc(t("score"))}</th>
            <th scope="col">${esc(t("source"))}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

function adjustment(country, rents) {
  const { result } = country;
  const rent = country.resourceRent;
  const period = rents?.period ? `${rents.period.start}—${rents.period.end}` : "2017—2021";

  if (!result.eligible) {
    const copy = rent
      ? t("adjIncomplete", { value: num(rent.averagePercent, 2), period })
      : t("adjNoData");
    return `
    <section class="block">
      <div class="callout">
        <h3>${esc(t("resourceAdjustment"))}</h3>
        <p>${esc(copy)}</p>
      </div>
    </section>`;
  }

  const item = result.adjustment;
  return `
  <section class="block">
    <div class="callout">
      <h3>${esc(t("resourceAdjustment"))}</h3>
      <p>${esc(item.applied ? t("adjApplied") : t("adjNotApplied"))}</p>
      <dl class="facts">
        <div><dt>${esc(t("rentLabel"))}（${period}）</dt><dd>${num(item.resourceRentPercent, 2)}<small>${esc(t("rentUnit"))}</small></dd></div>
        <div><dt>${esc(t("thresholdLabel"))}</dt><dd>${num(item.thresholdPercent, 0)}<small>%</small></dd></div>
        <div><dt>${esc(t("excessLabel"))}</dt><dd>${num(item.excessRentPercent, 2)}<small>%</small></dd></div>
        <div><dt>${esc(t("weaknessLabel"))}</dt><dd>${item.technologyWeakness.toFixed(4)}</dd></div>
        <div><dt>${esc(t("deductionLabel"))}</dt><dd>${score(item.points)}<small>${esc(t("pointsUnit"))}</small></dd></div>
      </dl>
    </div>
  </section>`;
}

function editionChange(country) {
  const previous = PREVIOUS_EDITION.results[country.code];
  if (!previous || !country.result.eligible) return "";
  const scoreDelta = Number((country.result.total - previous.score).toFixed(2));
  const rankDelta = previous.rank - country.rank;
  const rankText =
    rankDelta === 0
      ? t("rankUnchanged")
      : rankDelta > 0
        ? t("rankUp", { n: Math.abs(rankDelta) })
        : t("rankDown", { n: Math.abs(rankDelta) });

  return `
  <section class="block">
    <div class="block__head">
      <h2>${esc(t("editionCompare", { year: PREVIOUS_EDITION.year }))}</h2>
      <p class="block__note">${esc(t("editionNote"))}</p>
    </div>
    <div class="change">
      <span class="change__pair"><span>${esc(t("editionPrev", { year: PREVIOUS_EDITION.year }))}</span><b>${esc(t("editionRank", { rank: previous.rank }))}</b><span>${score(previous.score)}</span></span>
      <span aria-hidden="true">→</span>
      <span class="change__pair"><span>${esc(t("editionCurrent"))}</span><b>${esc(t("editionRank", { rank: country.rank }))}</b><span>${score(country.result.total)}</span></span>
      <span class="chip${rankDelta > 0 ? " chip--up" : rankDelta < 0 ? " chip--down" : ""}">${esc(rankText)}</span>
      <span class="chip${scoreDelta > 0 ? " chip--up" : scoreDelta < 0 ? " chip--down" : ""}"><b>${signed(scoreDelta)}</b> ${esc(t("pointsUnit"))}</span>
    </div>
  </section>`;
}

function regionPeers(country, dataset) {
  if (!country.result.eligible) return "";
  const peers = dataset
    .filter((item) => item.regionKey === country.regionKey && item.result.eligible)
    .sort((a, b) => b.result.total - a.result.total);
  const index = peers.findIndex((item) => item.code === country.code);
  if (index < 0) return "";

  const from = Math.max(0, index - 2);
  const to = Math.min(peers.length, index + 3);
  const rows = peers
    .slice(from, to)
    .map((item, offset) => {
      const position = from + offset + 1;
      return `
        <tr class="${item.code === country.code ? "is-focus" : ""}">
          <td class="num">${position}</td>
          <th scope="row"><a href="#country/${esc(item.code)}" data-select="${esc(item.code)}">${esc(countryName(item))}</a></th>
          <td class="num">${score(item.result.total)}</td>
          <td class="num">${item.rank}</td>
        </tr>`;
    })
    .join("");

  return `
  <section class="block">
    <div class="block__head">
      <h2>${esc(t("regionPeers"))}</h2>
      <p class="block__note">${esc(
        t("regionPeersNote", { region: regionName(country.regionKey), count: peers.length, rank: index + 1 })
      )}</p>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead>
          <tr>
            <th scope="col" class="num">${esc(t("regionRank"))}</th>
            <th scope="col">${esc(t("country"))}</th>
            <th scope="col" class="num">${esc(t("cdiTotal"))}</th>
            <th scope="col" class="num">${esc(t("globalRank"))}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

export function renderCountry({ country, dataset, stats, rankedCount, rents }) {
  return `
  <header class="lede lede--split">
    <div>
      <p class="kicker">${esc(t("countryQuery"))}</p>
      <h1 class="lede__title">${esc(t("countryTitle"))}</h1>
      <p class="lede__copy">${esc(t("countryIntro"))}</p>
    </div>
    ${picker("picker-country", {
      label: t("selectCountry"),
      placeholder: t("filterCountries"),
      value: countryLabel(country)
    })}
  </header>
  ${hero(country, rankedCount)}
  ${dimensions(country, stats)}
  ${indicators(country)}
  ${adjustment(country, rents)}
  ${editionChange(country)}
  ${regionPeers(country, dataset)}`;
}
