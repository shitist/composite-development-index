# Composite Development Index

The Composite Development Index (CDI) measures national development through four dimensions: economic capacity, knowledge production and technological capability, population health, and infrastructure. Every indicator and dimension is normalized to a 0–100 scale.

**Live site:** [composite-development-index.kisaraginiigata.chatgpt.site](https://composite-development-index.kisaraginiigata.chatgpt.site)

The web application provides country profiles, country comparison, dimension rankings, source records, observation years, and data-status labels. It is a static Progressive Web App and can be installed on desktop and mobile devices.

The site opens in the new layout by default, with a header button to switch layouts.

## Current dataset

Snapshot: `cdi-2025-v1.1-20261203-global`

The country scope contains 195 states: 193 United Nations member states, the Holy See, and the State of Palestine.

| Ranking | Countries included |
| --- | ---: |
| CDI total score | 169 |
| Economy | 186 |
| Knowledge and innovation | 195 |
| Health | 194 |
| Infrastructure | 173 |

A country enters a dimension ranking when every indicator required by that dimension is available. A CDI total is calculated when all nine indicators and the non-renewable resource-rent input are available.

## CDI formula

Let:

- `E` = economy score
- `K` = knowledge production, science, and technology score
- `H` = health score
- `F` = infrastructure score
- `P` = resource-dependence adjustment

The final score is:

```text
CDI* = 0.30E + 0.30K + 0.20H + 0.20F - P
```

### Normalization functions

All functions return values clipped to the interval `[0, 100]`.

```text
L(x; a, b) = clip[100 × ln(x/a) / ln(b/a)]
C(x; b)    = clip[100 × ln(1+x) / ln(1+b)]
V(x; a, b) = clip[100 × (x-a) / (b-a)]
```

- `L` is the logarithmic goalpost function.
- `C` is the zero-inclusive logarithmic count function.
- `V` is the linear goalpost function.

### Dimensions

| Dimension | Weight | Calculation |
| --- | ---: | --- |
| Economy `E` | 30% | `L(GNI per capita, PPP; 1,000, 80,000)` |
| Knowledge `K` | 30% | `0.40C(PCT; 100,000) + 0.40C(Nature Share; 50,000) + 0.20C(HCR; 3,000)` |
| Health `H` | 20% | `V(life expectancy; 20, 85)` |
| Infrastructure `F` | 20% | Mean of electricity, internet use, LPI, and basic drinking-water scores |

Infrastructure indicators are normalized as follows:

```text
Electricity = L(kWh per person; 500, 10,000)
Internet    = Internet-use percentage
LPI         = V(Logistics input; 1, 5)
Water       = Population using at least basic drinking-water services (%)
```

## Resource-dependence adjustment

The adjustment applies to economies with a high non-renewable resource-rent share and a knowledge score below 60.

`N` is the mean non-renewable resource-rent share of GDP for 2017–2021:

```text
N = mean(total natural resource rents - forest rents)
```

With `N` expressed in percentage points:

```text
X = max(N - 10, 0) / 100
T = [max(60 - K, 0) / 60]²
P = 0.30E × X × T
```

`P` is zero when `N ≤ 10` or `K ≥ 60`. The current snapshot applies the adjustment to 26 countries.

## Data selection

- Target-year observations are used when available; otherwise the latest available observation is used and its actual year is retained.
- UNSD 2023 electricity data are used where the World Bank series has no country value.
- Countries absent from complete PCT, Nature Index, and Highly Cited Researchers source tables are recorded as zero.
- LPI 2.0 scores average complete modes against fixed 2024 thresholds and are converted to 1–5. Fallback order is 2024 LPI 2.0, 2023 LPI 2.0, then the previous survey score.
- Dimension scores are calculated independently. Missing data in one dimension do not remove a country from another dimension ranking.

## Sources

- [World Bank World Development Indicators](https://data.worldbank.org/): GNI per capita, life expectancy, electricity use, internet use, drinking-water services, and resource rents
- [WIPO Statistics Database](https://www.wipo.int/edocs/statistics-country-profile/en/_list/l5.pdf): 2025 PCT applications by country of origin
- [Nature Index 2026 Research Leaders](https://www.nature.com/nature-index/research-leaders/2026/country/all/global): 2025 country Share
- [Clarivate Highly Cited Researchers](https://clarivate.com/highly-cited-researchers/): 2026 and 2025 country award counts
- [UNSD Energy Statistics Pocketbook](https://unstats.un.org/unsd/energystats/pubs/documents/2026pb-web.pdf): 2023 electricity use per capita
- [World Bank LPI 2.0](https://lpi.worldbank.org/en/indicators/lpi-2-0) and [survey LPI](https://lpi.worldbank.org/en/about): logistics
- [ITU DataHub](https://datahub.itu.int/data/?i=11624): internet use
- [United Nations member-state records](https://www.un.org/about-us/member-states): country scope

## Project structure

```text
index.html                       New layout page
classic.html                     Classic layout page
css/editorial.css                New layout styles
css/styles.css                   Classic layout styles
editorial/js/main.js             New layout JavaScript entry point
js/app.js                        Classic layout views and interactions
js/calculator.js                 CDI calculations
js/data.js                       Indicator metadata and sources
data/processed/                  Browser-ready country data
data/raw/                        Source files
data/audit/                      Coverage audit outputs
scripts/                         Data update and audit scripts
tests/calculator.test.js         Formula and dataset tests
```

## Run locally

```powershell
npx --yes serve .
```

Open the local URL printed by the command.

## Test

```powershell
npm test
```

## Update the dataset

```powershell
python scripts/refresh_snapshot.py
```
