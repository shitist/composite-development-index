"""Build the bundled CJK webfont subsets.

Sources are the Noto Sans SC and Noto Serif SC variable fonts (SIL OFL 1.1).
The subset covers GB2312 level 1 plus every character that appears in the
project's copy, data and country names, so the pages render identically on
every machine instead of falling back to whatever the system has.

usage: python tools/build-fonts.py [source-font-dir]

The subsets are renamed so they are never presented as the original families;
the copyright and licence records are kept intact.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(r"C:\Windows\Fonts")
OUT_DIR = ROOT.parent / "assets" / "fonts"

TEXT_FILES = [
    "../index.html",
    "../classic.html",
    "../js/app.js",
    "js/i18n.js",
    "js/labels.js",
    "../js/data.js",
    "js/views/parts.js",
    "js/views/country.js",
    "js/views/compare.js",
    "js/views/ranking.js",
    "js/views/method.js",
    "../data/processed/global-cdi-coverage.json",
    "../data/processed/nonrenewable-resource-rents-2017-2021.json",
]

FONTS = [
    {"source": "NotoSansSC-VF.ttf", "output": "cdi-sans-sc.woff2", "family": "CDI Sans SC"},
    {"source": "NotoSerifSC-VF.ttf", "output": "cdi-serif-sc.woff2", "family": "CDI Serif SC"},
]


def gb2312_level1() -> set[str]:
    """The 3755 most common Chinese characters."""
    characters = set()
    for high in range(0xB0, 0xD8):
        for low in range(0xA1, 0xFF):
            try:
                characters.add(bytes([high, low]).decode("gb2312"))
            except UnicodeDecodeError:
                continue
    return characters


def project_characters() -> set[str]:
    characters = set()
    for relative in TEXT_FILES:
        path = ROOT / relative
        if path.exists():
            characters.update(path.read_text(encoding="utf-8"))
    return characters


def country_name_characters() -> set[str]:
    """Chinese country names come from Intl at runtime, so collect them here."""
    script = ROOT / "tools" / "dump-names.mjs"
    try:
        result = subprocess.run(["node", str(script)], capture_output=True, timeout=120)
    except (OSError, subprocess.SubprocessError):
        print("  (node not available: country names not added)")
        return set()
    if result.returncode != 0:
        print("  (dump-names.mjs failed: country names not added)")
        return set()
    return set(result.stdout.decode("utf-8", errors="ignore"))


def rename(font: TTFont, family: str) -> None:
    postscript = family.replace(" ", "")
    for record in font["name"].names:
        if record.nameID in (1, 4, 16):
            record.string = family
        elif record.nameID == 6:
            record.string = postscript
        elif record.nameID == 3:
            record.string = f"{postscript};CDI subset"


def build(characters: set[str], spec: dict) -> None:
    source = SOURCE_DIR / spec["source"]
    options = subset.Options()
    options.flavor = "woff2"
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17]
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.hinting = False
    options.desubroutinize = True

    font = TTFont(source)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text="".join(sorted(characters)))
    subsetter.subset(font)
    rename(font, spec["family"])
    font.flavor = "woff2"

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    target = OUT_DIR / spec["output"]
    font.save(target)
    print(f"  {target.name}: {target.stat().st_size / 1024:.0f} KB from {source.name}")


def main() -> None:
    characters = gb2312_level1() | project_characters() | country_name_characters()
    print(f"subsetting {len(characters)} characters")
    for spec in FONTS:
        build(characters, spec)


if __name__ == "__main__":
    main()
