import type { HTMLAttributes } from "react";

import { statusClassMap } from "@/lib/constants";
import { cn } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: string;
};

export function Badge({ className, tone, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        tone ? statusClassMap[tone] ?? "bg-slate-100 text-slate-700" : "bg-[var(--soft)] text-[var(--muted)]",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

