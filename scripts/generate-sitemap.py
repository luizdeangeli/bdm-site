#!/usr/bin/env python3
"""Gera sitemap.xml a partir dos arquivos HTML do site estatico."""

from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://bdmperformance.com.br"
TODAY = date.today().isoformat()


def url_from_path(path: Path) -> str:
    rel = path.relative_to(ROOT).as_posix()
    if rel == "index.html":
        return BASE_URL
    if rel.endswith("/index.html"):
        rel = rel[:-len("/index.html")]
    return f"{BASE_URL}/{rel}"


def main() -> None:
    urls = sorted({url_from_path(p) for p in ROOT.rglob("index.html")})
    lines = ['<?xml version="1.0" encoding="UTF-8"?>']
    lines.append('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    for url in urls:
        lines.append("  <url>")
        lines.append(f"    <loc>{url}</loc>")
        lines.append(f"    <lastmod>{TODAY}</lastmod>")
        lines.append("    <changefreq>monthly</changefreq>")
        lines.append("    <priority>0.8</priority>")
        lines.append("  </url>")
    lines.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"sitemap.xml gerado com {len(urls)} URLs")


if __name__ == "__main__":
    main()
