"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { NormalizedSleepSegment } from "@/domain/session-types";

const stageValue = {
  awake: 0,
  light: 1,
  rem: 2,
  deep: 3,
} as const;

type NightlyHypnogramProps = {
  segments: NormalizedSleepSegment[];
};

export function NightlyHypnogram({ segments }: NightlyHypnogramProps) {
  if (segments.length === 0) {
    return (
      <section className="card">
        <h2>Nightly Hypnogram</h2>
        <p className="muted">No timestamped segments were provided for this night.</p>
      </section>
    );
  }

  const points = segments.map((segment) => ({
    time: segment.start.slice(11, 16),
    stage: stageValue[segment.stage],
  }));

  return (
    <section className="card">
      <h2>Nightly Hypnogram</h2>
      <div style={{ width: "100%", height: 220 }}>
        <ResponsiveContainer>
          <LineChart data={points}>
            <XAxis dataKey="time" />
            <YAxis tickFormatter={(value) => ["Awake", "Light", "REM", "Deep"][Number(value)] ?? ""} />
            <Tooltip />
            <Line type="stepAfter" dataKey="stage" stroke="#26667f" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
