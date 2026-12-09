// Prints every Chinese display name the pages can show, so the font subset
// covers them even when another browser's locale data differs.
// usage: node tools/dump-names.mjs

import { readFile } from "node:fs/promises";

const root = new URL("../../", import.meta.url);
const payload = JSON.parse(await readFile(new URL("data/processed/global-cdi-coverage.json", root), "utf8"));
const display = new Intl.DisplayNames(["zh-CN"], { type: "region" });

for (const country of payload.countries) {
  let name = country.name;
  try {
    name = display.of(country.iso2) || country.name;
  } catch {
    // Some codes are missing from the Intl dataset; the English name is fine.
  }
  console.log(name);
}
