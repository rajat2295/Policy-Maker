"""Economics papers cited in policy documents -> backend/data/overton.json

Master file: RTW-Overton-Analysis/data/release/papers_coded_cited.csv, the same
papers and citation counts that 01_build_master.do turns into overton_master.dta.
"""
import pandas as pd

from common import OVERTON, write

INPUT = OVERTON / "data" / "release" / "papers_coded_cited.csv"  # [EDITABLE_VALUE]
# [EDITABLE_VALUE]: journals are compared on papers that have had time to be cited.
JOURNAL_YEARS = (2016, 2021)
CITED_BY = {
    "Any policy body": "policy_cites",
    "Governments and legislatures": "policy_cites_government_legislature",
    "Central banks": "policy_cites_central_bank",
    "International organisations": "policy_cites_igo",
    "Think tanks and NGOs": "policy_cites_think_tank_ngo",
}

papers = pd.read_csv(
    INPUT,
    usecols=["overton_queried", "publication_year", "source_display_name", *CITED_BY.values()],
    low_memory=False,
)
papers = papers[papers.overton_queried == True]  # noqa: E712 (blank = not searched)


def cited_share(df, by, column, sort):
    g = (df[column] > 0).groupby(df[by]).agg(["sum", "size"]).reset_index()
    g["share"] = 100 * g["sum"] / g["size"]
    g = g.sort_values("share", ascending=False) if sort else g.sort_values(by)
    bars = [
        {"name": str(name), "count": int(cited), "n": int(n), "percentage": round(share, 1)}
        for name, cited, n, share in g.itertuples(index=False)
    ]
    return {"n": len(df), "bars": bars}


recent = papers[papers.publication_year.between(*JOURNAL_YEARS)]
write(
    "overton",
    INPUT,
    {
        "journals": {
            "groups": {k: cited_share(recent, "source_display_name", c, True) for k, c in CITED_BY.items()}
        },
        "years": {
            "groups": {k: cited_share(papers, "publication_year", c, False) for k, c in CITED_BY.items()}
        },
    },
)
