"use client";

import {
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
} from "recharts";

import type { Analytics } from "../lib/api/api";

const getCategoryColor = (index: number) =>
  `hsl(${(index * 37) % 360} 68% 48%)`;

type LegendPayload = {
  value?: string;
};

function CustomLegend({
  payload,
}: {
  payload?: LegendPayload[];
}) {
  if (!payload?.length) return null;

  return (
    <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2">
      {payload.map((entry, index) => {
        const color = getCategoryColor(index);

        return (
          <div
            key={entry.value ?? index}
            className="flex items-center gap-1.5 text-xs text-neutral-200"
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: color }}
            />

            <span>{entry.value}</span>
          </div>
        );
      })}
    </div>
  );
}

export function CategoryChart({
  data,
  onCategoryClick,
}: {
  data: Analytics["categories"];
  onCategoryClick: (category: string) => void;
}) {
  const chartData = data.map((item) => ({
    ...item,
    total: Number(item.total),
  }));

  

  return (
    <section className="min-w-0 rounded-xl border border-neutral-800 bg-neutral-950 p-5 shadow-sm">
      <div className="mb-[15px] flex items-center justify-between gap-4">
        <div>
          <h2 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-white">
            Spend by category
          </h2>

          <p className="mt-1 text-xs text-neutral-200">
            Successful spend only
          </p>
        </div>
      </div>
      {chartData.length === 0 ? (
        <div className="grid min-h-65 place-items-center text-[13px] text-neutral-200">
          No spend matches the current filters.
        </div>
      ) : (
        <div className="min-w-0">
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="total"
                nameKey="category"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={2}
                cursor="pointer"
                shape={(props: any) => {
                  const {
                    cx,
                    cy,
                    innerRadius,
                    outerRadius,
                    startAngle,
                    endAngle,
                    index,
                  } = props;

                  const color = getCategoryColor(index);

                  return (
                    <Sector
                      cx={cx}
                      cy={cy}
                      innerRadius={innerRadius}
                      outerRadius={outerRadius}
                      startAngle={startAngle}
                      endAngle={endAngle}
                      fill={color}
                      onClick={() => {
                        const category = chartData[index]?.category;

                        if (category) {
                          onCategoryClick(category);
                        }
                      }}
                    />
                  );
                }}
              />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value).toLocaleString("en-IN")}`
                }
              />

              <Legend content={<CustomLegend />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}