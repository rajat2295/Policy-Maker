import React, { useState } from "react";
import {
  ResponsiveContainer,
  YAxis,
  Tooltip,
  Bar,
  BarChart,
  XAxis,
  CartesianGrid,
} from "recharts";

/**
 * SummaryBarGraph Component
 * [COMPONENT_DESCRIPTION]: Horizontal bars for data that have already been
 * summarised by the scripts in data-build/ (ARIs, speeches, Overton).
 * If the chart has several groups (e.g. UK and US), buttons switch between them.
 * If a group has `departments`, its shares count every department equally.
 */
export const SummaryBarGraph = ({
  chart, // { groups: { "UK government": { n, bars: [{ name, count, percentage }] } } }
  unit, // [CONFIGURABLE_TEXT]: what is being counted, e.g. "research priorities"
  axisLabel, // [CONFIGURABLE_TEXT]
}) => {
  const groupNames = Object.keys(chart?.groups ?? {});
  const [group, setGroup] = useState(groupNames[0]);
  if (!groupNames.length)
    return <p className="p-4 text-gray-500">No data available</p>;

  const { n, bars, departments } = chart.groups[group];
  const largest = Math.max(
    ...groupNames.flatMap((g) => chart.groups[g].bars.map((b) => b.percentage)),
  );
  // Same axis for every group, so that switching between them is comparable.
  const domainMax = Math.min(100, Math.ceil(largest / 10) * 10);

  return (
    <div className="w-full bg-white rounded-xl p-4">
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {groupNames.length > 1 &&
          groupNames.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={g === group}
              onClick={() => setGroup(g)}
              className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                g === group
                  ? "bg-slate-800 text-white border-slate-800"
                  : "bg-white text-gray-800 border-gray-300 hover:bg-gray-100"
              }`}
            >
              {g}
            </button>
          ))}
        <span className="text-sm text-gray-600">
          n = {n.toLocaleString("en-GB")} {unit}
          {departments && ` from ${departments} departments`}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={bars.length * 38 + 60}>
        <BarChart
          data={bars}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 10, bottom: 25 }}
        >
          <CartesianGrid stroke="#e5e7eb" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, domainMax]}
            unit="%"
            tick={{ fill: "#1e293b" }}
            label={{
              value: axisLabel,
              position: "bottom",
              offset: 5,
              style: { fill: "#1e293b" },
            }}
          />
          <YAxis
            dataKey="name"
            type="category"
            width={300} // [EDITABLE_VALUE]: Space for the category labels
            interval={0}
            tick={{ fill: "#1e293b", fontSize: 13 }}
          />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const bar = payload[0].payload;
              return (
                <div className="max-w-xs bg-white border border-gray-200 rounded-lg shadow p-3 text-sm text-gray-900">
                  <div className="font-medium">{bar.name}</div>
                  {departments ? (
                    <>
                      <div>
                        {bar.percentage}% with departments weighted equally
                      </div>
                      <div>
                        {bar.count.toLocaleString("en-GB")} of{" "}
                        {n.toLocaleString("en-GB")} {unit} before weighting
                      </div>
                    </>
                  ) : (
                    <div>
                      {bar.percentage}% ({bar.count.toLocaleString("en-GB")} of{" "}
                      {(bar.n ?? n).toLocaleString("en-GB")} {unit})
                    </div>
                  )}
                </div>
              );
            }}
          />
          <Bar
            dataKey="percentage"
            fill="#184e77"
            radius={[0, 4, 4, 0]}
            barSize={20}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
