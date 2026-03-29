import { Card, CardContent } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="space-y-2 py-10 text-center">
        <p className="text-lg font-semibold text-[var(--ink)]">{title}</p>
        <p className="mx-auto max-w-xl text-sm leading-7 text-[var(--muted)]">{description}</p>
      </CardContent>
    </Card>
  );
}
