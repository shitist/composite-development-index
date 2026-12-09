// Turns the published snapshot into the calculated dataset used by every view.
// Pure: no DOM, no fetch, so it can be exercised from Node.

import { calculateDataset } from "../../js/calculator.js";
import { INDICATORS } from "../../js/data.js";
import { countryRegion } from "../../js/regions.js";
import { buildStats } from "./stats.js";

const regionDisplay = new Intl.DisplayNames(["zh-CN"], { type: "region" });

export function buildDataset(payload, rentsPayload) {
  const rentsByCode = new Map(rentsPayload.countries.map((item) => [item.iso3, item]));

  const countries = payload.countries
    .filter((country) => country.scope === "sovereign_195")
    .map((country) => {
      let nameZh = country.name;
      try {
        nameZh = regionDisplay.of(country.iso2) || country.name;
      } catch {
        // Some special codes are missing from every browser's Intl dataset.
      }
      const resourceRent = rentsByCode.get(country.iso3) ?? null;
      return {
        code: country.iso3,
        iso2: country.iso2,
        nameZh,
        nameEn: country.name,
        regionKey: countryRegion(country.iso3, country.region),
        income: country.income,
        scoreStatus: country.score_status,
        auditScore: country.cdi,
        resourceRent,
        observations: country.indicators,
        data: {
          ...Object.fromEntries(
            Object.keys(INDICATORS).map((key) => [key, country.indicators[key]?.value ?? null])
          ),
          resourceRent: resourceRent?.averagePercent ?? null
        }
      };
    });

  const dataset = calculateDataset(countries);
  const ranked = dataset
    .filter((country) => country.result.eligible)
    .sort((a, b) => a.rank - b.rank);

  return { dataset, ranked, stats: buildStats(dataset) };
}
