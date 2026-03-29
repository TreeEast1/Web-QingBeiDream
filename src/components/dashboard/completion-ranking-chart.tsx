"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";

type CompletionRankingChartProps = {
  data: Array<{
    schoolName: string;
    completionRate: number;
  }>;
};

export function CompletionRankingChart({ data }: CompletionRankingChartProps) {
  const rows = data.map((item) => ({
    ...item,
    percent: Number((item.completionRate * 100).toFixed(1)),
  }));

  return (
    <div className="h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 12, right: 16 }}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" horizontal={false} />
          <XAxis type="number" tickFormatter={(value) => `${value}%`} stroke="#8d849c" />
          <YAxis type="category" dataKey="schoolName" width={84} stroke="#8d849c" />
          <Bar dataKey="percent" radius={[0, 10, 10, 0]} fill="#6d2f78" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

