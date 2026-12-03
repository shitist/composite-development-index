# CDI 全球数据覆盖审计

- 数据快照：2026-12-03
- 国家口径：195 个联合国会员国和观察员国。
- 本表统计九项基础指标。网站总分另要求资源租金数据。

| 指标 | 可用 | 缺失 | 状态 |
|---|---:|---:|---|
| gni | 186 | 9 | missing=9, observed=184, substituted_older_year=2 |
| pct | 195 | 0 | inferred_zero=67, observed=128 |
| nature | 195 | 0 | inferred_zero=9, observed=186 |
| hcr | 195 | 0 | inferred_zero=140, observed=55 |
| life | 194 | 1 | missing=1, observed=194 |
| electricity | 192 | 3 | missing=3, observed=40, substituted_alternative_source=46, substituted_older_year=106 |
| internet | 188 | 7 | missing=7, observed=175, substituted_older_year=13 |
| lpi | 186 | 9 | calculated=181, missing=9, substituted_older_year=5 |
| water | 187 | 8 | missing=8, observed=183, substituted_older_year=4 |

物流先取 2024 年 LPI 2.0，再按整年回退到 2023 年，最后沿用原有旧版记录。新版以固定的 2024 年标尺计算，运输方式的两项数据齐全才参与平均。

来源和实际年份见 data/processed/global-cdi-coverage.json。
