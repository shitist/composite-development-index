// Prints Chinese names from Node's ICU and known browser variants for the font subset.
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

// Some browser locale data uses this name for PS.
console.log("巴勒斯坦权力机构");
