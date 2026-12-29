"""Shared settings and helpers for the scripts that feed the website."""
import json
import os
from datetime import date
from pathlib import Path

import pandas as pd

REPO = Path(__file__).resolve().parents[1]
OUT_DIR = REPO / "backend" / "data"

# [EDITABLE_VALUE]: where the master datasets live. The defaults assume that the
# GitHub repos sit next to this one and that Dropbox is in your home folder. To
# use other places, set the environment variables named here.
GITHUB = Path(os.environ.get("POLICY_GITHUB_DIR", REPO.parent))
DROPBOX = Path(
    os.environ.get(
        "POLICY_DROPBOX_DATA",
        Path.home() / "Dropbox" / "Policymaker perceptions" / "Data",
    )
)
OVERTON = GITHUB / "RTW-Overton-Analysis"
SPEECHES = GITHUB / "RTW-Speech-Scanner-V1"


def jel_titles():
    """{'D': 'Microeconomics', 'D6': 'Welfare Economics', ...}"""
    codes = pd.read_csv(OVERTON / "config" / "jel_codes_active_20260828.csv")
    major = dict(zip(codes.major_code, codes.major_title))
    sub = dict(zip(codes.subcategory_code, codes.subcategory_title))
    return {**major, **sub}


def share_bars(item_codes, titles, top=None):
    """Share of items with each code. An item with several codes counts once for
    each, so the shares add up to more than 100%."""
    n = len(item_codes)
    counts = pd.Series([c for codes in item_codes for c in set(codes)]).value_counts()
    counts = counts.rename_axis("code").reset_index(name="count")
    counts = counts.sort_values(["count", "code"], ascending=[False, True])
    if top:
        counts = counts.head(top)
    bars = [
        {
            "name": f"{titles[r.code]} ({r.code})",
            "count": int(r.count_),
            "percentage": round(100 * r.count_ / n, 1),
        }
        for r in counts.rename(columns={"count": "count_"}).itertuples()
    ]
    return {"n": n, "bars": bars}


def write(source, input_file, charts):
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out = OUT_DIR / f"{source}.json"
    payload = {
        "source": source,
        "built": date.today().isoformat(),
        "input_file": Path(input_file).name,
        "charts": charts,
    }
    out.write_text(json.dumps(payload, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {out.relative_to(REPO)} from {Path(input_file).name}")
    for name, chart in charts.items():
        for group, g in chart["groups"].items():
            print(f"  {name} / {group}: n = {g['n']:,}, {len(g['bars'])} bars")
