# Editorial edition

A standalone restyle of the CDI site in a data-journalism look. Same snapshot, same
formula, same routes (`#country`, `#compare`, `#ranking`, `#method`); different
typography, layout, and motion.

Nothing outside this folder is modified, and `scripts/build_site.mjs` does not copy
this folder into `dist/`, so the edition is not part of the published site yet.

## Preview

```powershell
node editorial/serve.mjs editorial
```

Then open http://127.0.0.1:4173/ . Every asset and data URL is relative, so the
edition also works from a sub-path — for example http://127.0.0.1:4173/editorial/
when the repository root is the served directory.

## Checks

```powershell
node editorial/tools/smoke.mjs
```

renders every view in both languages from the published snapshot and compares the
numbers with the audit. The browser-level checks and the font-subset script are
described in `tools/README.md`.

## Relationship to the root application

- `data/processed/*.json`, `js/calculator.js`, `js/data.js`, `js/regions.js`, and
  `js/previous-edition.js` are byte-identical copies of the root files.
- `index.html`, `css/editorial.css`, `js/main.js`, `js/i18n.js`, `js/labels.js`,
  `js/dataset.js`, `js/stats.js`, `js/charts.js`, `js/format.js`, `js/motion.js`,
  and `js/views/` are new.
- Not ported from the root application: PWA install and service worker, toasts, the
  previous-edition panel, the information-density and bilingual-name panel, and the
  digit-scramble motion.

## Fonts

- `assets/fonts/cdi-sans-sc.woff2` and `cdi-serif-sc.woff2`: subsets of Noto Sans SC
  and Noto Serif SC, renamed under the SIL Open Font License 1.1
  (`assets/fonts/OFL-NotoCJK.txt`).
- IBM Plex Sans for Latin text and Inter for numerals
  (`assets/fonts/inter-LICENSE.txt`).
