#!/usr/bin/env python3
"""Converte URLs absolutas do site live para caminhos relativos locais."""

import re
import sys
from pathlib import Path

BASE = "https://bdmperformance.com.br"
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent

CSS_REPLACEMENTS = [
    (f"{BASE}/build/css/main-5016330ed5.css", "{{ROOT}}assets/css/main.css"),
    (f"{BASE}/build/js/main-0028c03da6.js", "{{ROOT}}assets/js/main.js"),
    (f"{BASE}/Lib/css/form.css", "{{ROOT}}Lib/css/form.css"),
    (f"{BASE}/Lib/Js/form.js", "{{ROOT}}Lib/Js/form.js"),
]

IMAGE_PREFIX = f"{BASE}/images/"


def depth_to_root(filepath: Path) -> str:
    rel = filepath.relative_to(ROOT)
    parts = rel.parts[:-1]  # exclude filename
    if not parts:
        return "./"
    return "../" * len(parts)


def fix_content(content: str, root_prefix: str) -> str:
    for old, new in CSS_REPLACEMENTS:
        content = content.replace(old, new.replace("{{ROOT}}", root_prefix))
        # also without cache buster query strings
        content = re.sub(re.escape(old) + r"\?[^\"']*", new.replace("{{ROOT}}", root_prefix), content)

    content = re.sub(
        re.escape(IMAGE_PREFIX) + r"([^\"'\s>]+)",
        lambda m: root_prefix + "assets/images/" + m.group(1),
        content,
    )

    # Internal page links -> relative paths without domain
    content = re.sub(
        rf'href="{re.escape(BASE)}/([^"]*)"',
        lambda m: f'href="{root_prefix}{normalize_href(m.group(1))}"',
        content,
    )
    content = re.sub(
        rf"href='{re.escape(BASE)}/([^']*)'",
        lambda m: f"href='{root_prefix}{normalize_href(m.group(1))}'",
        content,
    )
    content = re.sub(
        rf'href="{re.escape(BASE)}"',
        f'href="{root_prefix}"',
        content,
    )

    # Remove Laravel CSRF hidden fields
    content = re.sub(
        r'<input type="hidden" name="_token" value="[^"]*">\s*',
        "",
        content,
    )

    return content


def normalize_href(path: str) -> str:
    path = path.strip("/")
    if not path:
        return "./"
    if path.endswith((".css", ".js", ".png", ".webp", ".jpg", ".gif", ".svg")):
        return path
    return path + "/"


def process_file(filepath: Path) -> None:
    if filepath.suffix.lower() not in {".html", ".htm", ".css", ".js"}:
        return
    try:
        content = filepath.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return
    root_prefix = depth_to_root(filepath)
    new_content = fix_content(content, root_prefix)
    if new_content != content:
        filepath.write_text(new_content, encoding="utf-8")


def main() -> None:
    for path in ROOT.rglob("*"):
        if path.is_file():
            process_file(path)
    print(f"Caminhos corrigidos em {ROOT}")


if __name__ == "__main__":
    main()
