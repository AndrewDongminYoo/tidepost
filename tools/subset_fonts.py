"""Refresh the four bundled UI faces. Requires fonttools[woff] and npm ci.

All in-game copy is known at build time except handwritten postcards. The
postcard editor loads the original, complete handwriting font on its own.
The generated font files are in the source archive so the build needs no
Python installation and performs no network downloads.
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
out = root / "src/assets/type"
out.mkdir(parents=True, exist_ok=True)
files = [root / "index.html", root / "tools/shots.js", *[
    f for f in (root / "src").rglob("*") if f.suffix in {".css", ".ts"}
]]
text = "".join(f.read_text(encoding="utf-8") for f in files)
hangul = "".join(sorted({c for c in text if 0xAC00 <= ord(c) <= 0xD7A3}))
(out / "syllables.txt").write_text(hangul + "\n", encoding="utf-8")
chars = set(range(0x100)) | {ord(c) for c in text}
chars.update(range(0x2000, 0x2070))
chars.update(range(0x3000, 0x3040))
chars.update(range(0x3130, 0x3190))

sources = {
    "Pretendard": "pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
    "Heading": "@fontsource/do-hyeon/files/do-hyeon-korean-400-normal.woff2",
    "Letter": "@fontsource/gamja-flower/files/gamja-flower-korean-400-normal.woff2",
    "Book": "@fontsource/gowun-batang/files/gowun-batang-korean-400-normal.woff2",
}
for key, path in sources.items():
    source = root / "node_modules" / path
    font = TTFont(source, recalcTimestamp=False)
    name = "Tidepost " + ("Port" if key == "Pretendard" else key)
    filename = "Port" if key == "Pretendard" else key
    options = subset.Options()
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.name_legacy = True
    options.notdef_outline = True
    keep = subset.Subsetter(options=options)
    available = set(font.getBestCmap())
    keep.populate(unicodes=chars)
    keep.subset(font)
    # Distinguish these in-product subsets from the authors' original fonts.
    compact = name.replace(" ", "")
    replacements = {1: name, 3: f"Tidepost-1-{compact}", 4: name,
                    6: compact, 16: name, 21: name, 25: compact}
    for item in font["name"].names:
        if item.nameID in replacements:
            item.string = replacements[item.nameID].encode(item.getEncoding())
    dest = out / (filename + ".woff2")
    font.flavor = "woff2"
    font.save(dest)
    check = TTFont(dest).getBestCmap()
    assert available.intersection(chars).issubset(check)
    if key != "Heading":
        assert all(ord(c) in check for c in hangul)
    print(filename, len(check), source.stat().st_size, "->", dest.stat().st_size, flush=True)
