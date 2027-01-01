import React, { useEffect, useState } from "react";
import { GridItem } from "../components/GridItem";
import { BarGraph } from "../components/BarGraph";
import { useAuthContext } from "../hooks/useAuthContext";
import { AverageRankBarGraph } from "../components/AverageRankBarGraph";
import { MultiSelect } from "../components/MultiSelect";
import { Histogram } from "../components/Histogram";
import { DashboardTabs } from "../components/Tabs";
import { StackedGraph } from "../components/StackedGraph";
import { BubbleGraph } from "../components/BubbleGraph";
import { SummaryBarGraph } from "../components/SummaryBarGraph";
import { TierStackedGraph } from "../components/TierStackedGraph";
import { BinnedScatter } from "../components/BinnedScatter";
import { errorMessage, fetchSource, fetchSurvey } from "../helpers/api";
import {
  FREQUENCY_ORDER,
  OCCASION_FREQUENCY,
  REACH_OUT_ORDER,
  TABS,
} from "../helpers/constants";

// 1. Define Manual Sort Orders for Filters
// Functionality: Ensures categorical data (like years) follows a logical timeline rather than alphabetical order.
const CUSTOM_SORT_ORDERS = {
  years_gov: [
    "0-4 years", // [EDITABLE_VALUE]
    "5-8 years",
    "9-15 years",
    "16-25 years",
    "26-35 years",
  ],
};

// 2. Graph Registry
// Functionality: A master configuration array that maps survey data columns to specific chart components.
// This allows the dashboard to render different types of visuals (Bars, Histograms, Bubbles) based on the question type.
const ALL_GRAPHS = [
  {
    id: "learn-freq",
    tab: 0,
    title: "How often policymakers learn about academic economic research", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <BarGraph
        customOrder={FREQUENCY_ORDER}
        data={data}
        column="how_often_learn"
      />
    ),
    caption:
      "How often would you say you learn about a piece of academic economic research?", // [CONFIGURABLE_TEXT]
  },
  {
    id: "comm-methods",
    tab: 0,
    title: "Preferred communication methods for research", // [CONFIGURABLE_TEXT]
    size: "large",
    component: (data) => <StackedGraph data={data} graphType="communication" />,
    caption:
      "Rank the following in terms of the most (1) to least (7) effective approaches economists might use to communicate results.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "reach-out",
    tab: 0,
    title: "Policymakers' preferences for academic economists to reach out", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <BarGraph data={data} column="reach_out" customOrder={REACH_OUT_ORDER} />
    ),
    caption:
      "Hypothetically, would you like it if academic economists in relevant fields reached out to you more often to share their research?", // [CONFIGURABLE_TEXT]
  },
  {
    id: "policy-pref",
    tab: 0,
    title: "Policymaker preferences for research on new vs existing policies", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <Histogram
        data={data}
        column="new_existing_1"
        orientation="vertical"
        showReferenceLine
        extremeLeftLabel="Existing policies" // [CONFIGURABLE_TEXT]
        extremeRightLabel="New policies" // [CONFIGURABLE_TEXT]
      />
    ),
    caption: "Preferences for research on existing policies vs new policies.", // [CONFIGURABLE_TEXT]
  },

  {
    id: "learn-freq-tab1",
    tab: 1,
    title: "How often policymakers learn about academic economic research", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <BarGraph
        customOrder={FREQUENCY_ORDER}
        data={data}
        column="how_often_learn"
      />
    ),
    caption: "Frequency of learning about academic research.",
  },

  {
    id: "use-freq",
    tab: 1,
    title: "How often policymakers use academic economic research", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <BarGraph
        customOrder={FREQUENCY_ORDER}
        data={data}
        column="how_often_use"
      />
    ),
    caption: "Frequency of using academic research in policy work.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "open-mind",
    tab: 1,
    title: "How often policymakers can engage open-mindedly", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <BarGraph
        customOrder={OCCASION_FREQUENCY}
        data={data}
        column="foregone_conclusion"
      />
    ),
    caption:
      "Frequency of being expected to find research supporting a particular conclusion.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "engagement-reasons",
    tab: 1,
    title: "Most Important reasons for not reading academic research.", // [CONFIGURABLE_TEXT]
    size: "large",
    component: (data) => <StackedGraph data={data} graphType="engagement" />,
    caption: "Ranking reasons for not reading more research.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "comm-rank-tab2",
    tab: 2,
    title: "Preferred communication methods for research", // [CONFIGURABLE_TEXT]
    size: "large",
    component: (data) => <StackedGraph data={data} graphType="communication" />,
    caption: "Most effective communication methods ranking.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "reach-out-tab2",
    tab: 2,
    title: "Policymakers' preferences for academic economists to reach out", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <BarGraph data={data} column="reach_out" customOrder={REACH_OUT_ORDER} />
    ),
    caption:
      "Hypothetically, would you like it if academic economists in relevant fields reached out to you more often to share their research?", // [CONFIGURABLE_TEXT]
  },
  {
    id: "new-existing-tab3",
    tab: 3,
    title: "Policymaker preferences for research on new vs existing policies", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <Histogram
        data={data}
        column="new_existing_1"
        orientation="vertical"
        showReferenceLine
        extremeLeftLabel="Existing policies" // [CONFIGURABLE_TEXT]
        extremeRightLabel="New policies" // [CONFIGURABLE_TEXT]
      />
    ),
    caption: "Preference for research on implementation vs innovation.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "interdisciplinary",
    tab: 3,
    title: "Policymaker preferences for interdisciplinary research", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <Histogram
        data={data}
        orientation="vertical"
        showReferenceLine
        column="less_more_multidisci_6"
        extremeLeftLabel="Multidisciplinary" // [CONFIGURABLE_TEXT]
        extremeRightLabel="Economics only" // [CONFIGURABLE_TEXT]
      />
    ),
    caption: "Economics-only research vs multidisciplinary collaboration.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "meta-analysis",
    tab: 3,
    title: "Policymaker preferences for meta-analyses versus original work", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <Histogram
        data={data}
        orientation="vertical"
        showReferenceLine
        column="meta_novel_ideas_1"
        extremeLeftLabel="Meta-analyses/reviews" // [CONFIGURABLE_TEXT]
        extremeRightLabel="Novel ideas" // [CONFIGURABLE_TEXT]
      />
    ),
    caption: "Preference for summarization vs new primary research.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "non-work-reasons",
    tab: 3,
    size: "xl",
    title: "Topics policymakers value outside their own area", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <AverageRankBarGraph data={data} keyPrefix="rank_nowork_" />
    ),
    caption:
      "Among policymakers who do not work in the area, the share who ranked it in their top five most valuable for research.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "useful-factors",
    tab: 3,
    title: "Usefulness of research on different topics", // [CONFIGURABLE_TEXT]
    size: "xl",
    component: (data) => (
      <StackedGraph
        size="large"
        data={data}
        graphType="usefulEcon"
        seriesOrder={[
          "Very useful",
          "Somewhat useful",
          "Not very useful",
          "Not useful at all",
        ]}
      />
    ),
    caption:
      "Do you think it would be useful if there was more research on [topic] produced by academic economists? Each topic was only asked about to policymakers who work in that area.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "treatment-effect",
    tab: 3,
    title: "Policymaker self-assessed ‘treatment effect’ on engagement", // [CONFIGURABLE_TEXT]
    size: "xl",
    component: (data) => <BubbleGraph data={data} />,
    caption: "Engagement change if research matched type preferences.", // [CONFIGURABLE_TEXT]
  },

  // --- Other data sources. The numbers come from backend/data/<source>.json, ---
  // --- which the scripts in data-build/ create. ---
  {
    id: "ari-fields",
    tab: 4,
    title: "Fields of economics in governments' research priorities", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <SummaryBarGraph
        chart={data.charts.fields}
        unit="research priorities"
        axisLabel="Share of research priorities (departments weighted equally)"
      />
    ),
    caption:
      "Based on the Areas of Research Interest published by UK government bodies and the Learning Agendas published by US federal agencies. Every department or agency counts equally, however many priorities it lists. Each priority can fall into up to three fields, so the bars add up to more than 100%.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "ari-topics",
    tab: 4,
    title: "Most common topics in governments' research priorities", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <SummaryBarGraph
        chart={data.charts.topics}
        unit="research priorities"
        axisLabel="Share of research priorities (departments weighted equally)"
      />
    ),
    caption:
      "The 15 most common topics (two-character JEL codes). Every department or agency counts equally, however many priorities it lists. Each priority can cover up to three topics. H8 is our label: its official JEL title is “Miscellaneous Issues”.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "overton-journal-tiers",
    tab: 5,
    title: "Who cites each journal's papers in policy documents", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <TierStackedGraph
        chart={data.charts.journal_tiers}
        unit="papers"
        axisLabel="Share of papers cited at least once"
        totalLabel="Cited by any policy body"
        top={25} // [EDITABLE_VALUE]: journals shown before "Show all"
        barsName="journals"
      />
    ),
    caption:
      "Share of papers published in 2016–2021 that at least one policy document has cited. Covers 101 leading economics journals, starting with the 25 with the highest share. Each paper is counted once, under the first type of organisation in the legend that has cited it. For example, papers under “Central banks” have been cited by a central bank but not by a government, legislature or court.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "overton-readability",
    tab: 5,
    title: "Are papers with more readable abstracts cited more in policy?", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <BinnedScatter
        chart={data.charts.readability}
        unit="papers"
        xLabel="Readability of abstract (Flesch reading ease; higher = easier to read)"
        yLabel="Share of papers cited at least once"
        yDomain={[40, 90]}
      />
    ),
    caption:
      "Papers published in 2016–2021, grouped by how easy their abstract is to read. Each dot shows the share of papers in the group that at least one policy document has cited, adjusted so that papers are compared with others from the same journal and year and on the same topic. The line is the linear fit across all papers. Topics come from OpenAlex. The vertical axis starts at 40%. Papers without a usable abstract, more than half of the total, are left out.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "overton-years",
    tab: 5,
    title: "Papers cited in policy documents, by year of publication", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <SummaryBarGraph
        chart={data.charts.years}
        unit="papers"
        axisLabel="Share of papers cited at least once"
      />
    ),
    caption:
      "Share of papers cited by at least one policy document so far, by year of publication. Recent papers have had less time to be cited.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "speeches-fields",
    tab: 6,
    title: "Fields of economics in policymakers' public statements", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <SummaryBarGraph
        chart={data.charts.fields}
        unit="statements"
        axisLabel="Share of statements (departments weighted equally)"
      />
    ),
    caption:
      "Pilot data: one month only (July 2026), so these results are preliminary. Statements on economic policy by the heads of UK ministerial departments and US federal agencies. Every department counts equally, however many statements it made. Each statement can fall into up to three fields, so the bars add up to more than 100%.", // [CONFIGURABLE_TEXT]
  },
  {
    id: "speeches-topics",
    tab: 6,
    title: "Most common topics in policymakers' public statements", // [CONFIGURABLE_TEXT]
    component: (data) => (
      <SummaryBarGraph
        chart={data.charts.topics}
        unit="statements"
        axisLabel="Share of statements (departments weighted equally)"
      />
    ),
    caption:
      "Pilot data: one month only (July 2026), so these results are preliminary. The 15 most common topics (two-character JEL codes). Every department counts equally, however many statements it made. Each statement can cover up to three topics. H8 is our label: its official JEL title is “Miscellaneous Issues”.", // [CONFIGURABLE_TEXT]
  },
];

const sourceOf = (graph) => TABS.find((t) => t.id === graph.tab)?.source;
// Graphs on unpublished tabs are left out everywhere, including the search.
const VISIBLE_GRAPHS = ALL_GRAPHS.filter(sourceOf);

// 3. Filter Configuration
// Functionality: Maps the data property keys to user-friendly labels displayed in the filter dropdowns.
const filterConfig = [
  { key: "country_final", label: "Country" }, // [EDITABLE_VALUE]
  { key: "years_gov", label: "Years in Government" },
  { key: "elected", label: "Elected?" },
  { key: "derived_sector", label: "Working In" },
];

export const HomePage = ({ searchTerm, defaultActiveTab = 0 }) => {
  // State Functionality:
  // - survey: Grouped counts for the current filters. The server does the counting,
  //   so individual responses never reach the browser.
  // - sources: Summary files for the other data sources, loaded when first needed.
  // - filterSelections: Tracks which items (countries, sectors, etc.) are currently selected.
  const [survey, setSurvey] = useState(null);
  const [sources, setSources] = useState({});
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(defaultActiveTab);
  const [filteredGraphTitles, setFilteredGraphTitles] = useState([]);

  const { user } = useAuthContext();
  // Initialization: Creates an empty array for each filter key defined in filterConfig.
  const [filterSelections, setFilterSelections] = useState(
    filterConfig.reduce((obj, { key }) => ({ ...obj, [key]: [] }), {}),
  );

  // Functionality: Returns true if the user has applied any filtering criteria.
  const hasActiveFilters = Object.values(filterSelections).some(
    (selection) => selection.length > 0,
  );

  // Functionality: Resets all filter arrays to empty and restores the full dataset to the view.
  const clearAllFilters = () => {
    const cleared = filterConfig.reduce(
      (obj, { key }) => ({ ...obj, [key]: [] }),
      {},
    );
    setFilterSelections(cleared);
  };

  // Functionality: Listens for a custom 'jump-to-graph' event (likely from a sidebar or search result).
  // Automatically switches tabs and scrolls the target graph into view with a highlighting ring.
  useEffect(() => {
    const handleJump = (e) => {
      const { tab, id } = e.detail;
      setActiveTab(tab);
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
          element.classList.add("ring-4", "ring-emerald-500/20");
          setTimeout(
            () => element.classList.remove("ring-4", "ring-emerald-500/20"),
            2000,
          );
        }
      }, 300);
    };
    window.addEventListener("jump-to-graph", handleJump);
    return () => window.removeEventListener("jump-to-graph", handleJump);
  }, []);

  // Functionality: Filters the list of available graphs globally based on the search input string.
  useEffect(() => {
    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      const results = VISIBLE_GRAPHS.filter((graph) =>
        graph.title.toLowerCase().includes(lowerCaseSearch),
      );
      setFilteredGraphTitles(results);
    } else {
      setFilteredGraphTitles([]);
    }
  }, [searchTerm]);

  useEffect(() => {
    setActiveTab(defaultActiveTab);
  }, [defaultActiveTab]);

  // Functionality: Asks the server for new counts whenever the filters change.
  useEffect(() => {
    if (!user) return;
    let current = true; // ignore a slow reply if the filters have changed since
    fetchSurvey(user, filterSelections)
      .then((data) => {
        if (!current) return;
        setSurvey(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Error fetching survey counts:", err);
        if (current) setError(errorMessage(err));
      });
    return () => {
      current = false;
    };
  }, [user, filterSelections]);

  // Functionality: Updates the state when a user toggles a filter.
  const handleMultiFilterChange = (filterKey, newSelection) =>
    setFilterSelections((prev) => ({ ...prev, [filterKey]: newSelection }));

  // Functionality: Determines which graphs to display (Search results vs Tab selection).
  const currentGraphs = searchTerm
    ? filteredGraphTitles
    : VISIBLE_GRAPHS.filter((graph) => graph.tab === activeTab);

  // Functionality: Loads the summary file of any other source that is on screen.
  const neededSources = [...new Set(currentGraphs.map(sourceOf))]
    .filter((source) => source !== "survey")
    .join(",");
  useEffect(() => {
    if (!user || !neededSources) return;
    neededSources.split(",").forEach((source) =>
      fetchSource(user, source)
        .then((data) => setSources((prev) => ({ ...prev, [source]: data })))
        .catch((err) => {
          console.error(`Error fetching ${source}:`, err);
          setError(errorMessage(err));
        }),
    );
  }, [user, neededSources]);

  // The filters and respondent count only apply to the survey graphs.
  const showsSurvey =
    !currentGraphs.length ||
    currentGraphs.some((g) => sourceOf(g) === "survey");

  const renderGraph = (graph) => {
    const source = sourceOf(graph);
    if (source === "survey")
      return survey.enough ? (
        graph.component(survey)
      ) : (
        <p className="p-4 text-gray-600">
          Fewer than {survey.minCount} policymakers match these filters, so this
          graph is hidden. Try removing a filter. {/* [CONFIGURABLE_TEXT] */}
        </p>
      );
    return sources[source] ? (
      graph.component(sources[source])
    ) : (
      <p className="p-4 text-gray-600">Loading...</p>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-12">
          {/* Functionality: Dashboard Title and Subtitle */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Survey Analysis Dashboard {/* [CONFIGURABLE_TEXT] */}
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl">
                Analyze policymaker research engagement patterns with
                interactive filters. {/* [CONFIGURABLE_TEXT] */}
              </p>
            </div>
            {/* Functionality: Dynamic Statistics Widget */}
            {survey && showsSurvey && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">
                  Results Summary {/* [CONFIGURABLE_TEXT] */}
                </h2>
                <p className="text-gray-600 text-sm">
                  Showing{" "}
                  <span className="font-medium text-gray-900">
                    {survey.matching ?? `fewer than ${survey.minCount}`}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-gray-900">
                    {survey.total}
                  </span>{" "}
                  unique responses
                </p>
                <div className="mt-2">
                  <span
                    className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-lg border ${
                      survey.enough
                        ? "text-emerald-800 bg-emerald-50 border-emerald-200"
                        : "text-amber-800 bg-amber-50 border-amber-200"
                    }`}
                  >
                    {survey.enough
                      ? "✓ Sufficient data" // [CONFIGURABLE_TEXT]
                      : `⚠ Need ${survey.minCount}+ responses`}{" "}
                  </span>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Functionality: Sticky Filter Interface */}
        {survey && showsSurvey && (
          <div className="sticky top-[64px] z-30 bg-gray-50 rounded-lg p-6 border border-gray-200 flex flex-wrap items-center gap-4">
            {filterConfig.map(({ key, label }) => (
              <MultiSelect
                key={key}
                serverOptions={survey.options[key]}
                minCount={survey.minCount}
                selectedValues={filterSelections[key]}
                onChange={(vals) => handleMultiFilterChange(key, vals)}
                filterName={label}
                customSortOrder={CUSTOM_SORT_ORDERS[key]}
              />
            ))}

            {/* Functionality: Conditional 'Clear All' button (only visible when filters are applied) */}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 text-sm text-white hover:font-bold bg-red-600 border border-red-200 hover:border-red-600 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Clear All Filters {/* [CONFIGURABLE_TEXT] */}
              </button>
            )}
          </div>
        )}

        {/* Functionality: Main View Switcher (Loading vs Empty vs Chart Data) */}
        {error && (
          <div
            role="alert"
            className="mt-6 p-4 text-red-800 bg-red-50 border border-red-200 rounded-lg"
          >
            {error}
          </div>
        )}
        {!survey ? (
          !error && (
            <div className="flex justify-center py-12 text-gray-600">
              Loading data... {/* [CONFIGURABLE_TEXT] */}
            </div>
          )
        ) : (
          <>
            {/* Functionality: Tab Navigation (Hidden when searching) */}
            {!searchTerm && (
              <div className="mt-8">
                <DashboardTabs
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                />
              </div>
            )}

            <section className="mb-12 mt-6">
              <div className="space-y-8">
                {currentGraphs.map((graph) => (
                  <div
                    key={graph.id}
                    id={graph.id}
                    className="bg-white border border-gray-200 rounded-lg shadow-sm scroll-mt-64 transition-all duration-500"
                  >
                    <GridItem
                      title={graph.title}
                      caption={graph.caption}
                      size={graph.size}
                    >
                      {renderGraph(graph)}
                    </GridItem>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
