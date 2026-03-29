import { ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type StatCardProps = {
  label: string;
  value: string;
  hint: string;
  progress?: number;
};

export function StatCard({ label, value, hint, progress }: StatCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--muted)]">{label}</span>
          <ArrowUpRight className="h-4 w-4 text-[var(--brand)]" />
        </div>
        <div className="space-y-2">
          <div className="text-3xl font-semibold tracking-tight text-[var(--ink)]">{value}</div>
          <p className="text-sm text-[var(--muted)]">{hint}</p>
        </div>
        {typeof progress === "number" ? <Progress value={progress} /> : null}
      </CardContent>
    </Card>
  );
}

