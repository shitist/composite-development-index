// Smoke test for the editorial edition: builds the dataset from the published
// snapshot, renders every view in both languages, and checks the numbers
// against the audit.
// usage: node tools/smoke.mjs

import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const load = (path) => import(new URL(path, root).href);

const { buildDataset } = await load("js/dataset.js");
const { TEXT, setLanguage } = await load("js/i18n.js");
const { countrySearchText } = await load("js/labels.js");
const { renderCountry } = await load("js/views/country.js");
const { renderCompare } = await load("js/views/compare.js");
const { renderRanking } = await load("js/views/ranking.js");
const { renderMethod } = await load("js/views/method.js");

const payload = JSON.parse(await readFile(new URL("../data/processed/global-cdi-coverage.json", root), "utf8"));
const rents = JSON.parse(await readFile(new URL("../data/processed/nonrenewable-resource-rents-2017-2021.json", root), "utf8"));

const { dataset, ranked, stats } = buildDataset(payload, rents);

const checks = [];
const check = (name, ok, detail = "") => checks.push({ name, ok, detail });
const count = (text, pattern) => (text.match(pattern) ?? []).length;

const usa = dataset.find((c) => c.code === "USA");
const china = dataset.find((c) => c.code === "CHN");
const ineligible = dataset.find((c) => !c.result.eligible);
const four = ["USA", "CHN", "FRA", "GBR"].map((code) => dataset.find((c) => c.code === code));

const renderAll = () => ({
  country: renderCountry({ country: usa, dataset, stats, rankedCount: ranked.length, rents }),
  ineligible: renderCountry({ country: ineligible, dataset, stats, rankedCount: ranked.length, rents }),
  compare: renderCompare({ countries: four, rankedCount: ranked.length, max: 4 }),
  ranking: renderRanking({ dataset, ranked, stats, state: { rankingSort: "total", rankingRegion: "all" }, selected: usa }),
  method: renderMethod({ dataset, rents, snapshot: payload.snapshot })
});

// ── data ─────────────────────────────────────────────────────
check("195 countries in scope", dataset.length === 195, `got ${dataset.length}`);
check("169 countries ranked", ranked.length === 169, `got ${ranked.length}`);
const adjustedCount = dataset.filter((c) => c.result.eligible && c.result.adjustment.applied).length;
check("26 countries adjusted", adjustedCount === 26, `got ${adjustedCount}`);

let worst = 0;
for (const country of dataset) {
  if (!country.result.eligible) continue;
  worst = Math.max(worst, Math.abs(country.result.baseTotal - country.auditScore));
}
check("base score reproduces the audited snapshot", worst < 1e-5, `max diff ${worst.toExponential(2)}`);
check(
  "dimension pools match the published counts",
  stats.economy.count === 186 && stats.knowledge.count === 195 && stats.health.count === 194 && stats.infrastructure.count === 173,
  `E${stats.economy.count} K${stats.knowledge.count} H${stats.health.count} F${stats.infrastructure.count}`
);
check("USA is rank 1", usa.rank === 1, `rank ${usa.rank}, total ${usa.result.total.toFixed(2)}`);

// ── search index follows the interface language ─────────────
setLanguage("zh");
const zhSearch = countrySearchText(usa);
setLanguage("en");
const enSearch = countrySearchText(usa);
setLanguage("zh");
check("zh search index is Chinese name + code", zhSearch.includes("美国") && zhSearch.includes("usa") && !zhSearch.includes("united states"), zhSearch);
check("en search index is English name + code", enSearch.includes("united states") && enSearch.includes("usa") && !enSearch.includes("美国"), enSearch);

// ── copy tables ──────────────────────────────────────────────
const zhKeys = Object.keys(TEXT.zh);
const enKeys = Object.keys(TEXT.en);
check("zh and en define the same keys", zhKeys.length === enKeys.length && zhKeys.every((key) => key in TEXT.en),
  `zh ${zhKeys.length}, en ${enKeys.length}, missing in en: ${zhKeys.filter((k) => !(k in TEXT.en)).join(",") || "none"}`);
check("no empty copy", [...zhKeys, ...enKeys].every((key) => String(TEXT.zh[key] ?? "").trim() && String(TEXT.en[key] ?? "").trim()));

// ── Chinese ──────────────────────────────────────────────────
setLanguage("zh");
const zh = renderAll();
check("zh country renders four dimensions", count(zh.country, /<article class="dim"/g) === 4);
check("zh country renders nine indicator rows", count(zh.country, /<th scope="row">/g) >= 9);
check("zh country shows the score", zh.country.includes(usa.result.total.toFixed(2)));
check("zh country has no takeaway sentence", !zh.country.includes("lede__takeaway"));
check("zh country picker shows the current country", zh.country.includes('value="美国 (USA)"'));
check("zh dimension rows keep the median tick", count(zh.country, /track__median/g) === 4, `got ${count(zh.country, /track__median/g)}`);
check("zh dimension rows have no min–max band", !zh.country.includes("track__band"));
check("zh ineligible country renders without a total", zh.ineligible.includes("暂无总分"));
check("zh compare renders four cards", count(zh.compare, /class="compare-card[ "]/g) === 4);
check("zh compare renders five metric rows", count(zh.compare, /class="compare-grid[ "]/g) === 5);
check("zh compare has no takeaway sentence", !zh.compare.includes("lede__takeaway"));
check("zh ranking lists 169 rows", count(zh.ranking, /data-row="/g) === 169, `got ${count(zh.ranking, /data-row="/g)}`);
check("zh ranking rows drop the median tick", count(zh.ranking, /track__median/g) === 0);
check("zh histogram has no marker line", !zh.ranking.includes('class="marker"'));
const zhTakeaway = (zh.ranking.match(/<p class="lede__takeaway">([^<]*)<\/p>/) ?? [])[1] ?? "";
check("zh ranking takeaway reads naturally", zhTakeaway === "169 个国家有排名，中位数 56.25。", zhTakeaway);
check("zh ranking has no filler intro", !zh.ranking.includes("lede__copy"));
check("zh compare has no filler intro", !zh.compare.includes("lede__copy"));
check("zh copy avoids telegraphic counters", !/共 \d+ 国|最高一档 \d+ 国/.test(zh.ranking + zh.country + zh.compare + zh.method));
check("zh method shows formula, adjusted countries and snapshot", zh.method.includes("CDI* = 0.30E") && zh.method.includes("本期被扣分的 26 个国家") && zh.method.includes("cdi-2025-v1.1-20261203-global"));

const zhFailures = [];
for (const country of dataset) {
  try {
    renderCountry({ country, dataset, stats, rankedCount: ranked.length, rents });
  } catch (error) {
    zhFailures.push(`${country.code}: ${error.message}`);
  }
}
check("zh: all 195 country pages render", zhFailures.length === 0, zhFailures.slice(0, 3).join(" | "));

// ── English ──────────────────────────────────────────────────
setLanguage("en");
const en = renderAll();
check("en country uses the published headings", en.country.includes("Country CDI Lookup") && en.country.includes("Four dimensions") && en.country.includes("Nine indicators and data status"));
check("en country picker shows the current country", en.country.includes('value="United States (USA)"'));
check("en country has no Chinese headings left", !en.country.includes("四个维度") && !en.country.includes("九个指标"));

check("zh country shows the English name under the title", zh.country.includes('<p class="hero__latin">United States</p>'));
check("en country shows no alternate name line", !en.country.includes("hero__latin"));

// No Chinese may leak into the English pages.
const cjk = /[\u3400-\u9fff]/g;
check(
  "en pages contain no Chinese",
  !cjk.test(en.country) && !cjk.test(en.compare) && !cjk.test(en.ranking) && !cjk.test(en.method),
  `country ${(en.country.match(cjk) ?? []).join("")} · compare ${(en.compare.match(cjk) ?? []).join("")} · ranking ${(en.ranking.match(cjk) ?? []).join("")} · method ${(en.method.match(cjk) ?? []).join("")}`
);
check("en compare uses the published headings", en.compare.includes("Country Comparison") && en.compare.includes("Score and four dimensions"));
check("en ranking uses the published headings", en.ranking.includes("CDI Ranking") && en.ranking.includes("All regions"));
check("en method uses the published headings", en.method.includes("Normalization functions") && en.method.includes("Dimensions and weights"));
check("en method shows the snapshot id", en.method.includes("cdi-2025-v1.1-20261203-global"));

const enFailures = [];
for (const country of dataset) {
  try {
    renderCountry({ country, dataset, stats, rankedCount: ranked.length, rents });
  } catch (error) {
    enFailures.push(`${country.code}: ${error.message}`);
  }
}
check("en: all 195 country pages render", enFailures.length === 0, enFailures.slice(0, 3).join(" | "));

setLanguage("zh");

for (const item of checks) {
  console.log(`${item.ok ? "PASS" : "FAIL"}  ${item.name}${item.detail ? `  — ${item.detail}` : ""}`);
}
const failed = checks.filter((item) => !item.ok).length;
console.log(`\n${checks.length - failed}/${checks.length} passed`);
console.log(`\nUSA ${usa.result.total.toFixed(2)} (#${usa.rank}) · CHN ${china.result.total.toFixed(2)} (#${china.rank}) · median ${stats.total.median.toFixed(2)}`);
process.exit(failed ? 1 : 0);
