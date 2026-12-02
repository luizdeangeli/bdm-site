#!/usr/bin/env python3
"""Exporta dados de veiculos do site live para JSON local."""

import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE_URL = "https://bdmperformance.com.br"
ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "assets" / "data" / "vehicles"
VEHICLE_API = f"{BASE_URL}/get-vehicle"


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "BDM-static-export/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def fetch_json(url: str) -> list:
    raw = fetch(url)
    return json.loads(raw)


def extract_mark_id(html_path: Path) -> str | None:
    match = re.search(r"/servicos/marca/(\d+)/", str(html_path))
    return match.group(1) if match else None


def extract_pairs(html: str) -> list[tuple[str, str]]:
    pairs = re.findall(r'data-model="(\d+)"\s+data-vehicle="(\d+)"', html)
    return list(dict.fromkeys(pairs))


def replace_vehicle_script(html_path: Path, mark_id: str, depth: int) -> None:
    content = html_path.read_text(encoding="utf-8", errors="replace")
    root = "../" * depth

    pattern = re.compile(
        r"<script>\s*\$\('#marks-select'\)\.change.*?</script>\s*",
        re.DOTALL,
    )
    replacement = (
        f'<script src="{root}assets/js/vehicles.js"></script>\n'
        f'<script>initVehiclePage("{mark_id}");</script>\n'
    )
    new_content, count = pattern.subn(replacement, content)
    if count == 0 and "get-vehicle" in content:
        new_content = content.replace(
            "url: 'https://bdmperformance.com.br/get-vehicle'",
            f"url: '{root}assets/data/vehicles/{mark_id}.json'",
        )
    if new_content != content:
        html_path.write_text(new_content, encoding="utf-8")


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    marca_pages = sorted(ROOT.glob("servicos/marca/*/*/index.html"))

    total_pairs = 0
    for page in marca_pages:
        mark_id = extract_mark_id(page)
        if not mark_id:
            continue

        html = page.read_text(encoding="utf-8", errors="replace")
        pairs = extract_pairs(html)
        if not pairs:
            print(f"  sem veiculos: {page}")
            continue

        data: dict[str, list] = {}
        for model, vehicle in pairs:
            key = f"{model}:{vehicle}"
            url = f"{VEHICLE_API}?{urllib.parse.urlencode({'model': model, 'vehicle': vehicle})}"
            try:
                data[key] = fetch_json(url)
                time.sleep(0.05)
            except (urllib.error.URLError, json.JSONDecodeError) as exc:
                print(f"  ERRO {key} em {page.name}: {exc}")
                continue

        out = DATA_DIR / f"{mark_id}.json"
        out.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        depth = len(page.relative_to(ROOT).parts) - 1
        replace_vehicle_script(page, mark_id, depth)
        total_pairs += len(data)
        print(f"  marca {mark_id}: {len(data)} veiculos -> {out.name}")

    print(f"Exportados {total_pairs} veiculos em {len(list(DATA_DIR.glob('*.json')))} arquivos")


if __name__ == "__main__":
    main()
