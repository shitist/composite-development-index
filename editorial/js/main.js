// Editorial edition bootstrap: load the published snapshot, calculate it with
// the shared calculator, then render one of four views.

import { SNAPSHOT } from "../../js/data.js";
import { replaceCountryHash, updateEditionLink } from "../../js/edition-switch.js?v=20261209b";
import { buildDataset } from "./dataset.js";
import { esc } from "./format.js";
import {
  getLanguage,
  isEnglish,
  readStoredLanguage,
  resolveInitialLanguage,
  setLanguage,
  storeLanguage,
  t
} from "./i18n.js";
import { countryLabel, countryName, countrySearchText, sortLocale } from "./labels.js";
import { playMotion } from "./motion.js";
import { renderCountry } from "./views/country.js";
import { renderCompare } from "./views/compare.js";
import { renderRanking } from "./views/ranking.js";
import { renderMethod } from "./views/method.js";

const ROUTES = ["country", "compare", "ranking", "method"];
const MAX_COMPARE = 4;

const state = {
  route: "country",
  selectedCode: "USA",
  compareCodes: ["USA", "CHN", "FRA", "GBR"],
  rankingSort: "total",
  rankingRegion: "all"
};

const main = document.querySelector("#main");
const live = document.querySelector("#live");

let dataset = [];
let ranked = [];
let stats = {};
let rents = null;
let snapshot = null;

async function load() {
  const countryUrl = new URL("../../data/processed/global-cdi-coverage.json", import.meta.url);
  const rentsUrl = new URL("../../data/processed/nonrenewable-resource-rents-2017-2021.json", import.meta.url);
  const [countryResponse, rentsResponse] = await Promise.all([fetch(countryUrl), fetch(rentsUrl)]);
  if (!countryResponse.ok || !rentsResponse.ok) {
    throw new Error(`${t("loadFailed")}（HTTP ${countryResponse.status} / ${rentsResponse.status}）`);
  }
  const [payload, rentsPayload] = await Promise.all([countryResponse.json(), rentsResponse.json()]);
  snapshot = payload.snapshot;
  rents = rentsPayload;
  ({ dataset, ranked, stats } = buildDataset(payload, rentsPayload));
}

function countryByCode(code) {
  return dataset.find((country) => country.code === code) ?? dataset.find((country) => country.code === "USA") ?? dataset[0];
}

function render() {
  let html;
  if (state.route === "compare") {
    html = renderCompare({
      countries: state.compareCodes.map(countryByCode).filter(Boolean),
      rankedCount: ranked.length,
      max: MAX_COMPARE
    });
  } else if (state.route === "ranking") {
    html = renderRanking({ dataset, ranked, stats, state, selected: countryByCode(state.selectedCode) });
  } else if (state.route === "method") {
    html = renderMethod({ dataset, rents, snapshot });
  } else {
    html = renderCountry({
      country: countryByCode(state.selectedCode),
      dataset,
      stats,
      rankedCount: ranked.length,
      rents
    });
  }
  main.innerHTML = html;
  updateEditionLink(getLanguage(), state.route, state.selectedCode);

  document.querySelectorAll("[data-route]").forEach((link) => {
    if (link.dataset.route === state.route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  wirePickers();
  playMotion(main);
}

function closePickers() {
  main.querySelectorAll("[data-picker]").forEach((root) => {
    const list = root.querySelector("[data-picker-list]");
    const input = root.querySelector("[data-picker-input]");
    if (list && !list.hidden) {
      list.hidden = true;
      input?.setAttribute("aria-expanded", "false");
      if (state.route === "country") input.value = countryLabel(countryByCode(state.selectedCode));
    }
  });
}

/**
 * Country combobox. Options are sorted by name; the input shows the current
 * country, and reopening the list scrolls that country to the top.
 */
function wirePickers() {
  const mode = state.route === "compare" ? "compare" : "country";

  main.querySelectorAll("[data-picker]").forEach((root) => {
    const input = root.querySelector("[data-picker-input]");
    const list = root.querySelector("[data-picker-list]");
    const toggle = root.querySelector("[data-picker-toggle]");
    const pool = mode === "compare" ? dataset.filter((country) => !state.compareCodes.includes(country.code)) : dataset;
    const sorted = [...pool].sort((a, b) => countryName(a).localeCompare(countryName(b), sortLocale()));
    const selectedCode = mode === "country" ? state.selectedCode : null;
    const selectedLabel = mode === "country" ? countryLabel(countryByCode(state.selectedCode)) : "";
    let items = sorted;
    let active = -1;

    const paint = () => {
      list.innerHTML = items.length
        ? items
            .map(
              (country, index) =>
                `<li class="picker__option${country.code === selectedCode ? " is-selected" : ""}${index === active ? " is-active" : ""}" role="option" aria-selected="${country.code === selectedCode}" data-code="${esc(country.code)}">${esc(countryLabel(country))}</li>`
            )
            .join("")
        : `<li class="picker__empty">${esc(t("noCountries"))}</li>`;
    };

    const open = (reset) => {
      if (reset) {
        input.value = selectedLabel;
        items = sorted;
        active = selectedCode ? items.findIndex((country) => country.code === selectedCode) : mode === "compare" ? 0 : -1;
        paint();
      }
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      if (reset) {
        const option = list.querySelector(".is-selected") ?? list.querySelector(".is-active");
        if (option) {
          const top = option.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
          list.scrollTop = Math.max(0, top);
        }
      }
    };

    const close = () => {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      if (mode === "country") input.value = selectedLabel;
      active = -1;
    };

    const filter = (query) => {
      const needle = query.trim().toLocaleLowerCase();
      items = needle ? sorted.filter((country) => countrySearchText(country).includes(needle)) : sorted;
      active = items.length ? 0 : -1;
      paint();
      list.scrollTop = 0;
    };

    const pick = (code, viaKeyboard) => {
      if (mode === "compare") {
        if (state.compareCodes.length >= MAX_COMPARE) return;
        state.compareCodes = [...state.compareCodes, code];
      } else {
        state.selectedCode = code;
        replaceCountryHash(code);
      }
      close();
      render();
      live.textContent = countryLabel(countryByCode(code));
      if (viaKeyboard) {
        // Keep focus in the combobox, as the ARIA pattern expects, instead of
        // moving it to the heading (which would draw a focus ring on the name).
        const next = main.querySelector("[data-picker-input]");
        if (next) {
          next.focus();
          closePickers();
          next.select();
        }
      }
    };

    input.addEventListener("focus", () => {
      if (list.hidden) open(true);
      input.select();
    });
    input.addEventListener("click", () => {
      if (list.hidden) open(true);
    });
    input.addEventListener("input", () => {
      if (list.hidden) open(false);
      filter(input.value);
    });
    input.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        input.blur();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (list.hidden) {
          open(true);
          return;
        }
        if (!items.length) return;
        const step = event.key === "ArrowDown" ? 1 : -1;
        active =
          active < 0
            ? step > 0
              ? 0
              : items.length - 1
            : (active + step + items.length) % items.length;
        paint();
        list.querySelectorAll(".picker__option")[active]?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (event.key === "Enter" && !list.hidden && active >= 0 && items[active]) {
        event.preventDefault();
        pick(items[active].code, true);
      }
    });
    toggle.addEventListener("click", () => {
      if (list.hidden) {
        input.focus();
        open(true);
        input.select();
      } else {
        close();
      }
    });
    list.addEventListener("mousedown", (event) => {
      const option = event.target.closest("[data-code]");
      if (!option) return;
      event.preventDefault();
      pick(option.dataset.code, false);
    });
    root.addEventListener("focusout", (event) => {
      if (!root.contains(event.relatedTarget)) close();
    });
  });
}

main.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    state.compareCodes = state.compareCodes.filter((code) => code !== remove.dataset.remove);
    render();
    return;
  }

  const clear = event.target.closest("[data-clear]");
  if (clear) {
    state.compareCodes = [];
    render();
    return;
  }

  const select = event.target.closest("[data-select]");
  if (select) {
    state.selectedCode = select.dataset.select;
    if (state.route === "country") render();
    return;
  }

  const row = event.target.closest("[data-row]");
  if (row) {
    state.selectedCode = row.dataset.row;
    render();
  }
});

main.addEventListener("change", (event) => {
  const control = event.target.closest("[data-control]");
  if (!control) return;
  if (control.dataset.control === "sort") state.rankingSort = control.value;
  if (control.dataset.control === "region") state.rankingRegion = control.value;
  render();
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-picker]")) closePickers();
});

function syncRoute() {
  const raw = window.location.hash.replace("#", "").split("?")[0];
  const [name, code] = raw.split("/");
  const route = ROUTES.includes(name) ? name : "country";
  const wanted = code?.toUpperCase();
  if (wanted && dataset.some((country) => country.code === wanted)) state.selectedCode = wanted;
  const changed = route !== state.route;
  state.route = route;
  render();
  if (changed) {
    live.textContent = `${t(route)}`;
    document.title = `CDI · ${t("product")}`;
  }
}

function renderChrome() {
  document.documentElement.lang = isEnglish() ? "en" : "zh-CN";
  document.title = `CDI · ${t("product")}`;
  document.querySelector("#skip-link").textContent = t("skip");
  document.querySelector("#brand").setAttribute("aria-label", t("home"));
  document.querySelector("#brand-name").textContent = t("product");
  document.querySelector("#brand-latin").hidden = isEnglish();
  document.querySelector("#nav").setAttribute("aria-label", t("mainNavigation"));
  document.querySelectorAll("[data-route]").forEach((link) => {
    link.textContent = t(link.dataset.route);
  });
  const toggle = document.querySelector("#lang-toggle");
  toggle.textContent = isEnglish() ? "中文" : "EN";
  toggle.setAttribute("aria-label", t("switchLanguage"));
  document.querySelector("#edition-switch").textContent = t("switchEdition");
  document.querySelector('link[rel="manifest"]').href = isEnglish() ? "./manifest.en.webmanifest" : "./manifest.webmanifest";
  document.querySelector("#footer").textContent = t("footerLine");
}

document.querySelector("#lang-toggle").addEventListener("click", () => {
  const next = getLanguage() === "en" ? "zh" : "en";
  setLanguage(next);
  storeLanguage(next);
  const url = new URL(window.location.href);
  url.searchParams.set("lang", next);
  window.history.replaceState(null, "", url);
  renderChrome();
  render();
});

window.addEventListener("hashchange", syncRoute);

setLanguage(
  resolveInitialLanguage(
    window.location.search,
    readStoredLanguage(),
    navigator.languages?.length ? navigator.languages : navigator.language
  )
);

try {
  renderChrome();
  await load();
  syncRoute();
} catch (error) {
  main.innerHTML = `
    <div class="lede">
      <p class="kicker">${esc(t("loadFailed"))}</p>
      <h1 class="lede__title">${esc(t("loadFailed"))}</h1>
      <p class="lede__copy">${esc(error.message)}</p>
      <p class="lede__copy">${esc(t("serveApp"))}</p>
    </div>`;
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}
