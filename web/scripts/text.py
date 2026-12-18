"""Print the readable text of a built page, for proofreading: python3 scripts/text.py build/index.html"""
import html
import re
import sys

h = open(sys.argv[1], encoding="utf-8").read()
h = h[h.index("<main") : h.index("</main>")]
h = re.sub(r"<(script|style|svg)\b.*?</\1>", " ", h, flags=re.S)
h = re.sub(r"<!--.*?-->", "", h, flags=re.S)
h = re.sub(r"</(p|li|h\d|tr|figcaption|summary|dt|dd|div|section|table|ul|ol)>", "\n", h)
h = re.sub(r"<[^>]+>", " ", h)
for line in html.unescape(h).split("\n"):
    line = re.sub(r"\s+", " ", line).strip()
    if line:
        print(line)
