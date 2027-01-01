# Updating the data on the website

| Source | Master file | Script | Where the website reads it |
|---|---|---|---|
| Policymaker survey | Dropbox: `Data/Policymakers Lab data/data/all_data.xlsx` (built by `analysis.do`) | `upload_survey.py` | MongoDB, `surveys_db.surveys` |
| ARIs and Learning Agendas | Dropbox: `Data/ARI and LA data/current_items_ARI_LAs -- 221026.csv` | `build_ari.py` | `backend/data/ari.json` |
| Overton policy citations | `RTW-Overton-Analysis/runs/top100_2016_2025/data/release/papers_coded_cited.csv` (too large for GitHub) | `build_overton.py` | `backend/data/overton.json` |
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

## Overton graphs with their own components

`build_overton.py` makes two graphs that do not use `SummaryBarGraph.jsx`:

- `journal_tiers` (`TierStackedGraph.jsx`): each paper is counted once, under the
  strictest citation tier that cites it, so the bar parts add up to the share cited.
- `readability` (`BinnedScatter.jsx`): 20 equal-sized groups of papers by the Flesch
  reading ease of the abstract. Shares are adjusted for journal x year and for OpenAlex
  topic (fixed effects; about 750 specific topics).
  Papers alone in their journal-year or topic drop out. It also leaves out papers with no usable abstract, web-page
  text or front matter saved as an abstract, and abstracts whose sentences can't be
  split properly. Most Elsevier journals are nearly missing because OpenAlex
  has few of their abstracts.

## Before comparing sources

- The ARI and speeches graphs both count every department equally.
- ARIs and speeches were coded with different JEL protocols and different models.
- The ARI codes are in alphabetical order, not order of importance.
- Overton has no topic graph yet: the papers have not been coded by topic.
