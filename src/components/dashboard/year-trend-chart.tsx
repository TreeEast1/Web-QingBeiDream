"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type YearTrendChartProps = {
  data: Array<{
    year: number;
    count: number;
  }>;
};

export function YearTrendChart({ data }: YearTrendChartProps) {
  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" />
          <XAxis dataKey="year" stroke="#8d849c" />
          <YAxis stroke="#8d849c" />
          <Tooltip />
          <Line type="monotone" dataKey="count" stroke="#6d2f78" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

