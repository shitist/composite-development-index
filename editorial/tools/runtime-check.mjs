// Runtime checks in a real browser over the DevTools protocol: picker behaviour,
// keyboard selection, language toggle, motion wiring, console cleanliness.
// usage: node tools/runtime-check.mjs <devtools-port> [baseUrl]

import { setTimeout as delay } from "node:timers/promises";

const [port = "9333", base = "http://127.0.0.1:4173/"] = process.argv.slice(2);

const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const page = targets.find((target) => target.type === "page");
const socket = new WebSocket(page.webSocketDebuggerUrl);

let nextId = 0;
const pending = new Map();
const problems = [];

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
    return;
  }
  if (message.method === "Runtime.exceptionThrown") {
    problems.push(`exception: ${message.params.exceptionDetails.text}`);
  }
  if (message.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(message.params.type)) {
    problems.push(`console.${message.params.type}: ${message.params.args.map((arg) => arg.value ?? arg.description).join(" ")}`);
  }
  if (message.method === "Log.entryAdded" && ["error", "warning"].includes(message.params.entry.level)) {
    problems.push(`log.${message.params.entry.level}: ${message.params.entry.text}`);
  }
});

await new Promise((resolve) => socket.addEventListener("open", resolve));
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) => {
  const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (response.result?.exceptionDetails) {
    throw new Error(`${response.result.exceptionDetails.text} ${response.result.exceptionDetails.exception?.description ?? ""}`);
  }
  return response.result?.result?.value;
};

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `${base}?lang=zh#country` });
await delay(3500);

const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok, detail });

check("page renders four dimensions", (await evaluate("document.querySelectorAll('#main .dim').length")) === 4);
check(
  "hero figure settles on the real value",
  (await evaluate("document.querySelector('.bignum').textContent")) === "95.98",
  await evaluate("document.querySelector('.bignum').textContent")
);
check(
  "picker shows the current country",
  (await evaluate("document.querySelector('#picker-country').value")) === "美国 (USA)"
);

// Opening the picker must put the current country at the top of the list.
await evaluate("document.querySelector('[data-picker-toggle]').click()");
await delay(300);
const opened = JSON.parse(
  await evaluate(`(() => {
    const list = document.querySelector('#picker-country-list');
    const selected = list.querySelector('.is-selected');
    return JSON.stringify({
      open: !list.hidden,
      selected: selected?.textContent ?? null,
      offsetFromTop: selected ? Math.round(selected.getBoundingClientRect().top - list.getBoundingClientRect().top) : null,
      options: list.querySelectorAll('.picker__option').length
    });
  })()`)
);
check("picker opens", opened.open);
check("picker marks the current country", Boolean(opened.selected?.includes("美国")), opened.selected ?? "");
check("current country is scrolled to the top", opened.offsetFromTop !== null && Math.abs(opened.offsetFromTop) <= 2, `offset ${opened.offsetFromTop}px`);
check("picker lists every country", opened.options === 195, `got ${opened.options}`);

// Keyboard: move down one option and select it.
await evaluate(`(() => {
  const input = document.querySelector('#picker-country');
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
})()`);
await delay(900);
const afterPick = JSON.parse(
  await evaluate(`JSON.stringify({
    name: document.querySelector('#country-name').textContent,
    value: document.querySelector('#picker-country').value,
    figure: document.querySelector('.bignum').textContent,
    hash: location.hash
  })`)
);
check("keyboard selection changes the country", afterPick.name !== "美国", afterPick.name);
check("picker value follows the selection", afterPick.value.includes(afterPick.name), afterPick.value);
check("country link follows the selection", afterPick.hash === `#country/${afterPick.value.match(/\(([A-Z]{3})\)$/)?.[1]}`, afterPick.hash);
const focusState = JSON.parse(
  await evaluate(`JSON.stringify({
    active: document.activeElement?.id ?? null,
    listHidden: document.querySelector('#picker-country-list').hidden,
    headingOutline: getComputedStyle(document.querySelector('#country-name')).outlineStyle
  })`)
);
check("focus stays in the combobox after a keyboard pick", focusState.active === "picker-country", focusState.active ?? "none");
check("the dropdown stays closed after a pick", focusState.listHidden === true);
check("the country name carries no focus ring", focusState.headingOutline === "none", focusState.headingOutline);

await evaluate("document.querySelector('[data-picker-toggle]').click()");
await delay(300);
const reopened = JSON.parse(
  await evaluate(`(() => {
    const list = document.querySelector('#picker-country-list');
    const selected = list.querySelector('.is-selected');
    return JSON.stringify({
      selected: selected?.textContent ?? null,
      offsetFromTop: selected ? Math.round(selected.getBoundingClientRect().top - list.getBoundingClientRect().top) : null
    });
  })()`)
);
check(
  "reopening keeps the selection at the top",
  Boolean(reopened.selected?.includes(afterPick.name)) && Math.abs(reopened.offsetFromTop) <= 2,
  `${reopened.selected} @ ${reopened.offsetFromTop}px`
);
await evaluate("document.body.click()");
await delay(200);
check("picker closes on an outside click", await evaluate("document.querySelector('#picker-country-list').hidden"));

// Language toggle.
await evaluate("document.querySelector('#lang-toggle').click()");
await delay(700);
const en = JSON.parse(
  await evaluate(`JSON.stringify({
    lang: document.documentElement.lang,
    title: document.querySelector('.lede__title').textContent,
    nav: [...document.querySelectorAll('[data-route]')].map((link) => link.textContent).join('/'),
    toggle: document.querySelector('#lang-toggle').textContent
  })`)
);
check("toggle switches to English", en.lang === "en" && en.title === "Country CDI Lookup", `${en.lang} · ${en.title}`);
check("English navigation", en.nav === "Country/Compare/Ranking/Method", en.nav);
check("toggle offers Chinese", en.toggle === "中文", en.toggle);
await evaluate("document.querySelector('#lang-toggle').click()");
await delay(500);
check("toggle switches back to Chinese", (await evaluate("document.documentElement.lang")) === "zh-CN");

// Motion wiring.
const motion = JSON.parse(
  await evaluate(`(() => {
    const fill = document.querySelector('.track__fill');
    return JSON.stringify({
      duration: getComputedStyle(fill).transitionDuration,
      entering: document.querySelector('#main').classList.contains('is-entering'),
      countUp: document.querySelectorAll('[data-countup]').length
    });
  })()`)
);
check("bars have a transition", motion.duration !== "0s", motion.duration);
check("entering state is cleared", motion.entering === false);
check("hero figure is wired to count up", motion.countUp === 1, `got ${motion.countUp}`);

// Bundled fonts.
const fonts = JSON.parse(
  await evaluate(`JSON.stringify({
    sans: document.fonts.check('16px "CDI Sans SC"', '综合发展指数'),
    serif: document.fonts.check('16px "CDI Serif SC"', '综合发展指数'),
    loaded: [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replace(/"/g, '')),
    headingFont: getComputedStyle(document.querySelector('.lede__title')).fontFamily
  })`)
);
check("bundled sans subset is usable", fonts.sans);
check("bundled serif subset is usable", fonts.serif);
check("headings resolve to the bundled serif first", fonts.headingFont.startsWith('"CDI Serif SC"'), fonts.headingFont);
check("both subsets are loaded", fonts.loaded.includes("CDI Sans SC") && fonts.loaded.includes("CDI Serif SC"), fonts.loaded.join(", "));

for (const item of results) {
  console.log(`${item.ok ? "PASS" : "FAIL"}  ${item.name}${item.detail ? `  — ${item.detail}` : ""}`);
}
console.log(problems.length ? `\nconsole problems:\n  ${problems.join("\n  ")}` : "\nconsole problems: none");
const failed = results.filter((item) => !item.ok).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
socket.close();
process.exit(failed || problems.length ? 1 : 0);
