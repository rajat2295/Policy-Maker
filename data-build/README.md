# Updating the data on the website

| Source | Master file | Script | Where the website reads it |
|---|---|---|---|
| Policymaker survey | Dropbox: `Data/Policymakers Lab data/data/all_data.xlsx` (built by `analysis.do`) | `upload_survey.py` | MongoDB, `surveys_db.surveys` |
| ARIs and Learning Agendas | Dropbox: `Data/ARI and LA data/current_items_ARI_LAs -- 221026.csv` | `build_ari.py` | `backend/data/ari.json` |
| Overton policy citations | `RTW-Overton-Analysis/data/release/papers_coded_cited.csv` | `build_overton.py` | `backend/data/overton.json` |
| Policymakers' statements | `RTW-Speech-Scanner-V1/datasets/speeches_jul2026.csv` | `build_speeches.py` | `backend/data/speeches.json` |

The file paths are set at the top of each script and in `common.py`.

## Setup (once)

    cd data-build
    python -m pip install -r requirements.txt

## Survey

    python upload_survey.py             # checks the file, changes nothing
    python upload_survey.py --upload    # replaces the data on the live site

The upload asks for `MONGO_URI`, the database address. Copy it from the backend
service's Environment page on Render. Treat it like a password: do not save it in
this repository. The old data are kept in a collection called `surveys_backup_<date>`.

**Never commit survey responses to this repository.**

## Other sources

    python build_ari.py
    python build_overton.py
    python build_speeches.py

Then commit the changed files in `backend/data/`.

## Before comparing sources

- ARIs and speeches were coded with different JEL protocols and different models.
- The ARI codes are in alphabetical order, not order of importance.
- Overton has no topic graph yet: only 195 papers have been coded so far.
