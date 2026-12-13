"""Build article pages from content/ fragments.

Each file content/<folder>/<slug>.html starts with a JSON header in an HTML comment:

<!--meta
{"title": "...", "kicker": "...", "h1": "...", "sub": "...", "description": "...",
 "meta": [["Role", "..."], ["Tools", "..."]], "next": ["../index.html#work", "Back to work"]}
-->
...body HTML with <h2 id="..."> headings (they become the table of contents)...

Run:  python tools/build.py      -> writes projects/<slug>.html and notes/<slug>.html
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

TEMPLATE = """<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Prerna Khobragade</title>
<meta name="description" content="{description}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta name="theme-color" content="#f7f6f2">
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/style.css?v=6">
<script>document.documentElement.classList.replace("no-js", "js")</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar"><div class="in">
  <a class="brand" href="../index.html"><i aria-hidden="true">PK</i><span>Prerna Khobragade</span></a>
  <nav aria-label="Main"><a href="../index.html#projects">Projects</a><a href="../index.html#experience">Experience</a><a href="../index.html#coursework">Coursework</a><a href="https://github.com/Prernaa-15" target="_blank" rel="noopener">GitHub</a></nav>
</div></header>
<main id="main">
<header class="article-head">
  <a class="back" href="../index.html#projects"><span>←</span> All projects</a>
  <div class="kicker">{kicker}</div>
  <h1>{h1}</h1>
  <p class="sub">{sub}</p>
  {meta}
</header>
<div class="article">
  <nav class="toc" aria-label="On this page">{toc}</nav>
  <div class="prose">
{body}
  </div>
</div>
<div class="next"><a href="../index.html">← Home</a><a href="{next_href}">{next_label} →</a></div>
</main>
<footer class="page-foot">© <span data-year></span> Prerna Khobragade · <a href="mailto:prernakhobragade52@gmail.com">prernakhobragade52@gmail.com</a></footer>
<script src="../assets/js/main.js?v=2" defer></script>
<script src="../assets/js/volt.js" defer></script>
<script src="../assets/js/miko-popup.js" defer></script>
</body>
</html>
"""


def build_one(src: Path):
    text = src.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->", text, re.S)
    meta = json.loads(m.group(1))
    body = text[m.end():].strip()
    toc = "".join(f'<a href="#{i}">{t}</a>' for i, t in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body))
    dl = ""
    if meta.get("meta"):
        dl = '<dl class="meta">' + "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in meta["meta"]) + "</dl>"
    nh, nl = meta.get("next", ["../index.html", "Home"])
    out = TEMPLATE.format(title=meta["title"], description=html.escape(meta.get("description", meta["sub"])),
                          kicker=meta["kicker"], h1=meta["h1"], sub=meta["sub"], meta=dl, toc=toc,
                          body=body, next_href=nh, next_label=nl)
    dst = ROOT / src.parent.name / (src.stem + ".html")
    dst.parent.mkdir(exist_ok=True)
    dst.write_text(out, encoding="utf-8")
    return dst


def build_home():
    import sys
    sys.path.insert(0, str(Path(__file__).parent))
    import home
    out = home.render((ROOT / "content" / "home.html").read_text(encoding="utf-8"))
    (ROOT / "index.html").write_text(out, encoding="utf-8")
    return ROOT / "index.html"


if __name__ == "__main__":
    for f in sorted((ROOT / "content").glob("*/*.html")):
        print("built", build_one(f).relative_to(ROOT))
    print("built", build_home().relative_to(ROOT))
