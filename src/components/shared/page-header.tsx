import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description: string;
  badge?: string;
  action?: ReactNode;
  className?: string;
};

export function PageHeader({ title, description, badge, action, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-[28px] bg-[var(--panel)] px-6 py-6 shadow-inner ring-1 ring-white/55 md:flex-row md:items-end md:justify-between", className)}>
      <div className="space-y-3">
        {badge ? <Badge tone={badge}>{badge}</Badge> : null}
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)]">{title}</h1>
          <p className="max-w-3xl text-sm leading-7 text-[var(--muted)]">{description}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {action ?? <Button variant="secondary">导出当前视图</Button>}
      </div>
    </div>
  );
}
