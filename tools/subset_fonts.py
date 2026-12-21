"""Re-create assets/fonts/pretendard-*.woff2 with only the characters the pages use.

Run after changing page text (characters outside the subset fall back to the system font):
    python -m pip install fonttools brotli
    python tools/subset_fonts.py <path-to>/Pretendard-*.otf folder (e.g. onestep-app/assets/fonts)
"""
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "onestep-app" / "assets" / "fonts"
PAGES = ["index.html", "guide/index.html", "assets/site.js"]
WEIGHTS = {400: "Regular", 600: "SemiBold", 700: "Bold"}

chars = set(chr(c) for c in range(0x20, 0x7F)) | set("→−·…‘’“”×")
for page in PAGES:
    chars |= set((ROOT / page).read_text(encoding="utf-8"))
# Pretendard has kana but no kanji. Leave out all Japanese (site.js has some), or single kana look heavier than the text around them.
chars = "".join(sorted(c for c in chars if c >= " " and not "\u3000" <= c <= "\u30ff" and not "\u4e00" <= c <= "\u9fff" and not "\uff00" <= c <= "\uffef"))

with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".txt", delete=False) as f:
    f.write(chars)
for weight, name in WEIGHTS.items():
    subprocess.run([sys.executable, "-m", "fontTools.subset", str(SRC / f"Pretendard-{name}.otf"),
                    f"--text-file={f.name}", "--flavor=woff2", "--desubroutinize", "--no-hinting",
                    f"--output-file={ROOT / 'assets' / 'fonts' / f'pretendard-{weight}.woff2'}"], check=True)
print(f"{len(chars)} characters")
