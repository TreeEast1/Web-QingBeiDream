import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getProductsOverview } from "@/lib/data-service";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProductsOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title="课程产品资料库"
        description="除强基高校数据库外，系统已预置三类课程产品骨架，支持继续维护定位、课程体系、收费方案、师资与案例模块。"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <Link key={product.id} href={`/products/${product.id}`}>
            <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-[0_24px_90px_-42px_rgba(43,22,68,0.5)]">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-[var(--ink)]">{product.productName}</h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">{product.academicYear}</p>
                  </div>
                  <Badge tone={product.status}>{product.status}</Badge>
                </div>
                <p className="text-sm leading-7 text-[var(--muted)]">{product.positioning}</p>
                <div className="rounded-2xl bg-[var(--soft)] px-4 py-3 text-sm text-[var(--muted)]">
                  目标对象：{product.targetAudience}
                </div>
                <div className="flex items-center justify-between text-sm text-[var(--muted)]">
                  <span>模块数：{product.sectionCount}</span>
                  <span>更新于：{formatDate(product.updatedAt)}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}

