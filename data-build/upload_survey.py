"""Load the policymaker survey into the website's MongoDB database.

    python upload_survey.py             check the file only, change nothing
    python upload_survey.py --upload    replace the survey data on the live site

Only the columns the website uses are uploaded: no job titles, comments, dates
or coordinates. The previous data are kept in a dated backup collection.
"""
import argparse
import getpass
import os
import sys
from datetime import datetime, timezone

import pandas as pd

from common import DROPBOX

INPUT = DROPBOX / "Policymakers Lab data" / "data" / "all_data.xlsx"  # [EDITABLE_VALUE]
DB_NAME, COLLECTION = "surveys_db", "surveys"  # must match backend/src/config/db.js

COLUMNS = [
    "how_often_learn", "how_often_use", "if_changes_how_often", "foregone_conclusion",
    "reach_out", "new_existing_1", "less_more_multidisci_6", "meta_novel_ideas_1",
    "country_final", "years_gov", "elected",
]
PREFIXES = {"comm_approach_": 7, "reason_why_not_read_": 7, "useful_econ_": 18, "rank_nowork_": 18, "workin_": 18}


def load(path):
    df = pd.read_excel(path)
    missing = [c for c in COLUMNS if c not in df]
    for prefix, expected in PREFIXES.items():
        found = [c for c in df if c.startswith(prefix)]
        if len(found) != expected:
            missing.append(f"{prefix}* ({len(found)} of {expected} found)")
    if missing:
        sys.exit("Not uploading. These columns are missing: " + ", ".join(missing))
    keep = COLUMNS + [c for c in df if c.startswith(tuple(PREFIXES))]
    return df[keep]


def to_documents(df):
    docs = []
    for row in df.to_dict("records"):
        doc = {}
        for key, value in row.items():
            # Blanks (and Stata's ".") are left out, which the site reads as "no answer".
            if pd.isna(value) or str(value).strip() in ("", "."):
                continue
            if hasattr(value, "item"):
                value = value.item()
            if isinstance(value, float) and value.is_integer():
                value = int(value)
            doc[key] = value
        docs.append(doc)
    return docs


def replace(db, docs):
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    new, backup = f"{COLLECTION}_new_{stamp}", f"{COLLECTION}_backup_{stamp}"
    db[new].insert_many(docs)
    if db[new].count_documents({}) != len(docs):
        sys.exit("The upload was incomplete, so the live data have not been changed.")
    old = list(db[COLLECTION].find())
    if old:
        db[backup].insert_many(old)
        print(f"Backed up the previous {len(old)} rows as '{backup}'.")
    db[new].rename(COLLECTION, dropTarget=True)
    print(f"The site now has {db[COLLECTION].count_documents({})} rows.")


def main():
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("--file", default=INPUT, help="survey file (default: all_data.xlsx in Dropbox)")
    args.add_argument("--upload", action="store_true", help="replace the data on the live site")
    args = args.parse_args()

    df = load(args.file)
    docs = to_documents(df)
    print(f"{args.file}\n{len(docs)} respondents, {df.shape[1]} columns")
    for column in ("country_final", "elected", "years_gov"):
        print(f"\n{df[column].value_counts(dropna=False).to_string()}")

    if not args.upload:
        print("\nCheck only: nothing was uploaded. Add --upload to replace the live data.")
        return

    from pymongo import MongoClient

    uri = os.environ.get("MONGO_URI") or getpass.getpass("\nPaste MONGO_URI (it will not be shown): ")
    client = MongoClient(uri.strip(), serverSelectionTimeoutMS=15000)
    client.admin.command("ping")
    replace(client[DB_NAME], docs)


if __name__ == "__main__":
    main()
