import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";
import { ShowAllButton } from "./ShowAllButton";

// [EDITABLE_VALUE]: One colour per tier, in the order the script lists them.
const COLORS = ["#184e77", "#168aad", "#76c893", "#e0a030"];

/**
 * TierStackedGraph Component
 * [COMPONENT_DESCRIPTION]: Horizontal stacked bars, already summarised and
 * sorted by a script in data-build/. The parts of a bar do not overlap, so its
 * full length is the share of items in any part.
 */
export const TierStackedGraph = ({
  chart, // { n, tiers: ["..."], bars: [{ name, n, total, shares: [..], counts: [..] }] }
  unit, // [CONFIGURABLE_TEXT]: what is being counted, e.g. "papers"
  axisLabel, // [CONFIGURABLE_TEXT]
  totalLabel, // [CONFIGURABLE_TEXT]: name of the full bar in the tooltip
  top, // optional: show only this many bars until the button is pressed
  barsName, // [CONFIGURABLE_TEXT]: what each bar is, e.g. "journals" (with top)
}) => {
  const [showAll, setShowAll] = useState(false);
  if (!chart?.bars?.length)
    return <p className="p-4 text-gray-500">No data available</p>;
  const { n, tiers, bars } = chart;
  const last = tiers.length - 1;
  const shown = top && !showAll ? bars.slice(0, top) : bars;

  return (
    <div className="w-full bg-white rounded-xl p-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-sm text-gray-800">
        {tiers.map((tier, i) => (
          <span key={tier} className="flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-sm"
              style={{ backgroundColor: COLORS[i] }}
            />
            {tier}
          </span>
        ))}
        <span className="text-gray-600">
          n = {n.toLocaleString("en-GB")} {unit}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={shown.length * 38 + 60}>
        <BarChart
          data={shown}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 10, bottom: 25 }}
        >
          <CartesianGrid stroke="#e5e7eb" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 20, 40, 60, 80, 100]}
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
                <div className="max-w-sm bg-white border border-gray-200 rounded-lg shadow p-3 text-sm text-gray-900">
                  <div className="font-medium">
                    {bar.name} (n = {bar.n.toLocaleString("en-GB")})
                  </div>
                  {tiers.map((tier, i) => (
                    <div key={tier} className="flex items-center gap-2">
                      <span
                        className="inline-block w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: COLORS[i] }}
                      />
                      {tier}: {bar.shares[i].toFixed(1)}% ({bar.counts[i]})
                    </div>
                  ))}
                  <div className="mt-1 font-medium">
                    {totalLabel}: {bar.total.toFixed(1)}%
                  </div>
                </div>
              );
            }}
          />
          {tiers.map((tier, i) => (
            <Bar
              key={tier}
              name={tier}
              dataKey={(bar) => bar.shares[i]}
              stackId="tiers"
              fill={COLORS[i]}
              stroke="#ffffff"
              strokeWidth={1}
              radius={i === last ? [0, 4, 4, 0] : 0}
              barSize={22}
              isAnimationActive={false}
            >
              {i === last && (
                <LabelList
                  dataKey="total"
                  position="right"
                  formatter={(v) => `${Math.round(v)}%`}
                  style={{ fill: "#1e293b", fontSize: 13 }}
                />
              )}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
      <ShowAllButton
        top={top}
        total={bars.length}
        what={barsName}
        showAll={showAll}
        setShowAll={setShowAll}
      />
    </div>
  );
};
