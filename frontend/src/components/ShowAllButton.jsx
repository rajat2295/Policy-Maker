import React from "react";

/**
 * ShowAllButton Component
 * [COMPONENT_DESCRIPTION]: Switches a long bar graph between its first few bars
 * and all of them. Shows nothing if there are no more bars to show.
 */
export const ShowAllButton = ({
  top, // number of bars shown at first
  total,
  what, // [CONFIGURABLE_TEXT]: what each bar is, e.g. "journals"
  showAll,
  setShowAll,
}) =>
  top && total > top ? (
    <div className="flex justify-center mt-2">
      <button
        type="button"
        aria-expanded={showAll}
        onClick={() => setShowAll(!showAll)}
        className="px-4 py-2 text-sm rounded-full border bg-white text-gray-800 border-gray-300 hover:bg-gray-100 transition-colors"
      >
        {showAll ? `Show top ${top} only` : `Show all ${total} ${what}`}
      </button>
    </div>
  ) : null;
