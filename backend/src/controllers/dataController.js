import { readFile } from "node:fs/promises";
import Survey from "../models/Survey.js";
import { isNeededColumn, summariseSurvey } from "../services/surveySummary.js";

const DATA_DIR = new URL("../../data/", import.meta.url);
// [EDITABLE_VALUE]: Summary files in backend/data that the website may request.
const SOURCES = ["ari", "overton", "speeches"];

/** Grouped survey counts for the chosen filters. Never returns individual rows. */
export const getSurveySummary = async (req, res) => {
  try {
    const docs = await Survey.find().lean();
    const rows = docs.map((doc) =>
      Object.fromEntries(Object.entries(doc).filter(([k]) => isNeededColumn(k)))
    );
    res.json(summariseSurvey(rows, req.body?.filters));
  } catch (error) {
    console.error("Error summarising survey:", error);
    res.status(500).json({ error: "Could not load the survey data" });
  }
};

/** Pre-built summary file for one of the other data sources. */
export const getSource = async (req, res) => {
  const { source } = req.params;
  if (!SOURCES.includes(source))
    return res.status(404).json({ error: "Unknown data source" });
  try {
    const file = await readFile(new URL(`${source}.json`, DATA_DIR), "utf8");
    res.type("application/json").send(file);
  } catch (error) {
    console.error(`Error reading ${source}.json:`, error);
    res.status(500).json({ error: "Could not load this data source" });
  }
};
