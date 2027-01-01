"""Economics papers cited in policy documents -> backend/data/overton.json

Master file: papers_coded_cited.csv for the top-100 journals, 2016-2025, in
RTW-Overton-Analysis/runs/top100_2016_2025/data/release/. It is too large for GitHub,
so it only exists on computers where the merge has been run or the file copied over.
"""
import numpy as np
import pandas as pd

from common import OVERTON, write

INPUT = OVERTON / "runs" / "top100_2016_2025" / "data" / "release" / "papers_coded_cited.csv"  # [EDITABLE_VALUE]
# Names in OpenAlex -> names on the website. Review of Finance was called European
# Finance Review, and OpenAlex files most of its papers under the old name.
JOURNAL_NAMES = {
    "European Finance Review": "Review of Finance",
    "Journal of money, credit and banking": "Journal of Money, Credit and Banking",
    "The Stata Journal: Promoting communications on statistics and Stata": "The Stata Journal",
}
# [EDITABLE_VALUE]: journals are compared on papers that have had time to be cited.
JOURNAL_YEARS = (2016, 2021)
CITED_BY = {
    "Any policy body": "policy_cites",
    "Governments and legislatures": "policy_cites_government_legislature",
    "Central banks": "policy_cites_central_bank",
    "International organisations": "policy_cites_igo",
    "Think tanks and NGOs": "policy_cites_think_tank_ngo",
}
# The four citation tiers, strictest first. They are nested in the data (tier 2
# includes tier 1, and so on), so each paper is put in the first that cites it.
TIERS = {
    "Governments, legislatures and courts": "policy_cited_t1",
    "Central banks": "policy_cited_t2",
    "International organisations": "policy_cited_t3",
    "Think tanks and NGOs": "policy_cited_t4",
}
READABILITY = "abs_flesch_reading_ease"  # Flesch reading ease: higher = easier
READABILITY_BINS = 20  # [EDITABLE_VALUE]
# Versions of the readability graph: button text -> OpenAlex topic level held constant,
# on top of journal x year. With only one version, no buttons are shown. To add one for
# broad fields: "Same broad field": "primary_field".
READABILITY_TOPICS = {
    "Same specific topic": "primary_topic",
}
# "Abstracts" that are really web-page text or journal front matter.
NOT_AN_ABSTRACT = (
    r"Next article|Previous article|PDF PLUS|Add to favorites|Download Citation"
    r"|The categories listed below|Table of Contents|Front Cover|^Journal Article"
)
# Full stop with no space after it: sentences are miscounted, so the score is wrong.
GLUED_SENTENCES = r"[a-z\)][.?!][A-Z][a-z]"
MAX_WORDS_PER_SENTENCE = 60

papers = pd.read_csv(
    INPUT,
    usecols=[
        "overton_queried",
        "publication_year",
        "source_display_name",
        "abstract_clean",
        "has_usable_abstract",
        "abs_words_per_sentence",
        READABILITY,
        *READABILITY_TOPICS.values(),
        *CITED_BY.values(),
        *TIERS.values(),
    ],
    low_memory=False,
)
papers = papers[papers.overton_queried == True]  # noqa: E712 (blank = not searched)
papers["source_display_name"] = papers.source_display_name.replace(JOURNAL_NAMES)


def cited_share(df, by, column, sort):
    g = (df[column] > 0).groupby(df[by]).agg(["sum", "size"]).reset_index()
    g["share"] = 100 * g["sum"] / g["size"]
    g = g.sort_values("share", ascending=False) if sort else g.sort_values(by)
    bars = [
        {"name": str(name), "count": int(cited), "n": int(n), "percentage": round(share, 1)}
        for name, cited, n, share in g.itertuples(index=False)
    ]
    return {"n": len(df), "bars": bars}


def first_tier_shares(df, by):
    """Share of papers whose strictest citing tier is each tier. The shares do not
    overlap, so they add up to the share of papers with any policy citation."""
    cited = df[list(TIERS.values())].astype(bool)
    assert (cited.cummax(axis=1) == cited).all().all(), "tiers are not nested"
    first = cited.astype(int).diff(axis=1).fillna(cited.iloc[:, :1].astype(int)).astype(int)
    bars = []
    for name, part in first.groupby(df[by]):
        counts = [int(c) for c in part.sum()]
        bars.append(
            {
                "name": name,
                "n": len(part),
                "total": round(100 * sum(counts) / len(part), 1),
                "shares": [round(100 * c / len(part), 1) for c in counts],
                "counts": counts,
            }
        )
    bars.sort(key=lambda b: sum(b["counts"]) / b["n"], reverse=True)
    return {"n": len(df), "tiers": list(TIERS), "bars": bars}


def within(values, groups):
    """Take out the average of every group (fixed effects), for several sets of groups."""
    sizes = [np.bincount(g) for g in groups]
    for _ in range(5000):
        before = values
        for g, size in zip(groups, sizes):
            means = [np.bincount(g, column) / size for column in values.T]
            values = values - np.column_stack(means)[g]
        if np.abs(values - before).max() < 1e-9:
            return values
    raise RuntimeError("fixed effects did not converge")


def readability_bins(df, topic):
    """Binned scatter: share cited by readability of the abstract, holding constant
    journal x year and topic. The dots are the coefficients on the readability bins in a
    regression with those fixed effects, shifted so that their average is the overall
    share cited. The line has the slope from the same regression with the score itself."""
    text = df.abstract_clean.fillna("")
    df = df[
        (df.has_usable_abstract == True)  # noqa: E712
        & ~text.str.contains(NOT_AN_ABSTRACT)
        & ~text.str.contains(GLUED_SENTENCES)
        & (df.abs_words_per_sentence <= MAX_WORDS_PER_SENTENCE)
        & df[topic].notna()
    ]
    df = df.assign(journal_year=df.source_display_name + " " + df.publication_year.astype(str))
    fixed = ["journal_year", topic]
    while True:  # papers alone in their journal-year or topic have nothing to be compared with
        alone = np.any([df.groupby(f)[f].transform("size") == 1 for f in fixed], axis=0)
        if not alone.any():
            break
        df = df[~alone]

    groups = [pd.factorize(df[f])[0] for f in fixed]
    x = df[READABILITY].to_numpy(float)
    y = 100.0 * (df.policy_cites > 0).to_numpy()
    bins = pd.qcut(x, READABILITY_BINS, labels=False)
    dummies = np.eye(READABILITY_BINS)[bins]
    w = within(np.column_stack([y, x, dummies]), groups)
    effects = np.linalg.lstsq(w[:, 2:], w[:, 0], rcond=None)[0]
    adjusted = effects + y.mean() - (effects * dummies.mean(axis=0)).sum()
    slope = (w[:, 1] @ w[:, 0]) / (w[:, 1] @ w[:, 1])

    points = [
        {
            "x": round(x[bins == b].mean(), 1),
            "y": round(adjusted[b], 1),
            "n": int((bins == b).sum()),
            "from": round(x[bins == b].min(), 1),
            "to": round(x[bins == b].max(), 1),
        }
        for b in range(READABILITY_BINS)
    ]
    fit = [
        {"x": p["x"], "y": round(y.mean() + slope * (p["x"] - x.mean()), 2)}
        for p in (points[0], points[-1])
    ]
    print(f"  {topic}: {10 * slope:.2f} percentage points per 10 points of reading ease")
    return {"n": len(df), "points": points, "fit": fit}


recent = papers[papers.publication_year.between(*JOURNAL_YEARS)]
write(
    "overton",
    INPUT,
    {
        "years": {
            "groups": {k: cited_share(papers, "publication_year", c, False) for k, c in CITED_BY.items()}
        },
        "journal_tiers": first_tier_shares(recent, "source_display_name"),
        "readability": {
            "groups": {k: readability_bins(recent, c) for k, c in READABILITY_TOPICS.items()}
        },
    },
)
