// Display vocabulary. Names and labels come from data.js so both editions use
// the same terminology; this module only picks the active language.

import { DIMENSIONS, INDICATORS, STATUS_LABELS } from "../../js/data.js";
import { isEnglish, t } from "./i18n.js";

const REGION_NAMES = {
  "East Asia & Pacific": { zh: "东亚与太平洋", en: "East Asia & Pacific" },
  Europe: { zh: "欧洲", en: "Europe" },
  "Central Asia": { zh: "中亚", en: "Central Asia" },
  "Latin America & Caribbean": { zh: "拉丁美洲与加勒比", en: "Latin America & Caribbean" },
  "Middle East, North Africa, Afghanistan & Pakistan": {
    zh: "中东、北非、阿富汗与巴基斯坦",
    en: "Middle East, North Africa, Afghanistan & Pakistan"
  },
  "North America": { zh: "北美", en: "North America" },
  "South Asia": { zh: "南亚", en: "South Asia" },
  "Sub-Saharan Africa": { zh: "撒哈拉以南非洲", en: "Sub-Saharan Africa" }
};

const INCOME_NAMES = {
  "Low income": { zh: "低收入", en: "Low income" },
  "Lower middle income": { zh: "中低收入", en: "Lower middle income" },
  "Upper middle income": { zh: "中高等收入", en: "Upper middle income" },
  "High income": { zh: "高收入", en: "High income" },
  "Not classified": { zh: "未分类", en: "Not classified" }
};

const LPI_MODES = {
  sea: { zh: "海运", en: "maritime" },
  air: { zh: "航空", en: "air cargo" },
  postal: { zh: "邮政", en: "postal" }
};

export const DIMENSION_TONES = {
  economy: "var(--economy)",
  knowledge: "var(--knowledge)",
  health: "var(--health)",
  infrastructure: "var(--infrastructure)"
};

export const dimensionEntries = Object.entries(DIMENSIONS);
export const indicatorEntries = Object.entries(INDICATORS);

const lang = () => (isEnglish() ? "en" : "zh");
const localized = (map, key) => map[key]?.[lang()] ?? key ?? "—";

export function regionName(key) {
  return localized(REGION_NAMES, key);
}

export function incomeName(key) {
  return localized(INCOME_NAMES, key);
}

export function countryName(country) {
  return isEnglish() ? country.nameEn : country.nameZh;
}

export function countryAltName(country) {
  return isEnglish() ? country.nameZh : country.nameEn;
}

export function countryLabel(country) {
  return `${countryName(country)} (${country.code})`;
}

/** Search index: the name in the current language plus the country code. */
export function countrySearchText(country) {
  return `${countryName(country)} ${country.code}`.toLocaleLowerCase();
}

export function sortLocale() {
  return isEnglish() ? "en" : "zh-CN";
}

export function dimensionName(meta, short = false) {
  if (isEnglish()) return (short ? meta.shortLabelEn : meta.labelEn) ?? meta.labelEn;
  return (short ? meta.shortLabel : meta.label) ?? meta.label;
}

export function indicatorLabel(meta) {
  return isEnglish() ? meta.labelEn : meta.label;
}

export function indicatorUnit(meta) {
  return isEnglish() ? meta.unitEn : meta.unit;
}

/** data.js keeps two method strings in Chinese only; translate those. */
export function indicatorMethod(meta) {
  return meta.method.includes("直接取百分比") ? t("methodDirect") : meta.method;
}

export function statusLabel(status) {
  return STATUS_LABELS[status]?.[lang()] ?? status ?? "—";
}

/** Values that are inferred or substituted rather than directly observed. */
export function isDerived(status) {
  return (
    status === "inferred_zero" ||
    status === "substituted_older_year" ||
    status === "substituted_alternative_source" ||
    status === "invalid"
  );
}

export function dimensionOfIndicator(key) {
  return dimensionEntries.find(([, meta]) => meta.indicators.includes(key))?.[0] ?? null;
}

export function sourceName(url) {
  if (!url) return "—";
  if (url.includes("lpi.worldbank.org")) return "World Bank LPI 2.0";
  if (url.includes("datahub.itu.int")) return "ITU";
  if (url.includes("NY.GDP.TOTL.RT.ZS")) {
    return isEnglish() ? "World Bank WDI · natural resource rents" : "World Bank WDI · 自然资源租金";
  }
  if (url.includes("NY.GDP.FRST.RT.ZS")) {
    return isEnglish() ? "World Bank WDI · forest rents" : "World Bank WDI · 森林租金";
  }
  if (url.includes("worldbank.org")) return "World Bank WDI";
  if (url.includes("wipo.int")) return "WIPO";
  if (url.includes("nature.com")) return "Nature Index";
  if (url.includes("clarivate.com")) return "Clarivate HCR";
  if (url.includes("unstats.un.org")) return "UNSD Energy";
  if (url.includes("un.org")) return "United Nations";
  try {
    return new URL(url).hostname;
  } catch {
    return t("source");
  }
}

export function lpiStatus(observation) {
  const missing = observation.missing_modes ?? [];
  if (!missing.length) return statusLabel(observation.status);
  const names = missing.map((mode) => LPI_MODES[mode]?.[lang()] ?? mode).join(isEnglish() ? ", " : "、");
  return isEnglish() ? `Missing ${names} data` : `缺${names}数据`;
}
