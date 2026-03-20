"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type TrendPoint = {
  date: string;
  value: number;
};

type TrendChartProps = {
  title: string;
  points: TrendPoint[];
};

export function TrendChart({ title, points }: TrendChartProps) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <ul>
        {points.map((point) => (
          <li key={point.date}>{point.date}</li>
        ))}
      </ul>
      <div style={{ width: "100%", height: 220 }}>
        <ResponsiveContainer>
          <LineChart data={points}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#2b4c7e" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
