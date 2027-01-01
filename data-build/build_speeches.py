"""Policymakers' statements on economic policy -> backend/data/speeches.json

Master file: RTW-Speech-Scanner-V1/datasets
"""
import pandas as pd

from common import SPEECHES, jel_titles, share_bars, write

INPUT = SPEECHES / "datasets" / "speeches_jul2026.csv"  # [EDITABLE_VALUE]

df = pd.read_csv(INPUT, encoding="utf-8-sig")
# The file has no country column: UK documents are the ones from gov.uk.
df["group"] = df.url.str.contains(r"\.gov\.uk/", regex=True).map(
    {True: "UK ministers", False: "US agency heads"}
)

# "K — Law and Economics; F — International Economics" -> ["K", "F"]
def codes(col):
    return col.str.findall(r"(?:^|; )([A-Z]\d?) — ").tolist()

# Every department counts equally. Otherwise the few that made most of the
# statements (e.g. 51 of the 139 US ones are from the State Department) would
# decide the results.
titles = jel_titles()
fields, topics = {}, {}
for label, part in df.groupby("group"):
    fields[label] = share_bars(
        codes(part.jel_major_categories), titles, departments=part.agency
    )
    topics[label] = share_bars(
        codes(part.jel_subcategories), titles, top=15, departments=part.agency
    )

write("speeches", INPUT, {"fields": {"groups": fields}, "topics": {"groups": topics}})
