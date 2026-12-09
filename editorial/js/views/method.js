// Method view: the formula, the normalisation functions, the weights, the
// resource adjustment with the countries it touches, and a worked example.

import { SOURCES, SNAPSHOT } from "../../../js/data.js";
import { esc, score, num } from "../format.js";
import { isEnglish, t } from "../i18n.js";
import { countryName, dimensionEntries, dimensionName } from "../labels.js";
import { takeaway } from "./parts.js";

const CALC_KEYS = {
  economy: "calcEconomy",
  knowledge: "calcKnowledge",
  health: "calcHealth",
  infrastructure: "calcInfrastructure"
};

const POLICY_LABELS = {
  world_bank_fallback: { zh: "世界银行指标回退", en: "World Bank fallback" },
  lpi_fallback: { zh: "LPI 回退顺序", en: "LPI fallback order" },
  electricity_alternative: { zh: "人均用电替代源", en: "Electricity alternative source" },
  nature_absence: { zh: "Nature Index 缺失处理", en: "Nature Index absence" },
  hcr_absence: { zh: "高被引研究者缺失处理", en: "Highly Cited Researchers absence" },
  cross_indicator_proxy: { zh: "跨指标代理", en: "Cross-indicator proxy" },
  pct_2025: { zh: "PCT 数据", en: "PCT data" }
};

const policyLabel = (key) => POLICY_LABELS[key]?.[isEnglish() ? "en" : "zh"] ?? key;

function touchedCountries(dataset) {
  return dataset
    .filter((country) => country.result.eligible && country.result.adjustment.applied)
    .sort((a, b) => b.result.adjustment.points - a.result.adjustment.points);
}

function formula() {
  return `
  <section class="formula">
    <p class="eyebrow">${esc(t("totalFormula"))}</p>
    <code>CDI* = 0.30E + 0.30K + 0.20H + 0.20F − P</code>
    <p>${esc(t("formulaLegend"))}</p>
  </section>`;
}

function functions() {
  return `
  <section class="block">
    <div class="block__head">
      <h2>${esc(t("standardization"))}</h2>
      <p class="block__note">${esc(t("clipNote"))}</p>
    </div>
    <div class="fn-grid">
      <div>
        <h3>${esc(t("logGoalpost"))}</h3>
        <code>L(x; a, b) = 100 × ln(x/a) / ln(b/a)</code>
        <p>${esc(t("logGoalpostUse"))}</p>
      </div>
      <div>
        <h3>${esc(t("zeroCount"))}</h3>
        <code>C(x; b) = 100 × ln(1+x) / ln(1+b)</code>
        <p>${esc(t("zeroCountUse"))}</p>
      </div>
      <div>
        <h3>${esc(t("linearGoalpost"))}</h3>
        <code>V(x; a, b) = 100 × (x−a) / (b−a)</code>
        <p>${esc(t("linearGoalpostUse"))}</p>
      </div>
    </div>
  </section>`;
}

function weights() {
  const rows = dimensionEntries
    .map(
      ([key, meta]) => `
      <div class="weights__row">
        <div class="weights__pct">${Math.round(meta.weight * 100)}<small>%</small></div>
        <div class="weights__name">${esc(dimensionName(meta))}${meta.shortLabel && meta.shortLabel !== meta.label ? `<small>${esc(dimensionName(meta, true))}</small>` : ""}</div>
        <div class="weights__calc">${esc(t(CALC_KEYS[key]))}</div>
      </div>`
    )
    .join("");
  return `
  <section class="block">
    <div class="block__head"><h2>${esc(t("dimensionsAndWeights"))}</h2></div>
    <div class="weights">${rows}</div>
  </section>`;
}

function adjustment(touched) {
  const rows = touched
    .map((country) => {
      const item = country.result.adjustment;
      return `
        <tr>
          <th scope="row"><a href="#country/${esc(country.code)}" data-select="${esc(country.code)}">${esc(countryName(country))}</a></th>
          <td class="num">${num(item.resourceRentPercent, 2)}</td>
          <td class="num">${score(country.result.dimensions.knowledge)}</td>
          <td class="num">${score(item.points)}</td>
          <td class="num">${score(country.result.total)}</td>
        </tr>`;
    })
    .join("");

  return `
  <section class="block">
    <div class="callout">
      <h3>${esc(t("resourceMethodTitle"))}</h3>
      <p>${esc(t("resourceMeasureCopy"))}</p>
      <p class="hero__calc" style="margin-top:12px"><b>X</b> = max(N − 10, 0) / 100　·　<b>T</b> = [max(60 − K, 0) / 60]²　·　<b>P</b> = 0.30E × X × T</p>
    </div>
    <div class="block__head" style="margin-top:28px">
      <h2>${esc(t("adjustedCountries", { count: touched.length }))}</h2>
      <p class="block__note">${esc(t("adjustedNote"))}</p>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead>
          <tr>
            <th scope="col">${esc(t("country"))}</th>
            <th scope="col" class="num">${esc(t("colRent"))}</th>
            <th scope="col" class="num">${esc(t("colKnowledge"))}</th>
            <th scope="col" class="num">${esc(t("colReduction"))}</th>
            <th scope="col" class="num">${esc(t("colAdjustedTotal"))}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

function worked(touched) {
  const country = touched[0];
  if (!country) return "";

  const { result } = country;
  const { dimensions, adjustment: item } = result;
  const excess = item.excessRentPercent / 100;

  return `
  <section class="block">
    <div class="block__head">
      <h2>${esc(t("workedExample", { name: countryName(country) }))}</h2>
      <p class="block__note">${esc(t("workedNote"))}</p>
    </div>
    <div class="worked">
      <div class="worked__grid">
        <div class="worked__step">
          <h4>${esc(t("step1"))}</h4>
          <p>E ${score(dimensions.economy)}<br />K ${score(dimensions.knowledge)}<br />H ${score(dimensions.health)}<br />F ${score(dimensions.infrastructure)}</p>
        </div>
        <div class="worked__step">
          <h4>${esc(t("step2"))}</h4>
          <p>0.30×${score(dimensions.economy)} + 0.30×${score(dimensions.knowledge)} + 0.20×${score(dimensions.health)} + 0.20×${score(dimensions.infrastructure)}<br /><small>= ${score(result.baseTotal)}</small></p>
        </div>
        <div class="worked__step">
          <h4>${esc(t("step3"))}</h4>
          <p>N = ${num(item.resourceRentPercent, 2)}%<br />X = (N − 10) / 100 = ${excess.toFixed(4)}<br />T = [(60 − K) / 60]² = ${item.technologyWeakness.toFixed(4)}</p>
        </div>
        <div class="worked__step">
          <h4>${esc(t("step4"))}</h4>
          <p>P = 0.30 × E × X × T<br /><small>= ${score(item.points)}</small></p>
        </div>
        <div class="worked__step worked__step--total">
          <h4>${esc(t("step5"))}</h4>
          <p>${score(result.baseTotal)} − ${score(item.points)} = ${score(result.total)}</p>
        </div>
      </div>
    </div>
  </section>`;
}

function sources(snapshot) {
  const list = Object.values(SOURCES)
    .map(
      (source, index) => `
      <li>
        <span>${String(index + 1).padStart(2, "0")}</span>
        <div><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(isEnglish() ? source.nameEn : source.name)}</a></div>
      </li>`
    )
    .join("");

  const policy = Object.entries(snapshot?.policy ?? {})
    .map(([key, value]) => `<dt>${esc(policyLabel(key))}</dt><dd>${esc(value)}</dd>`)
    .join("");

  return `
  <section class="block">
    <div class="block__head"><h2>${esc(t("sources"))}</h2></div>
    <ul class="sources">${list}</ul>
    ${
      policy
        ? `<section class="block" style="padding-top:32px">
            <div class="block__head">
              <h2>${esc(t("policyTitle"))}</h2>
              <p class="block__note">${esc(t("snapshotLabel"))} <code>${esc(SNAPSHOT.id)}</code></p>
            </div>
            <dl class="policy">${policy}</dl>
          </section>`
        : ""
    }
  </section>`;
}

export function renderMethod({ dataset, rents, snapshot }) {
  const touched = touchedCountries(dataset);
  return `
  <header class="lede">
    <p class="kicker">${esc(t("method"))}</p>
    <h1 class="lede__title">${esc(t("methodTitle"))}</h1>
    <p class="lede__copy">${esc(t("methodIntro"))}</p>
    ${takeaway(t("methodFinding", { count: touched.length }))}
  </header>
  ${formula()}
  ${functions()}
  ${weights()}
  ${adjustment(touched)}
  ${worked(touched)}
  ${sources(snapshot)}`;
}
