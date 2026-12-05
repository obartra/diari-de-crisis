"""Render the Claude Design artboards in design/source to PNGs in design/boards.

The artboards are .dc.html files made for the Claude Design canvas, so a
browser cannot open them as they are. This script lifts the markup out of each
one, fills in its theme, inlines the boards it imports, and screenshots the
result against public/llibreta.css and the fonts in public/fonts. Scripts are
never run: the files are treated as markup only.

Needs Python with Playwright and Pillow. Run from the repo root:
    python3 design/render.py
"""
import json, os, re, tempfile
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT, PUBLIC = os.path.join(HERE, "source"), os.path.join(HERE, "boards"), os.path.join(os.path.dirname(HERE), "public")

def markup(name, theme="light"):
    text = open(os.path.join(SRC, name), encoding="utf-8").read()
    inner = text[text.index("<x-dc>") + 6 : text.index("</x-dc>")]
    inner = re.sub(r"<helmet>.*?</helmet>", "", inner, flags=re.S)
    inner = re.sub(r"<script.*?</script>", "", inner, flags=re.S)
    def imported(m):
        board = re.search(r'name="([^"]+)"', m.group(1)).group(1)
        asked = re.search(r'theme="([^"]+)"', m.group(1))
        return markup(board + ".dc.html", theme if not asked or asked.group(1) == "{{theme}}" else asked.group(1))
    inner = re.sub(r"<dc-import([^>]*)></dc-import>", imported, inner)
    inner = inner.replace("{{theme}}", theme)
    return re.sub(r"\{\{\w+\}\}", "#", inner)

FACES = "".join(
    '@font-face{font-family:"%s";src:url("file://%s/fonts/%s") format("woff2");font-weight:%d}' % (family, PUBLIC, file, weight)
    for family, file, weight in [("Atkinson Hyperlegible Next", "ahn-400.woff2", 400), ("Atkinson Hyperlegible Next", "ahn-600.woff2", 600),
                                 ("Atkinson Hyperlegible Next", "ahn-700.woff2", 700), ("Besley", "besley-700.woff2", 700)])

def main():
    boards = json.load(open(os.path.join(SRC, "canvas.json"), encoding="utf-8"))["boards"]
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
        browser = p.chromium.launch()
        for name, board in boards.items():
            w, h = board["w"], board["h"]
            page_file = os.path.join(tmp, "board.html")
            with open(page_file, "w", encoding="utf-8") as f:
                f.write('<!doctype html><html lang="ca"><meta charset="utf-8"><style>%s</style><link rel="stylesheet" href="file://%s/llibreta.css">'
                        '<style>body{margin:0}</style><body>%s</body></html>' % (FACES, PUBLIC, markup(name)))
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if w <= 430 else 1, java_script_enabled=False)
            page = ctx.new_page()
            page.goto("file://" + page_file)
            page.wait_for_timeout(300)
            out = os.path.join(OUT, name.replace(".dc.html", ".png"))
            page.screenshot(path=out, clip={"x": 0, "y": 0, "width": w, "height": h})
            ctx.close()
            Image.open(out).convert("RGB").quantize(colors=128, method=Image.MEDIANCUT, dither=Image.NONE).save(out, optimize=True)
            print(out[len(HERE) + 1:], "%dx%d" % (w, h), board.get("title", ""))
        browser.close()

if __name__ == "__main__":
    main()
