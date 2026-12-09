// Interface copy in both languages. English wording follows the published
// edition's TEXT.en wherever the same idea already exists there.

export const TEXT = {
  zh: {
    skip: "跳到主要内容",
    home: "CDI 首页",
    product: "综合发展指数",
    mainNavigation: "主要导航",
    switchLanguage: "Switch to English",
    switchEdition: "旧版",
    country: "国家",
    compare: "比较",
    ranking: "排名",
    method: "方法",
    loadFailed: "数据文件未能加载",
    serveApp: "请从项目目录运行 npm run serve，再通过本地服务器打开本页面。",
    footerLine: "数据来源与取值规则见「方法」页。",
    dataUpdated: "数据更新",

    selectCountry: "选择国家",
    filterCountries: "搜索国家或代码",
    noCountries: "没有匹配的国家",
    expandList: "展开国家列表",
    removeAria: "移除 {name}",

    countryQuery: "国家查询",
    countryTitle: "国家 CDI 查询",
    countryIntro: "查询 195 个国家的发展数据。",
    cdiTotal: "CDI 总分",
    cdiRank: "CDI 排名",
    baseScore: "基础分",
    adjustmentShort: "资源依赖修正",
    noScore: "暂无总分",
    missingLabel: "缺少：",
    incomplete: "数据暂不完整",
    notRanked: "未进入名次。",
    statusFullyObserved: "九项指标均为直接观测",
    statusSubstituted: "含替代值或推定零",
    statusInsufficient: "数据不足，未计算总分",
    sinceEdition: "较 {year} 版",
    rankUnchanged: "名次不变",
    rankUp: "上升 {n} 名",
    rankDown: "下降 {n} 名",
    pointsUnit: "分",

    fourDimensions: "四个维度",
    weightPct: "权重 {pct}%",
    contributionPts: "贡献 {value} 分",
    dimContext: "全球第 {rank} / {count} · 中位数 {median} · 高于 {share} 的国家",
    dimMissing: "缺少：{list}",
    dimAria: "{name} {value} 分，全球第 {rank} 名（共 {count} 个国家），中位数 {median}",
    legendMedian: "竖线：全球中位数",
    legendHatch: "斜纹：含推算或替代数据",

    indicatorsTitle: "九个指标与数据状态",
    indicator: "指标",
    rawValue: "原始值",
    year: "年份",
    status: "状态",
    score: "得分",
    source: "来源",
    hoverNote: "悬停可看原始备注。",
    methodDirect: "直接取百分比",

    resourceAdjustment: "资源依赖修正",
    adjApplied: "该国资源租金占比高、科研得分低于 60，总分已扣减。",
    adjNotApplied: "未触发修正：资源租金占比不超过 10%，或科研得分已达 60。",
    adjNoData: "缺少非可再生资源租金数据，无法计算总分与修正。",
    adjIncomplete: "该国资源租金为 GDP 的 {value}%（{period} 年均值）；因其他数据缺失，未计算总分与修正。",
    rentLabel: "非可再生资源租金 N",
    rentName: "非可再生资源租金",
    rentUnit: "% of GDP",
    thresholdLabel: "启动线",
    excessLabel: "超出部分 X",
    weaknessLabel: "科研不足系数 T",
    deductionLabel: "减分 P",

    editionCompare: "与 {year} 版相比",
    editionNote: "两版口径不同，仅供参考。",
    editionPrev: "{year} 版",
    editionCurrent: "本期",
    editionRank: "第 {rank} 名",

    regionPeers: "同地区位置",
    regionPeersNote: "{region}地区有 {count} 个国家参与排名，本国排第 {rank}。",
    regionRank: "地区序位",
    globalRank: "全球排名",

    compareTitle: "国家比较",
    compareSet: "比较对象",
    clear: "清空",
    emptyCompare: "尚未选择国家。",
    addCountry: "添加国家",
    limitReached: "已达上限 {max} 个，移除一个可再添加。",
    limitMax: "最多 {max} 个国家。",
    needTwo: "至少选择两个国家才能比较。",
    benchmark: "基准",
    rankOf: "第 {rank} / {count} 名",
    notRankedShort: "数据不足，未排名",
    metricsSection: "总分与四个维度",
    gap: "差距",
    indicatorDetail: "指标明细",

    rankingTitle: "CDI 排名",
    rankingFinding: "{count} 个国家有排名，中位数 {median}。",
    sortBy: "排序依据",
    region: "地区",
    allRegions: "全部地区",
    position: "序位",
    scoreColumn: "得分",
    sinceEditionColumn: "较 {year} 版",
    histLabel: "共 {count} 个国家的{metric}分布",
    histCaption: "中位数 {median} · 最高一档有 {peak} 个国家 · {name} {value}（第 {rank} 名）",
    histCaptionNoData: "中位数 {median} · 最高一档有 {peak} 个国家 · {name} 在这一项没有数据",
    rankingNoteTotal: "其余 {count} 个国家数据不足，未参与排名。",
    rankingNoteDimension: "按该维度现有数据排名，共 {count} 个国家。",

    methodTitle: "计算方法",
    methodIntro: "CDI 由经济、知识科研创新、健康和基础设施四个维度组成。",
    methodFinding: "本期有 {count} 个国家触发资源依赖修正。",
    totalFormula: "CDI 总公式",
    formulaLegend: "E 经济 · K 知识科研创新 · H 健康 · F 基础设施 · P 资源依赖修正",
    standardization: "标准化函数",
    clipNote: "所有函数的结果都截断到 0–100。",
    logGoalpost: "对数目标值",
    logGoalpostUse: "用于人均 GNI 与人均用电量。",
    zeroCount: "允许为零的计数",
    zeroCountUse: "用于 PCT 申请量、Nature Share 与高被引研究者人数。",
    linearGoalpost: "线性目标值",
    linearGoalpostUse: "用于出生时预期寿命与 LPI。",
    dimensionsAndWeights: "维度与权重",
    resourceMethodTitle: "资源依赖修正",
    resourceMeasureCopy: "N 是 2017—2021 年「总自然资源租金 − 森林租金」占 GDP 比例的均值。资源占比不超过 10%，或科研得分 K 达到 60 时，P = 0。",
    adjustedCountries: "本期被扣分的 {count} 个国家",
    adjustedNote: "按减分从多到少排列。",
    workedExample: "算例：{name}",
    workedNote: "取本期扣分最多的国家；中间值按未四舍五入的精度计算。",
    step1: "1 · 四个维度得分",
    step2: "2 · 基础分",
    step3: "3 · 资源依赖度",
    step4: "4 · 减分",
    step5: "5 · 总分",
    sources: "数据来源",
    policyTitle: "取值规则",
    snapshotLabel: "快照",
    colRent: "N（% of GDP）",
    colKnowledge: "科研得分 K",
    colReduction: "减分 P",
    colAdjustedTotal: "修正后总分",
    calcEconomy: "E = L(人均 GNI（PPP）; 1,000, 80,000)",
    calcKnowledge: "K = 0.40·C(PCT 申请量; 100,000) + 0.40·C(Nature Share; 50,000) + 0.20·C(高被引研究者; 3,000)",
    calcHealth: "H = V(出生时预期寿命; 20, 85)",
    calcInfrastructure: "F = 四项均值：L(人均用电; 500, 10,000)、互联网使用率、V(LPI; 1, 5)、基本饮水服务覆盖率"
  },

  en: {
    skip: "Skip to main content",
    home: "CDI home",
    product: "Composite Development Index",
    mainNavigation: "Main navigation",
    switchLanguage: "切换到中文",
    switchEdition: "Classic",
    country: "Country",
    compare: "Compare",
    ranking: "Ranking",
    method: "Method",
    loadFailed: "The data file could not be loaded",
    serveApp: "Run npm run serve from the project directory to open this page through a local server.",
    footerLine: "Sources and data-selection rules are on the Method page.",
    dataUpdated: "Data updated",

    selectCountry: "Select a country",
    filterCountries: "Search country or code",
    noCountries: "No matching country",
    expandList: "Show country list",
    removeAria: "Remove {name}",

    countryQuery: "Country lookup",
    countryTitle: "Country CDI Lookup",
    countryIntro: "Explore development data for 195 countries.",
    cdiTotal: "CDI score",
    cdiRank: "CDI rank",
    baseScore: "Base score",
    adjustmentShort: "Resource adjustment",
    noScore: "No score",
    missingLabel: "Missing: ",
    incomplete: "Data incomplete",
    notRanked: "Not ranked.",
    statusFullyObserved: "All nine indicators directly observed",
    statusSubstituted: "Includes substituted or inferred values",
    statusInsufficient: "Insufficient data, no total calculated",
    sinceEdition: "Since the {year} edition",
    rankUnchanged: "Unchanged",
    rankUp: "Up {n}",
    rankDown: "Down {n}",
    pointsUnit: "pts",

    fourDimensions: "Four dimensions",
    weightPct: "Weight {pct}%",
    contributionPts: "Contribution {value} pts",
    dimContext: "World rank {rank} / {count} · median {median} · above {share} of countries",
    dimMissing: "Missing: {list}",
    dimAria: "{name} {value} points, world rank {rank} of {count}, median {median}",
    legendMedian: "Tick: world median",
    legendHatch: "Hatching: inferred or substituted data",

    indicatorsTitle: "Nine indicators and data status",
    indicator: "Indicator",
    rawValue: "Raw value",
    year: "Year",
    status: "Status",
    score: "Score",
    source: "Source",
    hoverNote: "Hover for the source note.",
    methodDirect: "Percentage used directly",

    resourceAdjustment: "Resource-dependence adjustment",
    adjApplied: "Resource rents are high and the knowledge score is below 60, so the total is reduced.",
    adjNotApplied: "No reduction: resource rents are at or below 10% of GDP, or the knowledge score reaches 60.",
    adjNoData: "Non-renewable resource rents are unavailable, so neither the total nor the reduction can be calculated.",
    adjIncomplete: "Resource rents are {value}% of GDP ({period} mean); other required data are missing, so no total or reduction is calculated.",
    rentLabel: "Non-renewable resource rents N",
    rentName: "Non-renewable resource rents",
    rentUnit: "% of GDP",
    thresholdLabel: "Activation threshold",
    excessLabel: "Excess share X",
    weaknessLabel: "Research shortfall T",
    deductionLabel: "Score reduction P",

    editionCompare: "Compared with the {year} edition",
    editionNote: "The two editions use different data vintages; changes are indicative only.",
    editionPrev: "{year} edition",
    editionCurrent: "Current",
    editionRank: "Rank {rank}",

    regionPeers: "Position within region",
    regionPeersNote: "{count} countries are ranked in {region}; this country ranks {rank}.",
    regionRank: "Regional rank",
    globalRank: "World rank",

    compareTitle: "Country Comparison",
    compareSet: "Countries",
    clear: "Clear",
    emptyCompare: "No countries selected.",
    addCountry: "Add country",
    limitReached: "Maximum of {max} countries. Remove one to add another.",
    limitMax: "Up to {max} countries.",
    needTwo: "Select at least two countries to compare.",
    benchmark: "Benchmark",
    rankOf: "Rank {rank} / {count}",
    notRankedShort: "Insufficient data, unranked",
    metricsSection: "Score and four dimensions",
    gap: "Gap",
    indicatorDetail: "Indicator detail",

    rankingTitle: "CDI Ranking",
    rankingFinding: "{count} countries ranked; median {median}.",
    sortBy: "Sort by",
    region: "Region",
    allRegions: "All regions",
    position: "Rank",
    scoreColumn: "Score",
    sinceEditionColumn: "vs {year}",
    histLabel: "Distribution of {metric} across {count} countries",
    histCaption: "Median {median} · largest bin {peak} countries · {name} {value} (rank {rank})",
    histCaptionNoData: "Median {median} · largest bin {peak} countries · {name} has no data for this metric",
    rankingNoteTotal: "{count} countries lack sufficient data and are not ranked.",
    rankingNoteDimension: "Ranked on the available data for this dimension: {count} countries.",

    methodTitle: "Method",
    methodIntro: "CDI combines four dimensions: economy, knowledge and innovation, health, and infrastructure.",
    methodFinding: "{count} countries carry a resource-dependence reduction this edition.",
    totalFormula: "CDI formula",
    formulaLegend: "E economy · K knowledge and innovation · H health · F infrastructure · P resource-dependence adjustment",
    standardization: "Normalization functions",
    clipNote: "Every function is clipped to 0–100.",
    logGoalpost: "Logarithmic goalpost",
    logGoalpostUse: "Used for GNI per capita and electricity use per capita.",
    zeroCount: "Zero-inclusive count",
    zeroCountUse: "Used for PCT applications, Nature Index Share, and Highly Cited Researchers.",
    linearGoalpost: "Linear goalpost",
    linearGoalpostUse: "Used for life expectancy and LPI.",
    dimensionsAndWeights: "Dimensions and weights",
    resourceMethodTitle: "Resource-dependence adjustment",
    resourceMeasureCopy: "N is the 2017–2021 mean of non-renewable resource rents as a share of GDP, calculated as total natural resource rents minus forest rents. P = 0 when N ≤ 10% or K ≥ 60.",
    adjustedCountries: "{count} countries with a reduction this edition",
    adjustedNote: "Largest reduction first.",
    workedExample: "Worked example: {name}",
    workedNote: "The country with the largest reduction; intermediate values are unrounded.",
    step1: "1 · Dimension scores",
    step2: "2 · Base score",
    step3: "3 · Resource dependence",
    step4: "4 · Reduction",
    step5: "5 · Final score",
    sources: "Data sources",
    policyTitle: "Data selection",
    snapshotLabel: "Snapshot",
    colRent: "N (% of GDP)",
    colKnowledge: "Knowledge score K",
    colReduction: "Reduction P",
    colAdjustedTotal: "Adjusted total",
    calcEconomy: "E = L(GNI per capita (PPP); 1,000, 80,000)",
    calcKnowledge: "K = 0.40·C(PCT applications; 100,000) + 0.40·C(Nature Index Share; 50,000) + 0.20·C(Highly Cited Researchers; 3,000)",
    calcHealth: "H = V(life expectancy at birth; 20, 85)",
    calcInfrastructure: "F = mean of four: L(electricity use per capita; 500, 10,000), internet use, V(LPI; 1, 5), basic drinking-water coverage"
  }
};

const STORAGE_KEY = "cdi-language";

let language = "zh";

export function isEnglish() {
  return language === "en";
}

export function getLanguage() {
  return language;
}

export function setLanguage(value) {
  language = value === "en" ? "en" : "zh";
  return language;
}

export function t(key, vars = {}) {
  const table = TEXT[language] ?? TEXT.zh;
  const template = table[key] ?? TEXT.zh[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? String(vars[name]) : `{${name}}`));
}

/** First-visit language: URL parameter, then stored choice, then device language. */
export function resolveInitialLanguage(search = "", stored = null, deviceLanguages = []) {
  const fromUrl = new URLSearchParams(search).get("lang");
  if (fromUrl === "zh" || fromUrl === "en") return fromUrl;
  if (stored === "zh" || stored === "en") return stored;
  const candidates = Array.isArray(deviceLanguages) ? deviceLanguages : [deviceLanguages];
  const primary = candidates.find((item) => typeof item === "string" && item.trim());
  return /^(zh|cmn|yue)(-|$)/i.test(primary ?? "") ? "zh" : "en";
}

export function storeLanguage(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // The app still works when storage is unavailable.
  }
}

export function readStoredLanguage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
