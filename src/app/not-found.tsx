import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <Card className="w-full max-w-2xl">
        <CardContent className="space-y-5 py-12 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-[var(--muted)]">404</p>
          <h1 className="text-3xl font-semibold text-[var(--ink)]">页面不存在</h1>
          <p className="mx-auto max-w-xl text-sm leading-7 text-[var(--muted)]">
            当前路径没有对应的页面，可能是链接已变更，也可能是该模块尚未开放。你可以返回仪表盘继续使用系统。
          </p>
          <Button asChild>
            <Link href="/dashboard">返回仪表盘</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
