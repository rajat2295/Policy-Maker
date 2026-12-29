/**
 * Turns the individual survey responses into grouped counts.
 *
 * PRIVACY: this is the only place that touches individual responses. Nothing
 * that leaves the server should contain a row per person. If you add a graph,
 * add its column to one of the lists below so that it is counted here; do not
 * send the rows to the browser.
 */

// [EDITABLE_VALUE]: Groups smaller than this are never shown.
export const MIN_COUNT = 5;

// [EDITABLE_VALUE]: Columns the graphs need. Each is returned as
// { answer: number of policymakers }.
const COUNT_COLUMNS = [
  "how_often_learn",
  "how_often_use",
  "foregone_conclusion",
  "reach_out",
  "new_existing_1",
  "less_more_multidisci_6",
  "meta_novel_ideas_1",
];
// Every column starting with one of these is counted as well.
const COUNT_PREFIXES = [
  "comm_approach_",
  "reason_why_not_read_",
  "useful_econ_",
  "rank_nowork_",
];
// Pairs of columns that are plotted against each other (bubble graph).
const PAIRS = [["how_often_learn", "if_changes_how_often"]];

const SECTOR_PREFIX = "workin_";
const FILTER_KEYS = ["country_final", "years_gov", "elected", "derived_sector"];
const OTHER_COUNTRIES = "Other countries";

const isBlank = (v) =>
  v === null || v === undefined || String(v).trim() === "" || v === ".";

/** The only columns the server ever reads from the database. */
export const isNeededColumn = (key) =>
  COUNT_COLUMNS.includes(key) ||
  COUNT_PREFIXES.some((p) => key.startsWith(p)) ||
  PAIRS.flat().includes(key) ||
  key.startsWith(SECTOR_PREFIX) ||
  ["country_final", "years_gov", "elected"].includes(key);

const toElected = (v) => {
  if (isBlank(v)) return null; // not recorded: do not assume "No"
  const s = String(v).toLowerCase().trim();
  if (["yes", "1", "true"].includes(s)) return "Yes";
  if (["no", "0", "false"].includes(s)) return "No";
  return null;
};

const toSectors = (row) => {
  const sectors = Object.keys(row)
    .filter((k) => k.startsWith(SECTOR_PREFIX) && Number(row[k]) === 1)
    .map((k) => {
      const raw = k.replace(SECTOR_PREFIX, "").replace(/_/g, " ");
      return raw.charAt(0).toUpperCase() + raw.slice(1);
    });
  return sectors.length ? sectors : ["Unspecified"];
};

const prepare = (rows) => {
  const people = rows.map((row) => ({
    ...row,
    country_final: isBlank(row.country_final)
      ? null
      : String(row.country_final).trim(),
    years_gov: isBlank(row.years_gov) ? null : row.years_gov,
    elected: toElected(row.elected),
    derived_sector: toSectors(row),
  }));
  // Countries with very few respondents are pooled, so that nobody can be
  // singled out by comparing the results with and without their country.
  const perCountry = {};
  people.forEach((p) => {
    if (p.country_final)
      perCountry[p.country_final] = (perCountry[p.country_final] || 0) + 1;
  });
  people.forEach((p) => {
    if (p.country_final && perCountry[p.country_final] < MIN_COUNT)
      p.country_final = OTHER_COUNTRIES;
  });
  return people;
};

const matches = (person, filters, skipKey) =>
  FILTER_KEYS.every((key) => {
    const chosen = filters[key];
    if (key === skipKey || !chosen || !chosen.length) return true;
    const value = person[key];
    return Array.isArray(value)
      ? value.some((v) => chosen.includes(v))
      : chosen.includes(value);
  });

/** Exact number, or null when it is small enough to point at individuals. */
const safeCount = (n) => (n > 0 && n < MIN_COUNT ? null : n);

const filterOptions = (people, filters) =>
  Object.fromEntries(
    FILTER_KEYS.map((key) => {
      const others = people.filter((p) => matches(p, filters, key));
      const tally = (list) => {
        const t = {};
        list.forEach((p) =>
          [p[key]].flat().forEach((v) => {
            if (v !== null) t[v] = (t[v] || 0) + 1;
          })
        );
        return t;
      };
      const total = tally(people);
      const filtered = tally(others);
      return [
        key,
        Object.keys(total).map((value) => ({
          value,
          total: safeCount(total[value]),
          filtered: safeCount(filtered[value] || 0),
        })),
      ];
    })
  );

const countColumn = (people, column) => {
  const counts = {};
  let n = 0;
  people.forEach((p) => {
    if (isBlank(p[column])) return;
    counts[p[column]] = (counts[p[column]] || 0) + 1;
    n += 1;
  });
  return n >= MIN_COUNT ? counts : null;
};

export const cleanFilters = (raw) =>
  Object.fromEntries(
    FILTER_KEYS.map((key) => [
      key,
      Array.isArray(raw?.[key])
        ? raw[key].filter((v) => typeof v === "string").slice(0, 100)
        : [],
    ])
  );

export const summariseSurvey = (rows, rawFilters) => {
  const filters = cleanFilters(rawFilters);
  const people = prepare(rows);
  const selected = people.filter((p) => matches(p, filters));
  const enough = selected.length >= MIN_COUNT;

  const result = {
    minCount: MIN_COUNT,
    total: people.length,
    matching: safeCount(selected.length), // null means "between 1 and 4"
    enough,
    options: filterOptions(people, filters),
    counts: {},
    pairs: {},
  };
  if (!enough) return result;

  const columns = new Set();
  people.forEach((p) =>
    Object.keys(p).forEach((k) => {
      if (
        COUNT_COLUMNS.includes(k) ||
        COUNT_PREFIXES.some((prefix) => k.startsWith(prefix))
      )
        columns.add(k);
    })
  );
  columns.forEach((c) => {
    const counts = countColumn(selected, c);
    if (counts) result.counts[c] = counts;
  });
  PAIRS.forEach(([x, y]) => {
    const both = selected.filter((p) => !isBlank(p[x]) && !isBlank(p[y]));
    if (both.length < MIN_COUNT) return;
    const cells = {};
    both.forEach((p) => {
      const key = `${p[x]}||${p[y]}`;
      cells[key] = (cells[key] || 0) + 1;
    });
    result.pairs[`${x}||${y}`] = cells;
  });
  return result;
};
