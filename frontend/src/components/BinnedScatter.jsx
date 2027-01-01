import React, { useState } from "react";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

/**
 * BinnedScatter Component
 * [COMPONENT_DESCRIPTION]: Binned scatter plot, already summarised by a script in
 * data-build/. Each dot is an equal-sized group of items; the line is the linear
 * fit to the individual items, not to the dots.
 * If the chart has several groups (versions), buttons switch between them.
 */
export const BinnedScatter = ({
  chart, // { groups: { "...": { n, points: [{ x, y, n, from, to }], fit: [{ x, y }, { x, y }] } } }
  unit, // [CONFIGURABLE_TEXT]: what is being counted, e.g. "papers"
  xLabel, // [CONFIGURABLE_TEXT]
  yLabel, // [CONFIGURABLE_TEXT]
  yDomain = [0, 100], // [EDITABLE_VALUE]: range of the vertical axis, in %
}) => {
  const groupNames = Object.keys(chart?.groups ?? {});
  const [group, setGroup] = useState(groupNames[0]);
  if (!groupNames.length)
    return <p className="p-4 text-gray-500">No data available</p>;
  const { n, points, fit } = chart.groups[group];
  const step = 10;
  const low = Math.floor(Math.min(...points.map((p) => p.x)) / step) * step;
  const high = Math.ceil(Math.max(...points.map((p) => p.x)) / step) * step;
  const ticks = [];
  for (let t = low; t <= high; t += step) ticks.push(t);

  const yTicks = [];
  for (let t = yDomain[0]; t <= yDomain[1]; t += step) yTicks.push(t);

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
          n = {n.toLocaleString("en-GB")} {unit}, in {points.length} equal-sized
          groups {/* [CONFIGURABLE_TEXT] */}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={420}>
        <ScatterChart margin={{ top: 10, right: 30, left: 20, bottom: 30 }}>
          <CartesianGrid stroke="#e5e7eb" />
          <XAxis
            dataKey="x"
            type="number"
            domain={[low, high]}
            ticks={ticks}
            tick={{ fill: "#1e293b" }}
            label={{
              value: xLabel,
              position: "bottom",
              offset: 10,
              style: { fill: "#1e293b" },
            }}
          />
          <YAxis
            dataKey="y"
            type="number"
            domain={yDomain}
            ticks={yTicks}
            unit="%"
            tick={{ fill: "#1e293b" }}
            label={{
              value: yLabel,
              angle: -90,
              position: "insideLeft",
              offset: -5,
              style: { fill: "#1e293b", textAnchor: "middle" },
            }}
          />
          <Tooltip
            cursor={false}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload;
              return (
                <div className="max-w-xs bg-white border border-gray-200 rounded-lg shadow p-3 text-sm text-gray-900">
                  <div className="font-medium">{p.y.toFixed(1)}% cited (adjusted)</div>
                  <div>
                    Average score {p.x.toFixed(1)} (from {p.from.toFixed(1)} to{" "}
                    {p.to.toFixed(1)})
                  </div>
                  <div>
                    {p.n.toLocaleString("en-GB")} {unit}
                  </div>
                </div>
              );
            }}
          />
          {fit && (
            <ReferenceLine segment={fit} stroke="#168aad" strokeWidth={2} />
          )}
          <Scatter
            data={points}
            isAnimationActive={false}
            shape={({ cx, cy }) => (
              <circle
                cx={cx}
                cy={cy}
                r={6}
                fill="#184e77"
                stroke="#ffffff"
                strokeWidth={2}
              />
            )}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};
