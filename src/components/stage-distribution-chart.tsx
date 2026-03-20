"use client";

import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from "recharts";

import type { StageTotals } from "@/domain/sleep-stages";

const colors: Record<keyof StageTotals, string> = {
  awake: "#d95f5f",
  light: "#5fa8d3",
  deep: "#2b4c7e",
  rem: "#4f9d69",
};

type StageDistributionChartProps = {
  data: StageTotals;
};

export function StageDistributionChart({ data }: StageDistributionChartProps) {
  const chartData: Array<{ key: keyof StageTotals; name: string; value: number }> = [
    { key: "awake", name: "Awake", value: data.awake },
    { key: "light", name: "Light", value: data.light },
    { key: "deep", name: "Deep", value: data.deep },
    { key: "rem", name: "REM", value: data.rem },
  ];

  return (
    <section className="card" aria-label="stage distribution">
      <h2>Stage Distribution</h2>
      <ul>
        {chartData.map((item) => (
          <li key={item.key}>{item.name}</li>
        ))}
      </ul>
      <div style={{ width: "100%", height: 220 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={80}>
              {chartData.map((entry) => (
                <Cell key={entry.key} fill={colors[entry.key]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
