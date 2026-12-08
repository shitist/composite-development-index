from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean

from audit_global_coverage import Observation, calculate_score, validate_observation, write_csv

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-12-03"
RAW = ROOT / "data/raw"
PROCESSED = ROOT / "data/processed"
AUDIT = ROOT / "data/audit"
LPI_SOURCE = "https://lpi.worldbank.org/en/indicators/lpi-2-0"
MODES = {
    "sea": (("MAR_CONN", 5.0, 82.0), ("IMP_DWELL_MED_DAYS", 12.26, 1.52)),
    "air": (("AVIA_CONN", 29.0, 152.0), ("AVIA_MED_DAYS", 5.30, 0.20)),
    "postal": (("B2B_CONN", 6.0, 146.57), ("B2B_MEDIAN", 14.04, 1.00)),
}
LANDLOCKED = set(
    """AFG AND ARM AUT AZE BLR BTN BOL BWA BFA BDI CAF TCD CZE SWZ ETH HUN KAZ
    KGZ LAO LSO LIE LUX MWI MLI MDA MNG NPL NER MKD PRY RWA SMR SRB SVK SSD CHE
    TJK TKM UGA UZB VAT XKX ZMB ZWE""".split()
)


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def read_updates():
    updates = defaultdict(dict)
    for row in read_csv(RAW / f"cdi-{DATE}-source-values.csv"):
        code, indicator = row["iso3"], row["indicator"]
        if indicator == "lpi" or indicator in updates[code]:
            raise ValueError(f"Duplicate or unexpected source value for {code}/{indicator}")
        item = Observation(float(row["value"]), int(row["year"]), row["status"], row["source"], row["note"])
        if problem := validate_observation(indicator, item):
            raise ValueError(f"{code}/{indicator}: {problem}")
        updates[code][indicator] = vars(item)
    return updates


def read_lpi():
    values = defaultdict(dict)
    for row in read_csv(RAW / "world-bank-lpi-2-core-2023-2024.csv"):
        indicators = values[row["iso2"], int(row["year"])]
        name = row["indicator"]
        if name in indicators:
            raise ValueError(f"Duplicate LPI observation: {row}")
        indicators[name] = float(row["value"])
    return values


def score_lpi(country, values):
    for year in (2024, 2023):
        indicators = values.get((country["iso2"], year), {})
        mode_scores = {}
        for mode, pair in MODES.items():
            if all(name in indicators for name, _, _ in pair):
                mode_scores[mode] = mean(
                    max(0, min(1, (indicators[name] - zero) / (full - zero)))
                    for name, zero, full in pair
                )
        if mode_scores:
            expected = MODES.keys() - ({"sea"} if country["iso3"] in LANDLOCKED else set())
            return {
                "value": 1 + 4 * mean(mode_scores.values()),
                "year": year,
                "status": "calculated" if year == 2024 else "substituted_older_year",
                "source": LPI_SOURCE,
                "note": "CDI score from LPI 2.0 with fixed 2024 goalposts. Modes: " + ", ".join(mode_scores),
                "missing_modes": [mode for mode in MODES if mode in expected and mode not in mode_scores],
            }
    previous = country["indicators"]["lpi"]
    if previous["value"] is None:
        return previous
    return {
        **previous,
        "status": "substituted_older_year",
        "note": f"No complete LPI 2.0 mode in 2024 or 2023; used previous LPI ({previous['year']}).",
    }


def refresh_country(country, updates, lpi):
    indicators = {**country["indicators"], **updates, "lpi": score_lpi(country, lpi)}
    if indicators.keys() != country["indicators"].keys():
        raise ValueError(f"Unknown indicator in source snapshot: {country['iso3']}")
    missing = [key for key, item in indicators.items() if item["value"] is None]
    status = "insufficient_data"
    base_score, dimensions = None, {}
    if not missing:
        base_score, dimensions = calculate_score({key: item["value"] for key, item in indicators.items()})
        status = ("fully_observed" if all(item["status"] == "observed" for item in indicators.values())
                  else "calculated_with_substitution_or_inference")
    return {
        **country,
        "score_status": status,
        "cdi": round(base_score, 6) if base_score is not None else None,
        "dimensions": {key: round(value, 6) for key, value in dimensions.items()} or None,
        "missing_indicators": missing,
        "indicators": indicators,
    }


def to_csv_row(country):
    row = {key: country[key] for key in ("iso3", "name", "scope", "region", "income", "score_status", "cdi")}
    if row["cdi"] is not None:
        row["cdi"] = round(row["cdi"], 4)
    row["missing_indicators"] = ";".join(country["missing_indicators"])
    for key, item in country["indicators"].items():
        for field in ("value", "year", "status"):
            row[f"{key}_{field}"] = item[field]
    return row


def audit_scope(countries):
    coverage = {}
    for key in countries[0]["indicators"]:
        rows = [country["indicators"][key] for country in countries]
        available = sum(row["value"] is not None for row in rows)
        coverage[key] = {
            "available": available,
            "missing": len(rows) - available,
            "statuses": dict(sorted(Counter(row["status"] for row in rows).items())),
        }
    return {
        "count": len(countries),
        "score_status": dict(Counter(country["score_status"] for country in countries)),
        "indicator_coverage": coverage,
        "missing_by_indicator": dict(Counter(key for country in countries for key in country["missing_indicators"])),
    }


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    path = PROCESSED / "global-cdi-coverage.json"
    payload = json.loads(path.read_text(encoding="utf-8-sig"))
    updates = read_updates()
    master = payload["countries"]
    if unknown := updates.keys() - {country["iso3"] for country in master}:
        raise ValueError(f"Unknown country codes: {sorted(unknown)}")
    lpi = read_lpi()
    countries = [refresh_country(country, updates[country["iso3"]], lpi) for country in master]
    snapshot = payload["snapshot"]
    snapshot.update(id="cdi-2025-v1.1-20261203-global", accessed=DATE)
    snapshot["policy"].update(
        electricity_alternative="UNSD 2023 electricity consumption per capita only when WDI is unavailable",
        lpi_fallback="First complete LPI 2.0 year (2024, then 2023), then the previous official LPI observation",
        pct_2025="WIPO Statistics Database November 2026 fact sheet; omitted origins are inferred zero",
    )
    snapshot["policy"].pop("pct_2024", None)

    write_json(path, {**payload, "countries": countries})
    write_csv(PROCESSED / "global-cdi-coverage.csv", [to_csv_row(country) for country in countries])
    sovereign = audit_scope([country for country in countries if country["scope"] == "sovereign_195"])
    write_json(AUDIT / "coverage-summary.json", {
        "headline_scope": "sovereign_195",
        "sovereign_195": sovereign,
        "extended_master": audit_scope(countries),
    })
    report = [
        "# CDI 全球数据覆盖审计",
        "",
        f"- 数据快照：{DATE}",
        "- 国家口径：195 个联合国会员国和观察员国。",
        "- 本表统计九项基础指标。网站总分另要求资源租金数据。",
        "",
        "| 指标 | 可用 | 缺失 | 状态 |",
        "|---|---:|---:|---|",
    ]
    for key, entry in sovereign["indicator_coverage"].items():
        statuses = ", ".join(f"{name}={count}" for name, count in entry["statuses"].items())
        report.append(f"| {key} | {entry['available']} | {entry['missing']} | {statuses} |")
    report.extend([
        "",
        "物流先取 2024 年 LPI 2.0，再按整年回退到 2023 年，最后沿用原有旧版记录。"
        "新版以固定的 2024 年标尺计算，运输方式的两项数据齐全才参与平均。",
        "",
        "来源和实际年份见 data/processed/global-cdi-coverage.json。",
    ])
    (AUDIT / "global-coverage-report.md").write_text("\n".join(report) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
