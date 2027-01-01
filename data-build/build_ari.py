"""UK Areas of Research Interest and US Learning Agendas -> backend/data/ari.json

Master file: Dropbox, Policymaker perceptions/Data/ARI and LA data
"""
import pandas as pd

from common import DROPBOX, jel_titles, share_bars, write

INPUT = DROPBOX / "ARI and LA data" / "current_items_ARI_LAs -- 221026.csv"  # [EDITABLE_VALUE]
GROUPS = {"UK government": "uk", "US government": "us"}

items = pd.read_csv(INPUT, low_memory=False)
# Keep items with JEL codes, and count a repeated item once.
items = items[(items.classification_status == "coded") & (items.duplicate_status == "unique")]

# The three code columns are in alphabetical order, NOT order of importance, so
# always use all three.
def codes(df, stem):
    return df[[f"{stem}_{i}" for i in (1, 2, 3)]].apply(lambda r: list(r.dropna()), axis=1).tolist()

# Every department counts equally. Otherwise the few with the longest lists (e.g.
# 482 of the 3,514 UK priorities are from DSIT) would decide the results.
titles = jel_titles()
fields, topics = {}, {}
for label, country in GROUPS.items():
    df = items[items.country == country]
    fields[label] = share_bars(codes(df, "jel_section"), titles, departments=df.issuer)
    topics[label] = share_bars(
        codes(df, "jel_group"), titles, top=15, departments=df.issuer
    )

write("ari", INPUT, {"fields": {"groups": fields}, "topics": {"groups": topics}})
