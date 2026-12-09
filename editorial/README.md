# Editorial edition

The default CDI layout uses a data-journalism design. The header links to the
classic layout at `classic.html`. Both use the same snapshot, formula,
typography and four routes.

## Preview

```powershell
node editorial/serve.mjs
```

Open http://127.0.0.1:4173/ from the repository root.

## Checks

```powershell
node editorial/tools/smoke.mjs
```

renders every view in both languages from the published snapshot and compares the
numbers with the audit. The browser-level checks and the font-subset script are
described in `tools/README.md`.

## Relationship to the root application

- Both layouts import data and calculation modules from the repository root.
- The editorial layout uses `index.html`, `css/editorial.css` and `editorial/js/`.
- The classic layout provides the display settings and expandable history table.

## Fonts

- The shared `assets/fonts/cdi-sans-sc.woff2` and `cdi-serif-sc.woff2` are subsets
  of Noto Sans SC and Noto Serif SC under the SIL Open Font License 1.1
  (`assets/fonts/OFL-NotoCJK.txt`).
- IBM Plex Sans for Latin text and Inter for numerals
  (`assets/fonts/inter-LICENSE.txt`).
